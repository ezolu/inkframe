import { Field } from "@base-ui/react/field";
import type { ReactElement, ReactNode } from "react";

/** Why a browser does not take a value, as ValidityState names it. */
export type FieldReason = Exclude<keyof ValidityState, "valid">;

export interface FieldErrorProps {
  error?: ReactNode;
  messages?: Partial<Record<FieldReason, string>>;
}

/** What is wrong with the field or the group around it, when something is. */
export function FieldError({ error, messages = {} }: FieldErrorProps): ReactElement {
  return (
    <Field.Validity>
      {({ validity }) => {
        if (validity.valid !== false) return null;
        const reason = reasonsIn(messages).find((each) => validity[each]);
        const message = error || (reason && messages[reason]);
        return (
          <Field.Error
            match={error ? true : undefined}
            role="alert"
            className="ink-field-error"
            render={<p />}
            // Without children it has the form's own error, or the browser's words.
            {...(message && { children: message })}
          />
        );
      }}
    </Field.Validity>
  );
}

function reasonsIn(messages: object): FieldReason[] {
  return Object.keys(messages) as FieldReason[];
}
