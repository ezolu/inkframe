import { expect, openExample, test, versions } from "../support/example.ts";
import { giveRoom, layoutOf, partsIn } from "../support/layout.ts";

// The room there is, how wide the container gets, and the space at its edges.
const widths = {
  narrow: [
    [1200, 480, 32],
    [320, 320, 16],
  ],
  example: [
    [1200, 768, 32],
    [700, 700, 32],
    [320, 320, 16],
  ],
  wide: [
    [1200, 1152, 32],
    [600, 600, 16],
  ],
} as const;

for (const version of versions) {
  test(`${version}: it is at the middle of its place, as wide as its size lets it be`, async ({
    page,
  }) => {
    for (const [example, cases] of Object.entries(widths)) {
      await openExample(page, "container", version, { example });
      const container = layoutOf(page);
      for (const [room, width, space] of cases) {
        await giveRoom(page, room);
        const box = (await container.boundingBox())!;
        const [inside] = await partsIn(container);
        const what = `${example} in ${room}px`;
        expect(box.width, what).toBe(width);
        expect(box.x - 24, what).toBe((room - width) / 2);
        expect(inside!.x - box.x, what).toBe(space);
        expect(inside!.width, what).toBe(width - 2 * space);
      }
    }
  });
}
