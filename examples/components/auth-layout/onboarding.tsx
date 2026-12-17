import {
  AppName,
  AuthLayout,
  Button,
  Checkbox,
  CheckboxGroup,
  Choice,
  Form,
  Heading,
  Stack,
  TopBar,
} from "@ezolu/inkframe-react";

export default function Onboarding() {
  return (
    <AuthLayout
      topBar={
        <TopBar>
          <AppName>Tansy Lane</AppName>
          <Button variant="quiet">Skip</Button>
        </TopBar>
      }
    >
      <Stack gap={6} render={<Form />}>
        <Heading level={1}>Welcome to the garden</Heading>
        <CheckboxGroup
          label="What should we remind you of?"
          help="You can change this later"
          name="remind"
          defaultValue={["watering"]}
        >
          <Choice label="Watering">
            <Checkbox value="watering" />
          </Choice>
          <Choice label="Sowing">
            <Checkbox value="sowing" />
          </Choice>
        </CheckboxGroup>
        <Button type="submit" size="comfortable">
          Go to the garden
        </Button>
      </Stack>
    </AuthLayout>
  );
}
