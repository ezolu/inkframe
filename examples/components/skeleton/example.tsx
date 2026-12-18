import { Skeleton, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack gap={2} role="group" aria-busy="true" aria-label="Members">
      <Skeleton shape="circle" />
      <Skeleton shape="text" />
      <Skeleton shape="text" />
      <Skeleton shape="block" />
    </Stack>
  );
}
