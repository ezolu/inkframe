import { Avatar, Badge, IconButton, List, ListItem } from "@ezolu/inkframe-react";
import { PencilIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <List density="compact" style={{ maxWidth: 560 }}>
      <ListItem
        start={<Avatar name="Amina Yusuf" size="compact" decorative />}
        title="Amina Yusuf"
        description="Joined 3 March 2026"
        end={
          <>
            <Badge status="success">Paid</Badge>
            <IconButton size="compact" aria-label="Edit Amina Yusuf">
              <PencilIcon />
            </IconButton>
          </>
        }
      />
      <ListItem
        start={<Avatar name="Tomás Reyes" size="compact" decorative />}
        title="Tomás Reyes"
        description="Joined 14 January 2025"
        end={
          <>
            <Badge status="error">Overdue</Badge>
            <IconButton size="compact" aria-label="Edit Tomás Reyes">
              <PencilIcon />
            </IconButton>
          </>
        }
      />
      <ListItem
        start={<Avatar name="Lena Park" size="compact" decorative />}
        title="Lena Park"
        description="Joined 9 November 2024"
        end={
          <>
            <Badge status="warning">Due soon</Badge>
            <IconButton size="compact" aria-label="Edit Lena Park">
              <PencilIcon />
            </IconButton>
          </>
        }
      />
    </List>
  );
}
