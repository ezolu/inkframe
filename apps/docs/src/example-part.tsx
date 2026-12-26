// One example of a component: its preview, a place to change it and see the
// preview follow, and the tested text to copy, in HTML and in React.
import {
  Button,
  Field,
  Heading,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Textarea,
} from "@ezolu/inkframe-react";
import { Source } from "./source.tsx";
import { paletteCss, usePalette } from "./palette.tsx";
import { type ReactElement, useEffect, useId, useRef, useState } from "react";
import { type GeneratedRecord, release } from "./catalogue.ts";
import {
  type Conditions,
  editedKey,
  previewAddress,
  type Shown,
  versionNames,
  versions,
} from "./preview-address.ts";
import { surroundingsOf } from "./preview-settings.tsx";

type Example = GeneratedRecord["examples"][number];

interface ExamplePartProps {
  name: string;
  example: Example;
  /** The page's settings, which its HTML and React tabs change too. */
  conditions: Conditions;
  onChange: (conditions: Conditions) => void;
}

export function ExamplePart({
  name,
  example,
  conditions,
  onChange,
}: ExamplePartProps): ReactElement {
  const heading = useId();
  return (
    <section
      id={`example-${name}-${example.id}`}
      aria-labelledby={heading}
      className="catalogue-example"
    >
      <Stack gap={3}>
        <Heading level={3} size="part" id={heading}>
          {example.shows}
        </Heading>
        <Tabs
          value={conditions.version}
          onValueChange={(version: string) =>
            onChange({
              ...conditions,
              version: versions.find((each) => each === version) ?? "html",
            })
          }
        >
          <TabList aria-label={`${example.shows}, in`}>
            <Tab value="html">HTML</Tab>
            <Tab value="react">React</Tab>
          </TabList>
          {versions.map((each) => (
            <TabPanel key={each} value={each}>
              <Version
                shown={{ name, example: example.id, version: each, ...surroundingsOf(conditions) }}
                tested={example[each]}
                width={conditions.width}
                fillsScreen={example.fillsScreen}
              />
            </TabPanel>
          ))}
        </Tabs>
      </Stack>
    </section>
  );
}

interface VersionProps {
  shown: Shown;
  /** The text of the file that the checks run. */
  tested: string;
  width?: number;
  fillsScreen?: boolean;
}

function Version({ shown, tested, width, fillsScreen }: VersionProps): ReactElement {
  const key = editedKey(shown, release);
  const [source, setSource] = useState(() => sessionStorage.getItem(key) ?? tested);
  const [shownSource, setShownSource] = useState(source);
  const name = versionNames[shown.version];

  // The frame opens again once the reader stops typing for a moment.
  useEffect(() => {
    const wait = setTimeout(() => {
      if (source === tested) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, source);
      setShownSource(source);
    }, 300);
    return () => clearTimeout(wait);
  }, [key, source, tested]);

  return (
    <Stack gap={3}>
      <Preview
        shown={shown}
        source={shownSource}
        width={width}
        fillsScreen={fillsScreen}
        title={`Preview of the ${name}`}
      />
      <details className="catalogue-edit">
        <summary>Edit this example</summary>
        <Stack gap={2}>
          <Field
            label={`The ${name}`}
            help="Your edits update the preview. Copy always returns the tested example."
          >
            <Textarea
              className="catalogue-editor"
              value={source}
              onChange={(event) => setSource(event.target.value)}
              rows={Math.min(24, source.split("\n").length + 1)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              dir="ltr"
            />
          </Field>
          <div>
            <Button variant="quiet" disabled={source === tested} onClick={() => setSource(tested)}>
              Undo my changes
            </Button>
          </div>
        </Stack>
      </details>
      <Source code={tested} name={name} />
    </Stack>
  );
}

interface PreviewProps {
  shown: Shown;
  title: string;
  /** Only to open the frame again when it changes: the frame reads it where the page left it. */
  source?: string;
  /** Of the frame's window, which its media queries read. As wide as the page when left out. */
  width?: number;
  fillsScreen?: boolean;
  /** Opened only once the reader comes near it, as a page of many is. */
  lazy?: boolean;
}

/**
 * The example in a frame of its own, as high as what is in it. A frame wider
 * than the page scrolls sideways in its place.
 */
export function Preview({
  shown,
  title,
  source,
  width,
  fillsScreen,
  lazy,
}: PreviewProps): ReactElement {
  const { accent } = usePalette();
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(fillsScreen ? 560 : 96);

  function applyAccent() {
    const doc = frame.current?.contentDocument;
    if (!doc?.head) return;
    const style = doc.getElementById("catalogue-preset") ?? doc.createElement("style");
    style.id = "catalogue-preset";
    style.textContent = paletteCss(accent);
    if (!style.isConnected) doc.head.append(style);
  }
  useEffect(applyAccent, [accent]);
  function measure(): void {
    applyAccent();
    if (fillsScreen) return;
    const page = frame.current?.contentDocument?.documentElement;
    if (!page) return;
    // Changing the frame height can resize its own document. Defer the write
    // until the next paint so WebKit can finish delivering this observation.
    let pending = 0;
    const follow = new ResizeObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        if (frame.current?.contentDocument?.documentElement === page)
          setHeight(Math.max(96, page.scrollHeight));
      });
    });
    follow.observe(page);
    frame.current!.contentWindow!.addEventListener(
      "pagehide",
      () => {
        cancelAnimationFrame(pending);
        follow.disconnect();
      },
      { once: true },
    );
  }

  const address = previewAddress(shown);
  const preview = (
    <iframe
      // A new frame for each text and each address, so that every script starts again on it alone.
      key={`${address} ${source}`}
      ref={frame}
      className="catalogue-preview"
      title={title}
      src={address}
      loading={lazy ? "lazy" : undefined}
      style={{ height, ...(width && { inlineSize: `${width}px` }) }}
      onLoad={measure}
    />
  );
  if (!width) return preview;
  return (
    <div
      className="catalogue-frame"
      tabIndex={0}
      role="region"
      aria-label={`${title}, ${width}px wide`}
    >
      {preview}
    </div>
  );
}
