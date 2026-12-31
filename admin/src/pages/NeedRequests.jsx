import { HelpCircle } from "lucide-react";
import { COFFEE } from "../constants/constants";
import NeedRequestsPanel from "../components/reservations/needs/NeedRequestsPanel";
import { t } from "../i18n";

function NeedRequests() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: COFFEE.gold }}
          >
            <HelpCircle className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: COFFEE.dark }}>
            {t("طلبات البحث (محتاج إيه؟)")}
          </h1>
        </div>
        <p className="text-zinc-500 mt-2">
          {t("متابعة طلبات العقارات والبحث المرسلة من قبل عملاء الموقع")}
        </p>
      </div>

      <NeedRequestsPanel />
    </div>
  );
}

export default NeedRequests;
