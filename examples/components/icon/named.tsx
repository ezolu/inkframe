import { CircleCheckIcon } from "@ezolu/inkframe-react/icons";

const text = { font: "14px/20px var(--ink-font-body)" };

export default function Example() {
  return (
    <div style={text}>
      Delivery 1042 <CircleCheckIcon aria-label="Arrived" />
    </div>
  );
}
