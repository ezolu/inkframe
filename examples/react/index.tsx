import { AppearanceSwitch, Button } from "@ezolu/inkframe-react";
import { createRoot } from "react-dom/client";
import "./app.css";

createRoot(document.getElementById("root")!).render(
  <main>
    <Button>Save changes</Button> <AppearanceSwitch />
  </main>,
);
