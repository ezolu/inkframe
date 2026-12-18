import { Field as BaseField } from "@base-ui/react/field";
import { Form, type FormProps } from "@base-ui/react/form";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";
import { FieldError, type FieldReason } from "../../field-error.tsx";

/** A form that says in each Field what is wrong with it, and goes to the first one. */
export { Form, type FormProps };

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
