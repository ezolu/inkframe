import { Avatar } from "@ezolu/inkframe-react";

const picture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 44'%3E%3Crect width='44' height='44' fill='%23b7794a'/%3E%3Ccircle cx='22' cy='17' r='8' fill='%23fff2e3'/%3E%3Ccircle cx='22' cy='42' r='15' fill='%23fff2e3'/%3E%3C/svg%3E";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <Avatar name="Amina Yusuf" src={picture} />
      {/* A picture that does not load leaves the initials. */}
      <Avatar name="Tomás Reyes" src="data:," />
      <Avatar name="Lena Park" />
    </div>
  );
}
