import { DatePicker, Field } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Delivery date" help="Type it, or choose it from the calendar">
      <DatePicker
        name="delivery"
        defaultValue="2031-04-14"
        min="2031-03-01"
        max="2031-06-30"
        unavailable={["2031-04-18", "2031-04-21"]}
        messages={{
          badInput: "Enter a whole date, with its day, month and year",
          rangeUnderflow: "Deliveries start in March",
          rangeOverflow: "Deliveries end in June",
          unavailable: "We do not deliver on that day",
        }}
      />
    </Field>
  );
}
