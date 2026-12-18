import { Badge, Checkbox, IconButton, Table } from "@ezolu/inkframe-react";
import { PencilIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <Table aria-label="Members" density="compact">
      <caption>Members</caption>
      <thead>
        <tr>
          <td data-control />
          <th scope="col">Name</th>
          <th scope="col">Status</th>
          <th scope="col" data-numeric>
            Paid this year
          </th>
          <td data-control />
        </tr>
      </thead>
      <tbody>
        <tr>
          <td data-control>
            <Checkbox aria-label="Select Amina Yusuf" defaultChecked />
          </td>
          <th scope="row">Amina Yusuf</th>
          <td>
            <Badge status="success">Paid</Badge>
          </td>
          <td data-numeric>£120.00</td>
          <td data-control>
            <IconButton size="compact" aria-label="Edit Amina Yusuf">
              <PencilIcon />
            </IconButton>
          </td>
        </tr>
        <tr>
          <td data-control>
            <Checkbox aria-label="Select Tomás Reyes" />
          </td>
          <th scope="row">Tomás Reyes</th>
          <td>
            <Badge status="error">Overdue</Badge>
          </td>
          <td data-numeric>£45.50</td>
          <td data-control>
            <IconButton size="compact" aria-label="Edit Tomás Reyes">
              <PencilIcon />
            </IconButton>
          </td>
        </tr>
        <tr>
          <td data-control>
            <Checkbox aria-label="Select Lena Park" />
          </td>
          <th scope="row">Lena Park</th>
          <td>
            <Badge status="warning">Due soon</Badge>
          </td>
          <td data-numeric>£1,080.00</td>
          <td data-control>
            <IconButton size="compact" aria-label="Edit Lena Park">
              <PencilIcon />
            </IconButton>
          </td>
        </tr>
      </tbody>
    </Table>
  );
}
