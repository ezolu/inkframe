// Makes a React example that a reader has edited into a component, in the
// browser. It may import what the tested examples import, and no more.
import * as inkframe from "@ezolu/inkframe-react";
import * as icons from "@ezolu/inkframe-react/icons";
import * as react from "react";
import * as jsxRuntime from "react/jsx-runtime";
import type { ComponentType } from "react";
import { transform } from "sucrase";

const modules: Record<string, unknown> = {
  react,
  "react/jsx-runtime": jsxRuntime,
  "@ezolu/inkframe-react": inkframe,
  "@ezolu/inkframe-react/icons": icons,
};

/** The component that the source exports by default. Throws what is wrong with it. */
export function compileExample(source: string): ComponentType {
  const { code } = transform(source, {
    transforms: ["typescript", "jsx", "imports"],
    jsxRuntime: "automatic",
    production: true,
  });
  const exports: { default?: unknown } = {};
  const require = (name: string): unknown => {
    if (!(name in modules)) {
      throw new Error(`An example can import ${Object.keys(modules).join(", ")}, and not ${name}`);
    }
    return modules[name];
  };
  // oxlint-disable-next-line typescript/no-implied-eval -- the reader's own code, in the reader's own browser.
  new Function("require", "exports", code)(require, exports);
  if (typeof exports.default !== "function") {
    throw new Error("An example needs an export default function, the component it shows");
  }
  return exports.default as ComponentType;
}
