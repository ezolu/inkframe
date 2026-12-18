// One component's page, made from its record alone: a new component has one as
// soon as it has a record.
import { Code, Heading, Link, Stack, Table, Text } from "@ezolu/inkframe-react";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import { recordOf, release, releases } from "./catalogue.ts";
import { ExamplePart } from "./example-part.tsx";
import { releaseAddress, releasesWith } from "./load-catalogue.ts";
import { addressOf } from "./route.ts";

export function ComponentPage({ name }: { name: string }): ReactElement {
  const record = recordOf(name);
  useEffect(() => {
    document.title = `${record ? name : "No such component"}: InkFrame catalogue (private preview)`;
  }, [name, record]);
  if (!record) return <Missing name={name} />;
  return (
    <Stack gap={8}>
      <Stack gap={2}>
        <Heading level={1}>{record.name}</Heading>
        <Text size="large">{record.use}</Text>
      </Stack>
      <Part title="Examples">
        <Text tone="muted">
          Edit an example to change its properties: the preview follows. The copy buttons copy the
          example as the checks run it.
        </Text>
        {record.examples.map((example) => (
          <ExamplePart key={example.id} name={record.name} example={example} />
        ))}
      </Part>
      <Part title="Properties">
        <Rows
          title="Properties"
          columns={["Name", "Type", "Default", "What it is for", "In HTML"]}
          rows={record.properties.map(({ name, type, default: start, use, html }) => [
            <Code key="name">{name}</Code>,
            <Code key="type">{type}</Code>,
            start && <Code key="default">{start}</Code>,
            use,
            html,
          ])}
        />
      </Part>
      <Part title="Events">
        <Rows
          title="Events"
          columns={["When", "In HTML", "In React"]}
          rows={record.events.map(({ when, html, react }) => [
            when,
            html && <Code key="html">{html}</Code>,
            react && <Code key="react">{react}</Code>,
          ])}
        />
      </Part>
      <Part title="CSS variables">
        <Rows
          title="CSS variables"
          columns={["Name", "What it is for"]}
          rows={record.variables.map(({ name, use }) => [<Code key="name">{name}</Code>, use])}
        />
      </Part>
      <Part title="States">
        <Rows
          title="States"
          columns={["Name", "What it means"]}
          rows={record.states.map(({ name, means }) => [name, means])}
        />
      </Part>
      <Part title="Keyboard">
        <Rows
          title="Keyboard"
          columns={["Keys", "What they do"]}
          rows={record.keyboard.map(({ keys, does }) => [<Code key="keys">{keys}</Code>, does])}
        />
      </Part>
      <Guidance title="Accessibility" lines={record.accessibility} />
      <Guidance title="Recommended uses" lines={record.recommended} />
      <Guidance title="Common mistakes" lines={record.mistakes} />
    </Stack>
  );
}

/** A component that this release has not got, and the releases that have it, if any. */
function Missing({ name }: { name: string }): ReactElement {
  const [elsewhere, setElsewhere] = useState<string[]>([]);
  useEffect(() => {
    const others = releases.filter((version) => version !== release);
    void releasesWith(name, others, new URL(location.href)).then(setElsewhere);
  }, [name]);
  return (
    <Stack gap={4}>
      <Heading level={1}>No such component</Heading>
      <Text>
        InkFrame {release} has no component named <Code>{name}</Code>.
      </Text>
      {elsewhere.length > 0 && (
        <Stack gap={2}>
          <Text>It is in:</Text>
          <ul className="catalogue-lines" aria-label={`Releases with ${name}`}>
            {elsewhere.map((version) => (
              <li key={version}>
                <Link href={releaseAddress(version, new URL(location.href))}>
                  InkFrame {version}
                </Link>
              </li>
            ))}
          </ul>
        </Stack>
      )}
      <div>
        <Link standalone href={addressOf({ page: "home" })}>
          Every component
        </Link>
      </div>
    </Stack>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }): ReactElement {
  return (
    <Stack gap={4} render={<section />}>
      <Heading level={2}>{title}</Heading>
      {children}
    </Stack>
  );
}

function Guidance({ title, lines }: { title: string; lines: string[] }): ReactElement {
  return (
    <Part title={title}>
      <ul className="catalogue-lines">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </Part>
  );
}

interface RowsProps {
  title: string;
  columns: string[];
  rows: ReactNode[][];
}

/** A table of a record's list, or a word that it has none. */
function Rows({ title, columns, rows }: RowsProps): ReactElement {
  if (rows.length === 0) return <Text tone="muted">None.</Text>;
  return (
    <Table aria-label={title} density="compact">
      <caption className="catalogue-hidden">{title}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([first, ...rest], at) => (
          <tr key={at}>
            <th scope="row">{first}</th>
            {rest.map((cell, column) => (
              <td key={column}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
