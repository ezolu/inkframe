import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { CodeBlock } from "./index.tsx";

test("a code block is a named region the keyboard can reach and scroll", () => {
  expect(renderToStaticMarkup(<CodeBlock label="Install">npm install</CodeBlock>)).toBe(
    '<div class="ink-code-block"><pre role="region" aria-label="Install" tabindex="0"><code>npm install</code></pre></div>',
  );
});

test("with a copy label, it has a button that copies its code", () => {
  const html = renderToStaticMarkup(
    <CodeBlock label="Install" copyLabel="Copy command">
      npm install
    </CodeBlock>,
  );
  expect(html).toMatch(/<\/pre><button[^>]*aria-label="Copy command"/);
});
