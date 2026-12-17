import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// The React app as its own developer would set it up: with Vite, and not with
// the tools of this repo, since it is also built away from here.
export default defineConfig({
  root: "react",
  base: "./",
  plugins: [tailwindcss()],
  build: {
    outDir: "../dist/react",
    emptyOutDir: true,
    rolldownOptions: { input: ["./index.html", "./component.html"] },
  },
});
