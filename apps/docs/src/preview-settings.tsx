// The conditions around every preview of a page: how wide its window is, the
// language, the reading direction, Light or Dark, the length of the texts, and
// HTML or React. They change the previews and nothing else of the catalogue,
// and are kept in the page's address, so that a link shows the same.
import { Heading, SegmentedControl, Stack, Text } from "@ezolu/inkframe-react";
import { type ReactElement, useId, useState } from "react";
import {
  appearanceNames,
  appearances,
  type Conditions,
  conditionsOf,
  type Surroundings,
  versionNames,
  versions,
  widths,
  withConditions,
} from "./preview-address.ts";

/** The page's settings, read from its address, and written back to it as they change. */
export function useConditions(): [Conditions, (conditions: Conditions) => void] {
  const [conditions, setConditions] = useState(() => conditionsOf(location.search));
  function change(next: Conditions): void {
    history.replaceState(
      history.state,
      "",
      `${location.pathname}${withConditions(location.search, next)}`,
    );
    setConditions(next);
  }
  return [conditions, change];
}

/** What a frame is told of the page's settings. */
export function surroundingsOf({ language, dir, appearance, long }: Conditions): Surroundings {
  return { language, ...(dir && { dir }), ...(appearance && { appearance }), long };
}

interface Setting {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  change: (value: string) => Partial<Conditions>;
}

export function PreviewSettings({
  conditions,
  onChange,
}: {
  conditions: Conditions;
  onChange: (conditions: Conditions) => void;
}): ReactElement {
  const heading = useId();
  const settings: Setting[] = [
    {
      label: "Screen",
      value: String(conditions.width ?? ""),
      options: [
        { value: "", label: "Page" },
        ...widths.map((width) => ({ value: String(width), label: `${width}px` })),
      ],
      change: (value) => ({ width: value ? (Number(value) as Conditions["width"]) : undefined }),
    },
    {
      label: "Language",
      value: conditions.language,
      options: [
        { value: "en", label: "English" },
        { value: "ar", label: "العربية" },
        { value: "ur", label: "اردو" },
      ],
      change: (value) => ({ language: value as Conditions["language"] }),
    },
    {
      label: "Direction",
      value: conditions.dir ?? "",
      options: [
        { value: "", label: "By language" },
        { value: "ltr", label: "Left to right" },
        { value: "rtl", label: "Right to left" },
      ],
      change: (value) => ({ dir: (value || undefined) as Conditions["dir"] }),
    },
    {
      label: "Appearance",
      value: conditions.appearance ?? "",
      options: [
        { value: "", label: "As the catalogue" },
        ...appearances.map((value) => ({ value, label: appearanceNames[value] })),
      ],
      change: (value) => ({ appearance: (value || undefined) as Conditions["appearance"] }),
    },
    {
      label: "Text",
      value: conditions.long ? "long" : "",
      options: [
        { value: "", label: "Usual" },
        { value: "long", label: "Long" },
      ],
      change: (value) => ({ long: value === "long" }),
    },
    {
      label: "Made with",
      value: conditions.version,
      options: versions.map((value) => ({ value, label: versionNames[value] })),
      change: (value) => ({ version: value as Conditions["version"] }),
    },
  ];
  return (
    <div role="group" aria-labelledby={heading} className="catalogue-settings">
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2} size="part" id={heading}>
            Preview settings
          </Heading>
          <Text tone="muted">
            For every preview of this page: 320px is a small phone, 390px a phone, 768px a tablet
            and 1280px a desk.
          </Text>
        </Stack>
        <div className="catalogue-setting-list">
          {settings.map((setting) => (
            <SettingControl
              key={setting.label}
              setting={setting}
              onChange={(value) => onChange(withOut({ ...conditions, ...setting.change(value) }))}
            />
          ))}
        </div>
      </Stack>
    </div>
  );
}

/** Leaves out what is not set, as the address does. */
function withOut(conditions: Conditions): Conditions {
  return Object.fromEntries(
    Object.entries(conditions).filter(([, value]) => value !== undefined),
  ) as Conditions;
}

function SettingControl({
  setting: { label, value, options },
  onChange,
}: {
  setting: Setting;
  onChange: (value: string) => void;
}): ReactElement {
  const name = useId();
  return (
    <Stack gap={1}>
      <Text size="small" id={`${name}-label`}>
        {label}
      </Text>
      <SegmentedControl
        aria-labelledby={`${name}-label`}
        name={name}
        options={options}
        value={value}
        onValueChange={onChange}
      />
    </Stack>
  );
}
