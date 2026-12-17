import { Card, Container, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Container size="wide" render={<main />}>
      <Card>
        <Text>The gate opens at nine, and the last one out locks it.</Text>
      </Card>
    </Container>
  );
}
