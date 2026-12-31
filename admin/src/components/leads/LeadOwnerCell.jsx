import { BellRing } from "lucide-react";
import { isFinished } from "../../constants/leadStages";
import { formatDay } from "../../utils/dates";
import { isDue } from "../../utils/leads";
import { t } from "../../i18n";

/** Who follows the request and when the next call is; overdue calls stand out. */
function LeadOwnerCell({ lead }) {
  const due = isDue(lead);
  return (
    <div className="leading-tight">
      <span className={lead.assignee ? "font-bold text-zinc-800" : "text-zinc-500"}>
        {lead.assignee?.username || t("من غير مسؤول")}
      </span>
      {lead.follow_up_at && !isFinished(lead) && (
        <span className={`mt-1 flex items-center gap-1 text-xs font-bold ${due ? "text-red-700" : "text-zinc-500"}`}>
          {due && <BellRing size={13} />}
          {formatDay(lead.follow_up_at)}
        </span>
      )}
    </div>
  );
}

export default LeadOwnerCell;
