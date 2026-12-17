import { Field as BaseField } from "@base-ui/react/field";
import { Form, type FormProps } from "@base-ui/react/form";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";

/** A form that says in each Field what is wrong with it, and goes to the first one. */
export { Form, type FormProps };

/** Why a browser does not take a value, as ValidityState names it. */
export type FieldReason = Exclude<keyof ValidityState, "valid">;

export interface FieldProps extends ComponentProps<"div"> {
  label: ReactNode;
  help?: ReactNode;
  /** What the app found wrong. It stays until the app takes it away. */
  error?: ReactNode;
  /** What to say for each reason the browser finds. Left out, the browser's own words. */
  messages?: Partial<Record<FieldReason, string>>;
  /** The control: an Input, a Textarea or a Select. */
  children: ReactNode;
}

/** A control with its label, its help and what is wrong with it. */
export function Field({
  label,
  help,
  error,
  messages = {},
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
      <BaseField.Validity>
        {({ validity }) => {
          if (validity.valid !== false) return null;
          const reason = reasonsIn(messages).find((each) => validity[each]);
          const message = error || (reason && messages[reason]);
          return (
            <BaseField.Error
              match={error ? true : undefined}
              role="alert"
              className="ink-field-error"
              render={<p />}
              // Without children it has the form's own error, or the browser's words.
              {...(message && { children: message })}
            />
          );
        }}
      </BaseField.Validity>
    </BaseField.Root>
  );
}

function reasonsIn(messages: object): FieldReason[] {
  return Object.keys(messages) as FieldReason[];
}
