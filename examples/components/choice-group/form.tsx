import {
  Button,
  Checkbox,
  CheckboxGroup,
  Choice,
  Form,
  Radio,
  RadioGroup,
  Stack,
} from "@ezolu/inkframe-react";

const fromServer = { about: "Pick at least one" };

export default function Example() {
  return (
    <Stack gap={8} render={<Form errors={fromServer} />}>
      <RadioGroup
        label="How should we send it?"
        name="delivery"
        required
        messages={{ valueMissing: "Pick how we should send it" }}
      >
        <Choice label="To your door">
          <Radio value="door" />
        </Choice>
        <Choice label="To a shop near you">
          <Radio value="shop" />
        </Choice>
      </RadioGroup>
      <CheckboxGroup label="What should we tell you about?" name="about">
        <Choice label="New orders">
          <Checkbox value="orders" />
        </Choice>
        <Choice label="Late payments">
          <Checkbox value="payments" />
        </Choice>
      </CheckboxGroup>
      <Button type="submit" style={{ alignSelf: "start" }}>
        Continue
      </Button>
    </Stack>
  );
}
