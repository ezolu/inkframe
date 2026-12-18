// Shows one example of a component: component.html?name=button&example=disabled
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "./app.css";

const examples = import.meta.glob<{ default: ComponentType }>("../components/*/*.tsx");
const asked = new URLSearchParams(location.search);
const file = `${asked.get("name")}/${asked.get("example") ?? "example"}.tsx`;
const load = examples[`../components/${file}`];
if (!load) throw new Error(`No React example ${file}`);

const { default: Example } = await load();
createRoot(document.getElementById("root")!).render(<Example />);
