/** A downloaded copy is a preview, even when its release has shipped. */
export function privatePreview(origin: string) {
  return origin !== "https://inkframe.ezolu.com";
}
export function catalogueTitle(origin: string) {
  return !privatePreview(origin) ? "InkFrame catalogue" : "InkFrame catalogue (private preview)";
}
