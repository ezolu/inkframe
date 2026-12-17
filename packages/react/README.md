# @ezolu/inkframe-react

InkFrame for React: typed components over the styles of `@ezolu/inkframe`. It holds one button so far. Install both packages, at the same version.

```css
@import "tailwindcss";
@import "@ezolu/inkframe/inkframe.css";
@import "@ezolu/inkframe/tailwind.css";
```

```tsx
import { Button } from "@ezolu/inkframe-react";

<Button onClick={save}>Save changes</Button>;
```

An app without Tailwind CSS leaves out the first and the last import.
