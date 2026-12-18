import type { Locator, Page } from "@playwright/test";
import type { Area } from "./pixels.ts";

/** The outermost part of the example. */
export function layoutOf(page: Page): Locator {
  return page.locator("body > :not(script, #root), #root > *").first();
}

/** Gives the example less room, or more, on a screen that stays as wide as it is. */
export async function giveRoom(page: Page, width: number): Promise<void> {
  await page.evaluate((room) => {
    document.body.style.boxSizing = "content-box";
    document.body.style.width = `${room}px`;
  }, width);
}

/** Where each part of a layout is, in the order they are read. */
export function partsIn(layout: Locator): Promise<Area[]> {
  return layout.evaluate((element) =>
    [...element.children].map((part) => {
      const { x, y, width, height } = part.getBoundingClientRect();
      return { x, y, width, height };
    }),
  );
}

/** Puts a word that no line can hold at the end of every text. */
export async function addLongWords(page: Page): Promise<void> {
  await page.evaluate(() => {
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = texts.nextNode(); node; node = texts.nextNode()) {
      if (node.nodeValue!.trim() && !node.parentElement!.closest("script, style")) {
        node.nodeValue += ` ${"Gartenbewässerung".repeat(8)}`;
      }
    }
  });
}

/** What is outside the room the example has, and which texts lie over each other. */
export function misplaced(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    const style = getComputedStyle(document.body);
    const start = document.body.getBoundingClientRect().left + parseFloat(style.paddingLeft);
    const end = start + parseFloat(style.width);
    const check = ({ left, right }: DOMRect, what: string) => {
      if (left < start - 1 || right > end + 1) problems.push(`${what} is outside`);
    };

    for (const element of document.body.querySelectorAll("*:not(script)")) {
      // What is not shown, such as the logo of a theme without one, has no place.
      if (element.getClientRects().length === 0) continue;
      check(element.getBoundingClientRect(), `<${element.localName}>`);
    }
    const lines: { line: DOMRect; text: Node }[] = [];
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let text = texts.nextNode(); text; text = texts.nextNode()) {
      if (!text.nodeValue!.trim() || text.parentElement!.closest("script, style")) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      for (const line of range.getClientRects()) {
        const what = text.nodeValue!.trim().slice(0, 20);
        check(line, what);
        const over = lines.find(
          (other) =>
            other.text !== text &&
            Math.min(line.right, other.line.right) - Math.max(line.left, other.line.left) > 1 &&
            Math.min(line.bottom, other.line.bottom) - Math.max(line.top, other.line.top) > 4,
        );
        if (over) problems.push(`${what} is over ${over.text.nodeValue!.trim().slice(0, 20)}`);
        lines.push({ line, text });
      }
    }
    return [...new Set(problems)];
  });
}
