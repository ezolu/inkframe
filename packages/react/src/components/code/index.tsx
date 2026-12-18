import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export type CodeProps = ComponentProps<"code">;

/** A piece of code in a sentence. */
export function Code({ className, ...props }: CodeProps): ReactElement {
  return <code {...props} className={classNames("ink-code", className)} />;
}
