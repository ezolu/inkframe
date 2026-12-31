import { Button, EmptyState, Field, Form, Input, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <EmptyState
      title="No members yet"
      action={
        <Form>
          <Stack render={<fieldset className="ink-field" />} gap={3}>
            <Field label="Email address">
              <Input
                name="email"
                type="email"
                dir="ltr"
                autoComplete="email"
                size="comfortable"
                required
              />
            </Field>
            <Button type="submit" size="comfortable">
              Send invitation
            </Button>
          </Stack>
        </Form>
      }
    >
      Members you add appear here.
    </EmptyState>
  );
}
