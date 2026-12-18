import { Button, Card, Heading, Stack, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Card style={{ maxWidth: 400 }}>
      <Stack gap={3} align="start">
        <Heading level={2}>Seed swap</Heading>
        <Text>Bring the seeds you have left over, and take home something new.</Text>
        <Button>Save my place</Button>
      </Stack>
    </Card>
  );
}
