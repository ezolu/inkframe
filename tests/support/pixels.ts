import type { Locator } from "@playwright/test";
import { PNG } from "pngjs";

type Rgb = [number, number, number];

export interface RenderedColours {
  fill: string;
  text: string;
  contrast: number;
}

/**
 * The colours a person sees in a control with one fill and one text colour,
 * read from a screenshot: the fill is what most of it has, the text what
 * differs most from that. Text has soft edges, so the contrast is never
 * reported as higher than it is. Take it on a page with a high device scale.
 */
export async function renderedColours(control: Locator): Promise<RenderedColours> {
  // Transitions are brought to their end.
  const image = PNG.sync.read(await control.screenshot({ animations: "disabled" }));
  const counts = new Map<string, number>();
  for (let y = 0; y < image.height; y++) {
    // The ends of a pill show the page behind it.
    for (let x = image.height >> 1; x < image.width - (image.height >> 1); x++) {
      const at = (y * image.width + x) * 4;
      const colour = hex([image.data[at]!, image.data[at + 1]!, image.data[at + 2]!]);
      counts.set(colour, (counts.get(colour) ?? 0) + 1);
    }
  }
  const [[fill] = ["#000000"]] = [...counts].toSorted((a, b) => b[1] - a[1]);
  const text = [...counts.keys()].reduce((far, colour) =>
    contrast(colour, fill) > contrast(far, fill) ? colour : far,
  );
  return { fill, text, contrast: contrast(text, fill) };
}

/** The furthest apart two colours are in red, green or blue. A soft edge is rounded, by 1 or 2. */
export function distance(one: string, other: string): number {
  return Math.max(...channels(one).map((part, at) => Math.abs(part - channels(other)[at]!)));
}

/** WCAG 2.2's contrast ratio of two colours written as #rrggbb. */
export function contrast(one: string, other: string): number {
  const [light = 0, dark = 0] = [luminance(one), luminance(other)].toSorted((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

function hex(rgb: Rgb): string {
  return `#${rgb.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
}

function channels(colour: string): Rgb {
  return [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16)) as Rgb;
}

function luminance(colour: string): number {
  const [r, g, b] = channels(colour).map((channel) => {
    const part = channel / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
