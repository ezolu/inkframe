import { type ComponentProps, createElement, type ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface IconProps extends Omit<
  ComponentProps<"svg">,
  "children" | "dangerouslySetInnerHTML" | "role" | "aria-hidden" | "width" | "height" | "viewBox"
> {
  /** 14px, 16px or 20px, to go in a control of the same name. */
  size?: "compact" | "default" | "comfortable";
  /** What the icon says, when no text beside it does. Without one, a screen reader passes it by. */
  "aria-label"?: string;
}

export type Icon = (props: IconProps) => ReactElement;

type Shape = [tag: string, attributes: Record<string, string>];

/** Makes the component of one icon. A directional one is turned round in a right-to-left page. */
export function createIcon(shapes: Shape[], directional = false): Icon {
  return function Icon({ size, className, ...props }) {
    const named = Boolean(props["aria-label"] || props["aria-labelledby"]);
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
        viewBox="0 0 24 24"
        width="16"
        height="16"
        role={named ? "img" : undefined}
        aria-hidden={named ? undefined : true}
        data-size={size}
        data-directional={directional ? "" : undefined}
        className={classNames("ink-icon", className)}
      >
        {shapes.map(([tag, attributes], at) => createElement(tag, { ...attributes, key: at }))}
      </svg>
    );
  };
}
