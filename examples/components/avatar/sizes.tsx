import { Avatar } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <Avatar name="Lena Park" size="compact" />
      <Avatar name="Lena Park" />
      <Avatar name="Lena Park" size="comfortable" />
    </div>
  );
}
