import { Card, Container } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Container size="wide" render={<main />}>
      <Card>
        <p style={{ margin: 0, font: "400 14px/20px var(--ink-font-body)" }}>
          The gate opens at nine, and the last one out locks it.
        </p>
      </Card>
    </Container>
  );
}
