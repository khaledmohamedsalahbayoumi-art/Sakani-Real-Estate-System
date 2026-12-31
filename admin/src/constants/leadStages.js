import { t } from "../i18n";

/** Stages of a customer's request. Keep in step with backend/app/Support/LeadStage.php. */
export const LEAD_STAGES = [
  { value: "pending", label: t("طلب جديد"), className: "bg-yellow-100 text-yellow-800" },
  { value: "contacted", label: t("تم التواصل"), className: "bg-blue-100 text-blue-800" },
  { value: "viewing", label: t("معاينة"), className: "bg-purple-100 text-purple-800" },
  { value: "negotiation", label: t("تفاوض"), className: "bg-orange-100 text-orange-800" },
  { value: "closed", label: t("تم الاتفاق"), className: "bg-green-100 text-green-800" },
  { value: "cancelled", label: t("ملغي"), className: "bg-red-100 text-red-800" },
];

const FINISHED = ["closed", "cancelled"];

export const stageOf = (value) => LEAD_STAGES.find((stage) => stage.value === value) || LEAD_STAGES[0];

export const isFinished = (lead) => FINISHED.includes(lead.status);
