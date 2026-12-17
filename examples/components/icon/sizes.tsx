import { SearchIcon } from "@ezolu/inkframe-react/icons";

const text = { font: "14px/20px var(--ink-font-body)" };

export default function Example() {
  return (
    <>
      <div style={text}>
        Compact <SearchIcon size="compact" />
      </div>
      <div style={text}>
        Default <SearchIcon />
      </div>
      <div style={text}>
        Comfortable <SearchIcon size="comfortable" />
      </div>
    </>
  );
}
