import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { DirectionProvider, type TextDirection } from "@base-ui/react/direction-provider";
import { Field } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { type ComponentProps, type ReactElement, type ReactNode, useId, useState } from "react";
import { ChoiceHelp, GroupDisabled } from "../../choice.tsx";
import { classNames } from "../../class-names.ts";
import { FieldError, type FieldErrorProps } from "../../field-error.tsx";

export interface ChoiceGroupProps extends FieldErrorProps {
  /** What the choices are about. It names the group. */
  label: ReactNode;
  help?: ReactNode;
  /** What the form calls what is picked. */
  name?: string;
  disabled?: boolean;
  className?: string;
  /** A Choice for each. */
  children: ReactNode;
}

export interface RadioGroupProps
  extends
    ChoiceGroupProps,
    Omit<BaseRadioGroup.Props<string>, keyof ChoiceGroupProps | "render" | "style"> {}

/** Several choices, each with a Radio. A person picks one. */
export function RadioGroup({ className, onFocus, ...props }: RadioGroupProps): ReactElement {
  const { label, help, error, messages, name, disabled, children, ...others } = props;
  const [direction, setDirection] = useState<TextDirection>("ltr");
  return (
    // The left arrow goes to the next radio where that is the way the page reads.
    <DirectionProvider direction={direction}>
      <Group
        {...{ label, help, error, messages, name, disabled }}
        control={
          <BaseRadioGroup
            {...others}
            // Each radio says that it is disabled, as in a fieldset.
            aria-disabled={undefined}
            onFocus={(event) => {
              setDirection(getComputedStyle(event.currentTarget).direction as TextDirection);
              onFocus?.(event);
            }}
            className={classNames("ink-field", className)}
          />
        }
      >
        {children}
      </Group>
    </DirectionProvider>
  );
}

export interface CheckboxGroupProps
  extends
    ChoiceGroupProps,
    Omit<BaseCheckboxGroup.Props, keyof ChoiceGroupProps | "render" | "style"> {}

/** Several choices, each with a Checkbox. A person picks as many as they like. */
export function CheckboxGroup({ className, ...props }: CheckboxGroupProps): ReactElement {
  const { label, help, error, messages, name, disabled, children, ...others } = props;
  return (
    <Group
      {...{ label, help, error, messages, name, disabled }}
      control={<BaseCheckboxGroup {...others} className={classNames("ink-field", className)} />}
    >
      {children}
    </Group>
  );
}

export interface ChoiceProps extends ComponentProps<"div"> {
  label: ReactNode;
  help?: ReactNode;
  /** It cannot be picked now, though the others can. */
  disabled?: boolean;
  /** A Radio or a Checkbox. */
  children: ReactNode;
}

/** One of the choices of a group: a control, its label, and its help. */
export function Choice({ label, help, className, children, ...props }: ChoiceProps): ReactElement {
  const helpId = useId();
  return (
    <Field.Item {...props} className={classNames("ink-choice", className)}>
      <Field.Label className="ink-field-label">{label}</Field.Label>
      <ChoiceHelp.Provider value={help ? helpId : undefined}>{children}</ChoiceHelp.Provider>
      {help && (
        <p id={helpId} className="ink-field-help">
          {help}
        </p>
      )}
    </Field.Item>
  );
}

/** The field, the fieldset and the control are all one element. */
function Group({
  label,
  help,
  error,
  messages,
  name,
  disabled,
  control,
  children,
}: ChoiceGroupProps & { control: ReactElement }): ReactElement {
  return (
    <Field.Root
      name={name}
      disabled={disabled}
      // What is wrong is said once a person leaves the group, as a Field does.
      validationMode="onBlur"
      invalid={Boolean(error)}
      render={<Fieldset.Root render={control} />}
    >
      <Fieldset.Legend className="ink-field-label">{label}</Fieldset.Legend>
      {help && <Field.Description className="ink-field-help">{help}</Field.Description>}
      <GroupDisabled.Provider value={Boolean(disabled)}>{children}</GroupDisabled.Provider>
      <FieldError error={error} messages={messages} />
    </Field.Root>
  );
}
