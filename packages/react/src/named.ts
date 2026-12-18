/** What a screen reader calls it. One of the two has to be there. */
export type Named =
  | { "aria-label": string; "aria-labelledby"?: undefined }
  | { "aria-label"?: undefined; "aria-labelledby": string };
