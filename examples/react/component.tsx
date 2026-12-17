// Shows one component's example: component.html?name=button
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "./app.css";

const examples = import.meta.glob<{ default: ComponentType }>("../components/*/example.tsx");
const name = new URLSearchParams(location.search).get("name");
const load = examples[`../components/${name}/example.tsx`];
if (!load) throw new Error(`No React example named ${name}`);

const { default: Example } = await load();
createRoot(document.getElementById("root")!).render(<Example />);
