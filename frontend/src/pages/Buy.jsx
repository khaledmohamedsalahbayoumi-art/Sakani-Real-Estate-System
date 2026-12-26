import { ShoppingBag } from "lucide-react";
import PropertySearchPage from "./PropertySearchPage";
import { t } from "../i18n";

function Buy({ favorites, onToggleFav, onOpen }) {
  return (
    <PropertySearchPage
      category="buy"
      title={t("شقق للشراء")}
      subtitle={t("ابحث وفلتر بالسعر والمنطقة والمساحة لحد ما تلاقي اللي يناسبك")}
      icon={ShoppingBag}
      favorites={favorites}
      onToggleFav={onToggleFav}
      onOpen={onOpen}
    />
  );
}

export default Buy;
