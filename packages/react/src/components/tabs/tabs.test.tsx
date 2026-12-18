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

test("the tab that is shown at the start has to be said, since a server cannot find the first", () => {
  // @ts-expect-error Neither value nor defaultValue.
  const neither = <Tabs />;
  const kept = <Tabs value="about" onValueChange={() => {}} />;

  expect(neither.props).not.toHaveProperty("defaultValue");
  expect(kept.props).toHaveProperty("value", "about");
});

test("tabs without the one shown at the start say so, rather than losing a tab later", () => {
  // An app without types: the tabs would start with no tab kept, and a form that
  // brings one forward would then turn them into tabs the app keeps.
  const Untyped = Tabs as (props: object) => ReturnType<typeof Tabs>;
  expect(() => renderToStaticMarkup(<Untyped />)).toThrow(/value or defaultValue/);
});
