import {
  AppName,
  AuthLayout,
  Button,
  Heading,
  Link,
  Stack,
  Text,
  TopBar,
} from "@ezolu/inkframe-react";

export default function Recovery() {
  return (
    <AuthLayout
      topBar={
        <TopBar>
          <AppName>Tansy Lane</AppName>
        </TopBar>
      }
    >
      <Stack>
        <Heading level={1}>Check your email</Heading>
        <Text>If this address has an account, a link is on its way to it.</Text>
        <Text>The link works for an hour. With it you choose a new password.</Text>
        <Button variant="quiet" size="comfortable">
          Ask again
        </Button>
        <Text>
          <Link standalone href="#sign-in">
            Back to signing in
          </Link>
        </Text>
      </Stack>
    </AuthLayout>
  );
}
