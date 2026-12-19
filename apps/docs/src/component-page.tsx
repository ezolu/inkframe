import { catalogueTitle } from "./publication.ts";
// One component's page, made from its record alone: a new component has one as
// soon as it has a record.
import { Code, Heading, Link, Stack, Table, Text } from "@ezolu/inkframe-react";
import { type ReactElement, type ReactNode, useEffect, useId, useState } from "react";
import { type GeneratedRecord, recordOf, release, releases } from "./catalogue.ts";
import { ExamplePart, Preview } from "./example-part.tsx";
import { releaseAddress, releasesWith } from "./load-catalogue.ts";
import { type Conditions, versionNames } from "./preview-address.ts";
import { PreviewSettings, surroundingsOf, useConditions } from "./preview-settings.tsx";
import { addressOf } from "./route.ts";
import { statesByKind, type StateKind } from "./state-kinds.ts";

export function ComponentPage({ name }: { name: string }): ReactElement {
  const record = recordOf(name);
  const [conditions, setConditions] = useConditions();
  useEffect(() => {
    document.title = `${record ? name : "No such component"}: ${catalogueTitle(location.origin)}`;
  }, [name, record]);
  if (!record) return <Missing name={name} />;
  return (
    <Stack gap={8}>
      <Stack gap={2}>
        <Heading level={1}>{record.name}</Heading>
        <Text size="large">{record.use}</Text>
        {record.deprecations?.map(({ api, replacement, since }) => (
          <Text key={api}>
            Deprecated since {since}: {api}. Use {replacement}.
          </Text>
        ))}
      </Stack>
      <PreviewSettings conditions={conditions} onChange={setConditions} />
      <Part title="Examples">
        <Text tone="muted">
          Edit an example to change its properties: the preview follows. The copy buttons copy the
          example as the checks run it.
        </Text>
        {record.examples.map((example) => (
          <ExamplePart
            key={example.id}
            name={record.name}
            example={example}
            conditions={conditions}
            onChange={setConditions}
          />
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
      <States record={record} conditions={conditions} />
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

const kindNames: Record<StateKind, string> = {
  default: "Default",
  hover: "Hover",
  active: "Active",
  focus: "Focus",
  disabled: "Disabled",
  loading: "Loading",
  selected: "Selected",
  empty: "Empty",
  error: "Error",
  success: "Success",
};

/** Each kind of state that the component has, and each of its states in a preview. */
function States({
  record,
  conditions,
}: {
  record: GeneratedRecord;
  conditions: Conditions;
}): ReactElement {
  const version = versionNames[conditions.version];
  return (
    <Part title="States">
      <Text tone="muted">
        Each as the checks bring it about, by the steps of the record, in the {version} and under
        the preview settings.
      </Text>
      {statesByKind(record.states).map(({ kind, states }) => (
        <Stack gap={4} key={kind ?? "other"}>
          <Heading level={3} size="part">
            {kind ? kindNames[kind] : "Other states"}
          </Heading>
          {states.map((state) => {
            const example = record.examples.find(({ id }) => id === (state.example ?? "example"));
            return (
              <StatePart key={state.name} name={state.name} means={state.means}>
                <Preview
                  shown={{
                    name: record.name,
                    example: example?.id ?? "example",
                    version: conditions.version,
                    state: state.name,
                    ...surroundingsOf(conditions),
                  }}
                  title={`Preview of ${state.name}, in ${version}`}
                  width={conditions.width ?? (state.size === "phone" ? 390 : undefined)}
                  fillsScreen={example?.fillsScreen}
                  lazy
                />
              </StatePart>
            );
          })}
        </Stack>
      ))}
    </Part>
  );
}

function StatePart({
  name,
  means,
  children,
}: {
  name: string;
  means: string;
  children: ReactNode;
}): ReactElement {
  const heading = useId();
  return (
    <Stack gap={2} render={<section aria-labelledby={heading} />}>
      <Heading level={4} size="part" id={heading}>
        {name}
      </Heading>
      <Text tone="muted">{means}</Text>
      {children}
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
  const heading = useId();
  return (
    <Stack gap={4} render={<section aria-labelledby={heading} />}>
      <Heading level={2} id={heading}>
        {title}
      </Heading>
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
