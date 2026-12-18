# A component's record is what checks it

Every component is described once, in `examples/components/<name>/record.ts`: its properties, events, states, keyboard behaviour, guidance, examples, and their texts in English, Arabic and Urdu. One set of checks reads the records and opens every example from them, in HTML and in React. A contributor who adds a component writes its record, and edits no test. The catalogue reads the same records.

- **A record is TypeScript**, so the type check finds what it leaves out, and an editor says what each field is for. `make generate` turns them all into one `records.json`, and adds what the folders say already: the source of each example and the custom properties its styles read. Other tools read that file.
- **What a record says is tried out.** A key it names is pressed, and what it says happens must happen. A state it names is brought about, and then measured. So the documentation cannot be wrong without a failed check.
- **Checks see what a person sees**: roles, names and colours on the screen. None knows a class or the markup, so a component can be rebuilt without touching them.
- **An example is written in English alone**, as its readers copy it. The checks put the record's translations in its place as the page is drawn, the same way for both versions.
- **Each check has an example made to fail it** (`tests/broken.spec.ts`), so that a check that stops checking is noticed.
- **A screenshot is one picture for both versions.** An overview holds an example in three languages, with usual and with long text, so that a size and an appearance take one picture and not six. Stored pictures are of Chromium. In every browser the HTML and the React version are compared with each other on the screen.
- **A screenshot is marked `awaiting design approval` until a maintainer changes that**, beside the picture's hash. A picture that changes awaits approval again.

## Considered options

- **A test written by hand for each component**: free to check anything, but each would choose again what to check, and the missing ones would not show. `tests/components/<name>.spec.ts` remains for what a record cannot say.
- **Records in JSON**: any tool reads them without a step between, but a wrong one is found only when something reads it.
- **Stored pictures of all three browsers**: three times as many to look at and approve, mostly to see that fonts are drawn differently.

## Consequences

A new field in the record is a change to every component. A change to a component's looks shows as changed pictures in its pull request.
