import { Avatar, Badge, IconButton, List, ListItem } from "@ezolu/inkframe-react";
import { PencilIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <List style={{ maxWidth: 560 }}>
      <ListItem
        start={<Avatar name="Amina Yusuf" decorative />}
        title="Amina Yusuf"
        description="Joined 3 March 2026"
        end={
          <>
            <Badge status="success">Paid</Badge>
            <IconButton aria-label="Edit Amina Yusuf">
              <PencilIcon />
            </IconButton>
          </>
        }
      />
      <ListItem
        start={<Avatar name="Tomás Reyes" decorative />}
        title="Tomás Reyes"
        description="Joined 14 January 2025"
        end={
          <>
            <Badge status="error">Overdue</Badge>
            <IconButton aria-label="Edit Tomás Reyes">
              <PencilIcon />
            </IconButton>
          </>
        }
      />
      <ListItem
        start={<Avatar name="Lena Park" decorative />}
        title="Lena Park"
        description="Joined 9 November 2024"
        end={
          <>
            <Badge status="warning">Due soon</Badge>
            <IconButton aria-label="Edit Lena Park">
              <PencilIcon />
            </IconButton>
          </>
        }
      />
    </List>
  );
}
