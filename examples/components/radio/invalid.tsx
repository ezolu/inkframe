import { Choice, Form, Radio, RadioGroup } from "@ezolu/inkframe-react";

const fromServer = { glaze: "We have no glossy glaze left" };

export default function Example() {
  return (
    <Form errors={fromServer}>
      <RadioGroup label="Glaze" name="glaze" defaultValue="glossy">
        <Choice label="Matte">
          <Radio value="matte" />
        </Choice>
        <Choice label="Glossy">
          <Radio value="glossy" />
        </Choice>
      </RadioGroup>
    </Form>
  );
}
