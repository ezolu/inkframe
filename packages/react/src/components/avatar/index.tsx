import { type ComponentProps, type ReactElement, useState } from "react";
import { classNames } from "../../class-names.ts";
import type { ControlSize } from "../../control-size.ts";

export type AvatarProps = Omit<ComponentProps<"span">, "children"> & {
  /** The person's name: what a screen reader hears, and where the initials come from. */
  name: string;
  /** Their picture. Without it, or when it does not load, the initials show. */
  src?: string;
  /** 32px, 36px or 44px across. */
  size?: ControlSize;
  /** Beside the person's name, where a screen reader would hear it twice. */
  decorative?: boolean;
};

/** The first letters of a name's first and last words. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = (word = "") => Array.from(word)[0] ?? "";
  const letters = words.length > 1 ? first(words[0]) + first(words.at(-1)) : first(words[0]);
  return letters.toLocaleUpperCase();
}

/** A person's picture, or their initials when there is none. */
export function Avatar({
  name,
  src,
  size = "default",
  decorative = false,
  className,
  ...props
}: AvatarProps): ReactElement {
  const [failed, setFailed] = useState<string>();
  const shown = src !== undefined && failed !== src;
  return (
    <span
      {...props}
      className={classNames("ink-avatar", className)}
      {...(size !== "default" && { "data-size": size })}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": name })}
    >
      <span {...(!decorative && { "aria-hidden": true })}>{initials(name)}</span>
      {shown && <img alt="" src={src} onError={() => setFailed(src)} />}
    </span>
  );
}
