import { Button, Field, Form, Input, Tab, TabList, TabPanel, Tabs } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Form style={{ display: "grid", gap: 16, maxWidth: 400 }}>
      <Tabs defaultValue="about">
        <TabList aria-label="Bed 12">
          <Tab value="about">About</Tab>
          <Tab value="watering">Watering</Tab>
        </TabList>
        <TabPanel value="about" keepMounted>
          <Field label="Bed name">
            <Input name="bed-name" defaultValue="Bed 12" required />
          </Field>
        </TabPanel>
        <TabPanel value="watering" keepMounted>
          <Field label="Litres each evening" messages={{ valueMissing: "Say how many litres" }}>
            <Input name="litres" type="number" required />
          </Field>
        </TabPanel>
      </Tabs>
      <Button type="submit">Save</Button>
    </Form>
  );
}
