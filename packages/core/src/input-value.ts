/**
 * Puts a value in an input as typing would, through the input's own setter. React
 * watches the value an input is given, and would take one set the usual way for
 * one it set itself: it would not call onChange, nor would a Field check it again.
 * Send `input` after it, and `change` once the value is final.
 */
export function setInputValue(input: HTMLInputElement, value: string): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
}
