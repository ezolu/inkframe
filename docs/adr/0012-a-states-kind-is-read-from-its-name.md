# A state's kind is read from its name

A reader of the catalogue looks for the same kinds of state in every component: default, hover, active, focus, disabled, loading, selected, empty, error and success. A record names its states in the words of its own component, such as `rest`, `quiet-hover`, `invalid-focus` or `no-results`, and those names also name its screenshots. So each state has a kind, which the catalogue reads from its name, and a record gives one only when the name does not say it.

- **The kinds are a fixed list**, `stateKinds` in `examples/component-record.ts`, in the order the catalogue shows them. A page shows the kinds that its component has, and leaves out the rest.
- **A name says its kind**, or its last word does: `quiet-hover` is hover, and `invalid-focus` is focus. A few words of the records stand for a kind: `rest` is default, `invalid` is error, and `no-results` is empty. They are listed once, beside the record types in `examples/component-record.ts`, and the catalogue's metadata holds the kind worked out from them.
- **`kind` in a state overrides its name**, as `copied` says success and `sent-too-early` says error. A state that is of no kind, such as `open` or `wide`, is shown after the others.
- **Names stay as they are**, and so do the screenshots they name, and their approvals.

## Considered options

- **Renaming every state to a kind**: one vocabulary, but `rest` alone is in fifty records, every renamed screenshot would await design approval again, and a component that has two hovers, such as a quiet and a destructive button, would still need two names.
- **A kind in every state**: nothing to read from a name, but a change to every record, made at once, for words that already say it.
- **A list of names in the catalogue alone**: no change to the records, but a new name would fall silently out of its kind, and other tools that read the records could not know it.

## Consequences

A new state whose name says none of the kinds, and which is one of them, needs its `kind`. Another tool that groups states, such as one that reads `records.json`, reads them the same way: the given `kind`, else the name, else its last word, through the same few words.
