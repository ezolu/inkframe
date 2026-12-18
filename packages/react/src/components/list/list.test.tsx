import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { List, ListItem } from "./index.tsx";

test("a list item puts what it is about between what comes before and after it", () => {
  const html = renderToStaticMarkup(
    <List>
      <ListItem start={<i />} title="Amina Yusuf" description="Joined in March" end={<b />} />
    </List>,
  );
  expect(html).toBe(
    '<ul role="list" class="ink-list"><li class="ink-list-item"><i></i><div class="ink-list-item-body"><p class="ink-list-item-title">Amina Yusuf</p><p class="ink-list-item-description">Joined in March</p></div><div class="ink-list-item-end"><b></b></div></li></ul>',
  );
});
