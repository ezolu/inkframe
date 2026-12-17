import { createContext } from "react";

/**
 * In a Choice, the id of its help, or nothing when it has none. Outside one, null.
 *
 * A control in a Choice is described by that help alone. Base UI adds the help and
 * the error of the group, which a screen reader has read by then.
 */
export const ChoiceHelp = createContext<string | undefined | null>(null);

/** None of the choices of the group can be picked, so it is not a stop of Tab either. */
export const GroupDisabled = createContext(false);
