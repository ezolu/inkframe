import { Field as BaseField } from "@base-ui/react/field";
import { Form as BaseForm, type FormProps } from "@base-ui/react/form";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { bringForward } from "../../bring-forward.ts";
import { classNames } from "../../class-names.ts";
import { FieldError, type FieldReason } from "../../field-error.tsx";

export type { FormProps };

/**
 * A form that says in each Field what is wrong with it, and goes to the first one,
 * showing first the tab of a panel that it is in.
 */
export function Form<Values extends Record<string, unknown> = Record<string, unknown>>({
  onSubmitCapture,
  ...props
}: FormProps<Values>): ReactElement {
  return (
    <BaseForm<Values>
      {...props}
      onSubmitCapture={(event) => {
        // Before the form looks for that field, which it can only go to once it is shown.
        const first = [...event.currentTarget.elements].find(
          (control) =>
            control.getAttribute("aria-invalid") === "true" ||
            ((control as HTMLInputElement).willValidate &&
              !(control as HTMLInputElement).validity.valid),
        );
        bringForward(first);
        onSubmitCapture?.(event);
      }}
    />
  );
}

export type { FieldReason };

export interface FieldProps extends ComponentProps<"div"> {
  label: ReactNode;
  help?: ReactNode;
  /** What the app found wrong. It stays until the app takes it away. */
  error?: ReactNode;
  /** What to say for each reason the browser finds. Left out, the browser's own words. */
  messages?: Partial<Record<FieldReason, string>>;
  /** The control: an Input, a Textarea, a Select, a Checkbox or a Switch. */
  children: ReactNode;
}

/** A control with its label, its help and what is wrong with it. */
export function Field({
  label,
  help,
  error,
  messages,
  className,
  children,
  ...props
}: FieldProps): ReactElement {
  return (
    <BaseField.Root
      {...props}
      // While a person types, an error can only go. It comes back once they leave.
      validationMode="onBlur"
      invalid={Boolean(error)}
      className={classNames("ink-field", className)}
    >
      <BaseField.Label className="ink-field-label">{label}</BaseField.Label>
      {children}
      {help && <BaseField.Description className="ink-field-help">{help}</BaseField.Description>}
      <FieldError error={error} messages={messages} />
    </BaseField.Root>
  );
}
