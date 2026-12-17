import {
  Button,
  Card,
  Field,
  Heading,
  Input,
  SplitPanel,
  Stack,
  Text,
} from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <SplitPanel wider="end" gap={8}>
      <Stack gap={2}>
        <Heading level={2}>Come and see</Heading>
        <Text>
          Visits are on Saturdays. One of us shows you round, and you can try your hand at a bed.
        </Text>
      </Stack>
      <Card>
        <Stack render={<form />}>
          <Field label="Full name">
            <Input name="full-name" autoComplete="name" />
          </Field>
          <Button type="submit">Book a visit</Button>
        </Stack>
      </Card>
    </SplitPanel>
  );
}
