import React from "react";
import { Tag } from "lucide-react";
import ListingPage from "./ListingPage";
import { t } from "../i18n";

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
      title={t("شقق وعقارات للبيع")}
      subtitle={t("أفضل الوحدات والعقارات المتاحة للبيع حالياً في دمياط")}
      list={list}
      icon={Tag}
      favorites={favorites}
      onToggleFav={onToggleFav}
      onOpen={onOpen}
    />
  );
}