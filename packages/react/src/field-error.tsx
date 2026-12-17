import { Field } from "@base-ui/react/field";
import { afterPress, isPressing } from "@ezolu/inkframe/press";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";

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
          <Message
            match={error ? true : undefined}
            // Without children it has the form's own error, or the browser's words.
            {...(message && { children: message })}
          />
        );
      }}
    </Field.Validity>
  );
}

/** It takes up room, so one that a press brings about waits until the press has had its click. */
function Message(props: Field.Error.Props): ReactElement | null {
  const [waits, setWaits] = useState(isPressing);
  useEffect(() => (waits ? afterPress(() => setWaits(false)) : undefined), [waits]);
  if (waits) return null;
  return <Field.Error {...props} role="alert" className="ink-field-error" render={<p />} />;
}

function reasonsIn(messages: object): FieldReason[] {
  return Object.keys(messages) as FieldReason[];
}
