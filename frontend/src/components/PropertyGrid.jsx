import React from "react";
import PropertyCard from "./PropertyCard";
import { t } from "../i18n";

function PropertyGrid({ list, emptyText, favorites = new Set(), onToggleFav, onOpen }) {
  if (!list.length) {
    return (
      <div className="animate-fadePop py-24 text-center font-semibold" style={{ color: "var(--text-muted)" }}>
        {emptyText || t("لا توجد نتائج متاحة حاليًا")}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {list.map((p, i) => (
        <PropertyCard key={p.id} p={p} index={i} isFav={favorites.has(p.id)} onToggleFav={onToggleFav} onOpen={onOpen} />
      ))}
    </div>
  );
}

export default PropertyGrid;