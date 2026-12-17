import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Tab, TabList, TabPanel, Tabs } from "./index.tsx";

test("a server draws the panel that is shown at the start, and what is to be kept of the others", () => {
  const html = renderToStaticMarkup(
    <Tabs defaultValue="notes">
      <TabList aria-label="Bed 12">
        <Tab value="about">About</Tab>
        <Tab value="notes">Notes</Tab>
      </TabList>
      <TabPanel value="about">Four metres</TabPanel>
      <TabPanel value="plan" keepMounted>
        Beans
      </TabPanel>
      <TabPanel value="notes" className="mt-4">
        The far corner
      </TabPanel>
    </Tabs>,
  );

  expect(html).not.toContain("Four metres");
  expect(html).toMatch(/<div[^>]* hidden=""[^>]*>Beans/);
  expect(html).toMatch(/<div(?![^>]* hidden)[^>]* class="ink-tab-panel mt-4"[^>]*>The far corner/);
});
