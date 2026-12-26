import { catalogueTitle } from "./publication.ts";
// The design tokens of one group, with the values that the build generated.
import { CopyButton, Code, Heading, Link, Stack, Table, Text } from "@ezolu/inkframe-react";
import { type ReactElement, useEffect } from "react";
import { tokenGroups } from "./catalogue.ts";
import { addressOf } from "./route.ts";

export function TokensPage({ group }: { group: string }): ReactElement {
  const tokens = tokenGroups.get(group);
  useEffect(() => {
    document.title = `The ${group} tokens: ${catalogueTitle(location.origin)}`;
  }, [group]);
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Heading level={1}>{tokens ? `The ${group} tokens` : "No such tokens"}</Heading>
        <Text tone="muted">
          Each token is a CSS custom property, with its value in Light and in Dark, as InkFrame
          generates them.
        </Text>
      </Stack>
      <nav aria-label="Token groups">
        <ul role="list" className="catalogue-groups">
          {[...tokenGroups.keys()].map((each) => (
            <li key={each}>
              <Link
                href={addressOf({ page: "tokens", group: each })}
                aria-current={each === group ? "page" : undefined}
              >
                {each}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {tokens && (
        <Table aria-label={`The ${group} tokens`} density="compact">
          <caption className="catalogue-hidden">The {group} tokens</caption>
          <thead>
            <tr>
              <th scope="col">Property</th>
              <th scope="col">Light</th>
              <th scope="col">Dark</th>
            </tr>
          </thead>
          <tbody>
            {tokens.map(({ name, property, light, dark }) => (
              <tr key={property} id={name}>
                <th scope="row">
                  <Code>{property}</Code>{" "}
                  <CopyButton value={`var(${property})`} aria-label={`Copy ${property}`} />
                </th>
                {[light, dark].map((value, at) => (
                  <td key={at}>
                    {group === "color" && (
                      <span className="catalogue-swatch" style={{ background: value }} />
                    )}
                    <Code>{value}</Code>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Stack>
  );
}
