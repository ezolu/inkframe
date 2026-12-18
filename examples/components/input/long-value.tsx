import { Field, Input } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Delivery city">
      <Input
        name="city"
        defaultValue="Llanfairpwllgwyngyll by the old harbour, second street after the bridge"
      />
    </Field>
  );
}
