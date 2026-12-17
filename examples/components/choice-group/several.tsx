import { Checkbox, CheckboxGroup, Choice } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <CheckboxGroup
      label="What should we tell you about?"
      name="about"
      defaultValue={["orders", "payments"]}
    >
      <Choice label="New orders">
        <Checkbox value="orders" />
      </Choice>
      <Choice label="Late payments">
        <Checkbox value="payments" />
      </Choice>
      <Choice label="Low stock" help="You say how low, for each product">
        <Checkbox value="stock" />
      </Choice>
    </CheckboxGroup>
  );
}
