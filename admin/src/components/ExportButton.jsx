import { FileSpreadsheet } from "lucide-react";
import { t } from "../i18n";

function ExportButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold border border-teal-700 text-teal-800 bg-white transition hover:bg-teal-50"
    >
      <FileSpreadsheet size={20} />
      {t("تصدير Excel")}
    </button>
  );
}

export default ExportButton;
