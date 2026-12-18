/** "Mona's 3D Prints" -> "monas-3d-prints": for anchor ids and links. */
export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
