import { AppearanceSwitch, AppName, Button } from "@ezolu/inkframe-react";
import { createRoot } from "react-dom/client";
import theme from "../theme/theme.json" with { type: "json" };
import "./app.css";
import "../theme/theme.css";

createRoot(document.getElementById("root")!).render(
  <>
    <header>
      <AppName>{theme.name}</AppName>
    </header>
    <main>
      <Button>Save changes</Button> <AppearanceSwitch />
    </main>
  </>,
);
