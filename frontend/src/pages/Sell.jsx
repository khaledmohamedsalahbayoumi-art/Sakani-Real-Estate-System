import React from "react";
import { Tag } from "lucide-react";
import ListingPage from "./ListingPage";

export default function Sell({
  properties = [],
  favorites,
  onToggleFav,
  onOpen,
}) {
  const list = properties.filter((p) => {
    const slug = p.category?.slug || p.category;
    const name = p.category?.name;
    return slug === "sell" || slug === "buy" || name === "بيع" || name === "شراء";
  });


  return (
    <ListingPage
      title="شقق وعقارات للبيع"
      subtitle="أفضل الوحدات والعقارات المتاحة للبيع حالياً في دمياط"
      list={list}
      icon={Tag}
      favorites={favorites}
      onToggleFav={onToggleFav}
      onOpen={onOpen}
    />
  );
}