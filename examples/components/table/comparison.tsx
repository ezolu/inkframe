import { Badge, Button, Table, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Table aria-label="Member payments">
      <caption>Member payments</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col" aria-current="true">
            Amina Yusuf
            <div>
              <Badge>Current</Badge>
            </div>
          </th>
          <th scope="col">Tomás Reyes</th>
          <th scope="col">Lena Park</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Paid this year</th>
          <td data-numeric="" data-marked="">
            £120.00
          </td>
          <td data-numeric="">£45.50</td>
          <td data-numeric="">£1,080.00</td>
        </tr>
        <tr>
          <th scope="row">Status</th>
          <td data-marked="">
            <Badge status="success">Paid</Badge>
          </td>
          <td>
            <Badge status="error">Overdue</Badge>
          </td>
          <td>
            <Badge status="warning">Due soon</Badge>
          </td>
        </tr>
        <tr>
          <th scope="row">Details</th>
          <td data-marked="">Current</td>
          <td>
            <Button variant="quiet">
              <span>
                View info
                <Text render={<span />} visuallyHidden>
                  {" "}
                  for Tomás Reyes
                </Text>
              </span>
            </Button>
          </td>
          <td>
            <Button variant="quiet">
              <span>
                View info
                <Text render={<span />} visuallyHidden>
                  {" "}
                  for Lena Park
                </Text>
              </span>
            </Button>
          </td>
        </tr>
      </tbody>
    </Table>
  );
}
