import { Container, Field, Grid, Input } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Container render={<form />}>
      <Grid size="wide">
        <Field label="First name">
          <Input name="first-name" autoComplete="given-name" />
        </Field>
        <Field label="Last name">
          <Input name="last-name" autoComplete="family-name" />
        </Field>
        <Field label="Email address">
          <Input name="email" autoComplete="email" />
        </Field>
        <Field label="Phone number">
          <Input name="phone" autoComplete="tel" />
        </Field>
      </Grid>
    </Container>
  );
}
