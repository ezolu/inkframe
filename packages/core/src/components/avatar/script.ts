// A picture that does not load leaves the initials under it to be seen. The
// error may come before this script runs, so a picture that has already failed
// is marked too. React does the same by leaving the picture out.
function failed(picture: HTMLImageElement): void {
  picture.dataset.inkFailed = "";
}

for (const picture of document.querySelectorAll<HTMLImageElement>(".ink-avatar > img")) {
  if (picture.complete && picture.naturalWidth === 0) failed(picture);
  else picture.addEventListener("error", () => failed(picture), { once: true });
}

// A picture added later, or given another address, is followed as well.
document.addEventListener(
  "error",
  ({ target }) => {
    if (target instanceof HTMLImageElement && target.parentElement?.matches(".ink-avatar")) {
      failed(target);
    }
  },
  true,
);
document.addEventListener(
  "load",
  ({ target }) => {
    if (target instanceof HTMLImageElement && target.parentElement?.matches(".ink-avatar")) {
      delete target.dataset.inkFailed;
    }
  },
  true,
);
