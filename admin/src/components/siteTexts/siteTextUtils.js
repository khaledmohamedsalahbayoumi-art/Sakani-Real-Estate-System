const EMPTY = Object.freeze({ ar: "", en: "" });

/** Normalised { ar, en } for a key from a server map. */
export const valueOf = (map, key) => {
  const v = map[key];
  return v ? { ar: v.ar || "", en: v.en || "" } : EMPTY;
};

export const sameValue = (a, b) => a.ar.trim() === b.ar.trim() && a.en.trim() === b.en.trim();

export const isCustomised = (v) => Boolean(v.ar.trim() || v.en.trim());

/** Lower-cased haystack used by the search box. */
export const searchText = (item, value) =>
  [item.key, item.en, value.ar, value.en].join(" ").toLowerCase();
