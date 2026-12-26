# One protected tag authorises a delivery

A sole maintainer should be able to ship an already checked change without approving each destination again. A protected tag selects the tested main commit. Environments isolate credentials and restrict eligible tags. The release checks the pull request tree, latest completed nightly, package identity, candidate digest and delivered files. Exhaustive browser coverage runs nightly. Repeating it before and after the tag more than doubled the wait while leaving publication settings untested.

The alternative of publishing every merge would make routine maintenance a public release. Instead, a separate presentation tag updates the current catalogue without publishing packages or overwriting archived pages. This narrows [ADR 0013](0013-every-part-of-a-release-carries-its-catalogue.md) only for the unversioned presentation. The metadata stays byte-identical to the newest release.
