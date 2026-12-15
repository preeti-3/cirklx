export function searchWords(query: string) {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0, 12);
}
export function matchesReel(query: string, ...fields: (string | undefined)[]) {
  const text = fields.filter(Boolean).join(" ").toLowerCase();
  return searchWords(query).every((word) => text.includes(word));
}
export function contentSearch(query: string) {
  return searchWords(query).map((word) => ({
    $or: ["title", "description", "category", "handle", "keywords"].map(
      (field) => ({
        [field]: {
          $regex: word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          $options: "i",
        },
      }),
    ),
  }));
}
