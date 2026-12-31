import type { Page } from "@playwright/test";
import type { Area } from "./pixels.ts";

/** What a person operates, however it is marked up. */
const controls = [
  ...["a[href]", "button", "input:not([type=hidden])", "select", "textarea", "summary"],
  ...[
    ...["button", "checkbox", "combobox", "link", "menuitem", "menuitemcheckbox"],
    ...["menuitemradio", "option", "radio", "searchbox", "slider", "spinbutton"],
    ...["switch", "tab", "textbox"],
  ].map((role) => `[role=${role}]`),
].join();

/** A control whose outline is what shows that it is there. */
const outlined = [
  "input:not([type=hidden], [type=button], [type=submit], [type=reset], [type=image], [type=range])",
  ...["select", "textarea"],
  ...["checkbox", "combobox", "radio", "searchbox", "spinbutton", "switch", "textbox"].map(
    (role) => `[role=${role}]`,
  ),
].join();

export interface Seen extends Area {
  /** For a message: the text itself, or the start of the markup. */
  what: string;
}

export interface Parts {
  /** Each line of text, with whether WCAG counts it as large. */
  text: (Seen & { large: boolean })[];
  icons: Seen[];
  outlines: Seen[];
  /** With the size of what a finger can hit, across its middle. */
  targets: (Seen & { hit: { width: number; height: number } })[];
  /** Text that does not fit in the control it belongs to. */
  spilt: string[];
}

/** What is to be seen on the page, and where, without a word on how it is made. */
export function partsOf(page: Page): Promise<Parts> {
  return page.evaluate(
    ({ controls, outlined }) => {
      const parts: Parts = { text: [], icons: [], outlines: [], targets: [], spilt: [] };
      const box = ({ x, y, width, height }: DOMRect) => ({ x, y, width, height });
      const markup = (element: Element) =>
        (element.cloneNode(false) as Element).outerHTML.slice(0, 120);

      /** Not hidden, not for a screen reader alone, and not behind something else. */
      function seen(
        element: Element,
        { x, y, width, height }: DOMRect,
        opacityProperty = true,
      ): boolean {
        if (width < 2 || height < 2) return false;
        if (!element.checkVisibility({ opacityProperty, visibilityProperty: true })) return false;
        for (let up: Element | null = element; up; up = up.parentElement) {
          const { width: across, height: down } = up.getBoundingClientRect();
          if (up.tagName !== "BODY" && getComputedStyle(up).overflow !== "visible") {
            if (across < 2 || down < 2) return false;
          }
        }
        const top = document.elementFromPoint(x + width / 2, y + height / 2);
        return !top || top.contains(element) || element.contains(top);
      }

      const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node = texts.nextNode(); node; node = texts.nextNode()) {
        const parent = node.parentElement!;
        const what = node.nodeValue!.trim();
        if (!what || parent.closest("script, style, select, textarea")) continue;
        const style = getComputedStyle(parent);
        const size = parseFloat(style.fontSize);
        const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
        const range = document.createRange();
        range.selectNodeContents(node);
        // A range includes the text beyond an ellipsis. Measure the painted part when
        // the label clips it, still checking that the label fits inside its control.
        const clip =
          style.textOverflow === "ellipsis" && style.overflowX === "hidden"
            ? parent.getBoundingClientRect()
            : null;
        const lines = [...range.getClientRects()]
          .map((line) => {
            if (!clip) return line;
            const start = Math.max(line.left, clip.left);
            return new DOMRect(
              start,
              line.y,
              Math.min(line.right, clip.right) - start,
              line.height,
            );
          })
          .filter((line) => seen(parent, line));
        parts.text.push(...lines.map((line) => ({ ...box(line), what, large })));

        const control = parent.closest(controls);
        if (!control || getComputedStyle(control).display === "inline") continue;
        const around = control.getBoundingClientRect();
        const spills = lines.some(
          (line) =>
            line.left < around.left - 1 ||
            line.right > around.right + 1 ||
            line.top + line.height / 2 < around.top ||
            line.top + line.height / 2 > around.bottom,
        );
        if (spills) parts.spilt.push(what);
      }

      for (const icon of document.body.querySelectorAll("svg")) {
        const around = icon.getBoundingClientRect();
        if (seen(icon, around)) parts.icons.push({ ...box(around), what: markup(icon) });
      }

      for (const control of document.body.querySelectorAll<HTMLElement>(controls)) {
        const around = control.getBoundingClientRect();
        // A transparent one is hit all the same: its label may be what shows it.
        if (control.closest("[aria-hidden=true], [inert]") || !seen(control, around, false)) {
          continue;
        }
        const what = markup(control);
        const style = getComputedStyle(control);
        if (control.matches(outlined) && seen(control, around))
          parts.outlines.push({ ...box(around), what });

        const field = control as HTMLInputElement;
        if (
          control.matches(
            "input:not([type=checkbox], [type=radio], [type=range]), select, textarea",
          )
        ) {
          const text = field.value || field.placeholder;
          const start = (side: "Left" | "Top" | "Right" | "Bottom") =>
            parseFloat(style[`padding${side}`]) + parseFloat(style[`border${side}Width`]);
          if (text) {
            parts.text.push({
              what: text,
              large: false,
              x: around.x + start("Left"),
              y: around.y + start("Top"),
              width: around.width - start("Left") - start("Right"),
              height: around.height - start("Top") - start("Bottom"),
            });
          }
        }

        // A link in a sentence is as tall as its line, which WCAG allows.
        if (style.display === "inline" || control.matches(":disabled, [aria-disabled=true]")) {
          continue;
        }
        const hits = (x: number, y: number) => {
          const top = document.elementFromPoint(x, y);
          const label = top?.closest("label");
          return control.contains(top) || label?.control === control || label?.contains(control);
        };
        // From its middle, a pixel at a time, as far as it is hit. Between two
        // pixels some browsers take the next one, so a point is always a whole one.
        const x = Math.floor(around.x + around.width / 2);
        const y = Math.floor(around.y + around.height / 2);
        const reach = (across: number, down: number) => {
          let far = 0;
          while (far < 60 && hits(x + across * (far + 1), y + down * (far + 1))) far++;
          return far;
        };
        const middle = hits(x, y) ? 1 : 0;
        parts.targets.push({
          ...box(around),
          what,
          hit: {
            width: middle + reach(1, 0) + reach(-1, 0),
            height: middle + reach(0, 1) + reach(0, -1),
          },
        });
      }
      return parts;
    },
    { controls, outlined },
  );
}

/** The part of the window that has anything in it, from its corner. The rest is blank. */
export async function usedArea(page: Page): Promise<Area> {
  return page.evaluate(() => {
    // The React page's own wrapper is as wide as the window, whatever it holds.
    const boxes = [...document.body.querySelectorAll("*:not(#root)")]
      .filter((element) => element.checkVisibility())
      .map((element) => element.getBoundingClientRect());
    const room = 24;
    const end = (sides: number[], whole: number) =>
      Math.min(whole, Math.ceil(Math.max(0, ...sides)) + room);
    return {
      x: 0,
      y: 0,
      width: end(
        boxes.filter(({ width }) => width > 0).map(({ right }) => right),
        innerWidth,
      ),
      height: end(
        boxes.filter(({ height }) => height > 0).map(({ bottom }) => bottom),
        innerHeight,
      ),
    };
  });
}
