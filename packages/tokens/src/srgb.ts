/** The red, green and blue of #rrggbb as amounts of light, from 0 to 1, which can be added up. */
export function toLight(colour: string): [red: number, green: number, blue: number] {
  if (!/^#[\da-f]{6}$/i.test(colour)) throw new Error(`Not written as #rrggbb: ${colour}`);
  const light = (at: number) => {
    const part = parseInt(colour.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  };
  return [light(1), light(3), light(5)];
}

/** The other way. An amount that no screen has becomes the nearest that it has. */
export function fromLight(light: [red: number, green: number, blue: number]): string {
  const parts = light.map((amount) => {
    const held = Math.min(1, Math.max(0, amount));
    const part = held <= 0.0031308 ? held * 12.92 : 1.055 * held ** (1 / 2.4) - 0.055;
    return Math.round(part * 255)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${parts.join("")}`;
}
