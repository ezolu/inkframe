/**
 * A colour by how light it looks (0 to 1), how strong it is, and its hue. The
 * same lightness looks equally light in every hue, which sRGB does not give.
 * The numbers are those of https://bottosson.github.io/posts/oklab/.
 */
export interface Oklch {
  lightness: number;
  chroma: number;
  /** In radians. */
  hue: number;
}

/** From #rrggbb. */
export function toOklch(colour: string): Oklch {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
    const part = parseInt(colour.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const greenRed = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const blueYellow = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    lightness: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    chroma: Math.hypot(greenRed, blueYellow),
    hue: Math.atan2(blueYellow, greenRed),
  };
}

/** As #rrggbb. A colour too strong for a screen is made weaker, and keeps its lightness and hue. */
export function toHex({ lightness, chroma, hue }: Oklch): string {
  let [weak, strong] = [0, chroma];
  if (onScreen(linear(lightness, chroma, hue))) weak = chroma;
  else {
    for (let step = 0; step < 20; step++) {
      const middle = (weak + strong) / 2;
      if (onScreen(linear(lightness, middle, hue))) weak = middle;
      else strong = middle;
    }
  }
  const parts = linear(lightness, weak, hue).map((part) => {
    const held = Math.min(1, Math.max(0, part));
    const encoded = held <= 0.0031308 ? held * 12.92 : 1.055 * held ** (1 / 2.4) - 0.055;
    return Math.round(encoded * 255)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${parts.join("")}`;
}

function linear(lightness: number, chroma: number, hue: number): number[] {
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const onScreen = (parts: number[]) => parts.every((part) => part > -0.0005 && part < 1.0005);
