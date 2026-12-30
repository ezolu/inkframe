import { Card, Disclosure, Field, Input, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack style={{ maxWidth: 400 }}>
      <Card>
        <Disclosure label="Gift options">
          <Field label="Gift message">
            <Input name="message" />
          </Field>
        </Disclosure>
      </Card>
      <Disclosure
        card
        label="Delivery notes"
        defaultOpen
        onToggle={(event) => console.info("Delivery notes", event.currentTarget.open)}
      >
        <Field label="Delivery instructions">
          <Input name="instructions" />
        </Field>
      </Disclosure>
    </Stack>
  );
}
