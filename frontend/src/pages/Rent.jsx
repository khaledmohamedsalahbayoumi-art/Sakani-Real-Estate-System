import { KeyRound } from "lucide-react";
import PropertySearchPage from "./PropertySearchPage";
import { t } from "../i18n";

function Rent({ favorites, onToggleFav, onOpen }) {
  return (
    <PropertySearchPage
      category="rent"
      title={t("شقق للإيجار")}
      subtitle={t("شقق للإيجار في دمياط ودمياط الجديدة ورأس البر بأسعار تناسبك")}
      icon={KeyRound}
      favorites={favorites}
      onToggleFav={onToggleFav}
      onOpen={onOpen}
    />
  );
}

export default Rent;
