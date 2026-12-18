import {
  AppName,
  AuthLayout,
  Button,
  Field,
  Form,
  Heading,
  Input,
  Link,
  Stack,
  Text,
  TopBar,
} from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <AuthLayout
      topBar={
        <TopBar>
          <AppName>Tansy Lane</AppName>
        </TopBar>
      }
    >
      <Stack render={<Form method="post" />}>
        <Heading level={1}>Sign in</Heading>
        <Text tone="muted">Fill in both fields to see your beds and your seeds.</Text>
        <Field label="Email address" messages={{ valueMissing: "Enter your email address" }}>
          <Input name="email" type="email" autoComplete="username" required size="comfortable" />
        </Field>
        <Field label="Password" messages={{ valueMissing: "Enter your password" }}>
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            size="comfortable"
          />
        </Field>
        <Button type="submit" size="comfortable">
          Sign in
        </Button>
        <Text>
          <Link standalone href="#recover">
            Forgotten your password?
          </Link>
        </Text>
      </Stack>
    </AuthLayout>
  );
}
