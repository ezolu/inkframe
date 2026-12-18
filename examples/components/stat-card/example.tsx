import { Badge, Grid, StatCard } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Grid style={{ maxWidth: 560 }}>
      <StatCard
        label="Members"
        value="1,284"
        detail={
          <>
            <Badge status="success">Up 12%</Badge>Since 1 March 2026
          </>
        }
      />
      <StatCard
        label="Unpaid"
        value="£3,410.50"
        detail={
          <>
            <Badge status="warning">9 overdue</Badge>Since 1 March 2026
          </>
        }
      />
    </Grid>
  );
}
