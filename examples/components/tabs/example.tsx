import { Link, Tab, TabList, TabPanel, Tabs, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Tabs defaultValue="about">
      <TabList aria-label="Bed 12">
        <Tab value="about">About</Tab>
        <Tab value="planting">Planting</Tab>
        <Tab value="watering">Watering</Tab>
        <Tab value="notes">Notes</Tab>
      </TabList>
      <TabPanel value="about">
        <Text>Four metres by one, in the sun from noon.</Text>
      </TabPanel>
      <TabPanel value="planting">
        <Text>Beans in May, and leeks once those are done.</Text>
      </TabPanel>
      <TabPanel value="watering">
        <Text>Every second evening, at the roots.</Text>
      </TabPanel>
      <TabPanel value="notes">
        <Text>
          The far corner stays wet. <Link href="#drain">Plan a drain</Link>
        </Text>
      </TabPanel>
    </Tabs>
  );
}
