import { createContext, type ReactElement, useContext } from "react";

/** In a Choice, the id of its help, or nothing when it has none. Outside one, null. */
export const ChoiceHelp = createContext<string | undefined | null>(null);

/**
 * Has a control in a Choice described by its own help alone. Base UI adds the
 * help and the error of the group, which a screen reader has read by then.
 */
export function useChoiceControl(): {
  render?: (props: React.ComponentProps<"span">) => ReactElement;
} {
  const help = useContext(ChoiceHelp);
  if (help === null) return {};
  return {
    render: (props) => <span {...props} aria-describedby={help} />,
  };
}
