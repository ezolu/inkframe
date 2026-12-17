import type { Locator, Page } from "@playwright/test";
import { PNG } from "pngjs";

/** A part of a page, in CSS pixels from the corner of the window. */
export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A screenshot that is asked for colours by CSS pixel. A colour is 0xrrggbb. */
export class Picture {
  readonly #image: PNG;
  readonly #corner: { x: number; y: number };
  /** Dots to a CSS pixel. */
  readonly scale: number;

  constructor(png: Buffer, scale = 1, corner = { x: 0, y: 0 }) {
    this.#image = PNG.sync.read(png);
    this.#corner = corner;
    this.scale = scale;
  }

  /** What the window shows, or one area of it, with every transition at its end. */
  static async of(page: Page, area?: Area): Promise<Picture> {
    const scale = await page.evaluate(() => devicePixelRatio);
    const png = await page.screenshot({ animations: "disabled", ...(area && { clip: area }) });
    return new Picture(png, scale, area);
  }

  get area(): Area {
    const { width, height } = this.#image;
    return { ...this.#corner, width: width / this.scale, height: height / this.scale };
  }

  at(x: number, y: number): number {
    const { width, height, data } = this.#image;
    const column = clamp(Math.floor((x - this.#corner.x) * this.scale), width);
    const row = clamp(Math.floor((y - this.#corner.y) * this.scale), height);
    const from = (row * width + column) * 4;
    return (data[from]! << 16) | (data[from + 1]! << 8) | data[from + 2]!;
  }

  /** Every dot's middle in an area, as CSS pixels. */
  *dots(area: Area): Generator<[x: number, y: number]> {
    const step = 1 / this.scale;
    for (let y = area.y + step / 2; y < area.y + area.height; y += step) {
      for (let x = area.x + step / 2; x < area.x + area.width; x += step) yield [x, y];
    }
  }

  /**
   * The colour most of an area has, and the one that differs most from it.
   * Writing has soft edges, so its contrast is never reported as higher than it
   * is. Take the picture with a high device scale.
   */
  colours(area: Area): RenderedColours {
    const counts = new Map<number, number>();
    for (const [x, y] of this.dots(area)) {
      const colour = this.at(x, y);
      counts.set(colour, (counts.get(colour) ?? 0) + 1);
    }
    let [fill, most] = [0, 0];
    for (const [colour, count] of counts) if (count > most) [fill, most] = [colour, count];
    let [text, best] = [fill, 1];
    for (const colour of counts.keys()) {
      const found = contrast(colour, fill);
      if (found > best) [text, best] = [colour, found];
    }
    return { fill: hex(fill), text: hex(text), contrast: best };
  }
}

/** How many pixels two screenshots differ in: all of them, if their sizes do. */
export function pixelsThatDiffer(first: Buffer, second: Buffer): number {
  if (first.equals(second)) return 0;
  const [one, other] = [new Picture(first), new Picture(second)];
  const [{ width, height }, size] = [one.area, other.area];
  if (width !== size.width || height !== size.height) return width * height;
  let dots = 0;
  for (const [x, y] of one.dots(one.area)) if (distance(one.at(x, y), other.at(x, y)) > 2) dots++;
  return dots;
}

export interface RenderedColours {
  fill: string;
  text: string;
  contrast: number;
}

/** The colours a person sees in a control with one fill and one text colour. */
export async function renderedColours(control: Locator): Promise<RenderedColours> {
  const box = (await control.boundingBox())!;
  const picture = await Picture.of(control.page(), box);
  // The ends of a pill show the page behind it.
  const end = box.height / 2;
  return picture.colours({ ...box, x: box.x + end, width: box.width - 2 * end });
}

/** The furthest apart two colours are in red, green or blue. A soft edge is rounded, by 1 or 2. */
export function distance(one: string | number, other: string | number): number {
  const others = channels(other);
  return Math.max(...channels(one).map((part, at) => Math.abs(part - others[at]!)));
}

/** WCAG 2.2's contrast ratio of two colours. */
export function contrast(one: string | number, other: string | number): number {
  const [first, second] = [luminance(one), luminance(other)];
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function hex(colour: number): string {
  return `#${colour.toString(16).padStart(6, "0")}`;
}

function channels(colour: string | number): [number, number, number] {
  const value = typeof colour === "string" ? parseInt(colour.slice(1), 16) : colour;
  return [value >> 16, (value >> 8) & 255, value & 255];
}

function luminance(colour: string | number): number {
  const [r, g, b] = channels(colour).map((channel) => {
    const part = channel / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function clamp(value: number, size: number): number {
  return Math.min(Math.max(value, 0), size - 1);
}
