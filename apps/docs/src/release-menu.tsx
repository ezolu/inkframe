import { releaseUrl } from "./route.ts";
// Where a reader chooses the release that their app has installed. The same page
// of that release opens, with its own previews, examples and metadata.
import { Button, Menu, MenuItem } from "@ezolu/inkframe-react";
import type { ReactElement } from "react";
import { stableReleases } from "../../../scripts/catalogue-releases.ts";
import { release, releases } from "./catalogue.ts";
import { releaseAddress } from "./load-catalogue.ts";

export function ReleaseMenu(): ReactElement | null {
  const stable = stableReleases(releases);
  // Only stable releases are offered, and the one shown now, whatever it is.
  const offered = stable.includes(release) ? stable : [release, ...stable];
  if (offered.length < 2) return null;
  return (
    <Menu trigger={<Button variant="quiet">Release {release}</Button>}>
      {offered.map((version) => (
        <MenuItem
          key={version}
          aria-current={version === release ? "page" : undefined}
          onClick={() => location.assign(releaseAddress(version, releaseUrl()))}
        >
          {version === stable[0] ? `${version} (latest)` : version}
        </MenuItem>
      ))}
    </Menu>
  );
}
