// HTML has no attribute for a checkbox that is partly selected, so a page that a
// server made says it with data-indeterminate, and this script tells the browser.
// Without it the checkbox is selected or not, as its "checked" says. A checkbox
// that is added later has its "indeterminate" property set by what added it.
for (const checkbox of document.querySelectorAll<HTMLInputElement>(
  ".ink-checkbox[data-indeterminate]",
)) {
  checkbox.indeterminate = true;
}
