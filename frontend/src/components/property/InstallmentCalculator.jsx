import { useState } from "react";
import { fmtPrice } from "../../utils/helpers";
import { calcInstallments } from "../../utils/installments";
import { t } from "../../i18n";

const DEFAULT_PLAN = { downPercent: 25, years: 5, yearlyInterest: 0 };

function Slider({ label, value, display, onChange, ...range }) {
  return (
    <label className="block">
      <span className="flex justify-between gap-3 mb-2 font-bold" style={{ color: "var(--dark)" }}>
        {label}
        <output>{display}</output>
      </span>
      <input
        type="range"
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-teal-700 h-6 cursor-pointer"
        {...range}
      />
    </label>
  );
}

/** Rough monthly payment for a property on sale. */
function InstallmentCalculator({ price }) {
  const [plan, setPlan] = useState(DEFAULT_PLAN);
  const { down, monthly, total } = calcInstallments({ price: Number(price), ...plan });
  const set = (field) => (value) => setPlan((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="grid md:grid-cols-2 gap-8 rounded-2xl border bg-white p-6" style={{ borderColor: "var(--line)" }}>
      <div className="space-y-6">
        <Slider label={t("المقدم")} value={plan.downPercent} display={`${plan.downPercent}%`} min={0} max={90} step={5} onChange={set("downPercent")} />
        <Slider label={t("مدة التقسيط")} value={plan.years} display={t("{n} سنة", { n: plan.years })} min={1} max={20} step={1} onChange={set("years")} />
        <Slider label={t("الفايدة السنوية")} value={plan.yearlyInterest} display={`${plan.yearlyInterest}%`} min={0} max={40} step={1} onChange={set("yearlyInterest")} />
      </div>
      <div className="flex flex-col justify-center gap-4">
        <div>
          <p className="text-sm text-zinc-500 font-semibold">{t("القسط الشهري")}</p>
          <p className="text-3xl font-extrabold" style={{ color: "var(--gold-ink)" }}>{fmtPrice(Math.round(monthly))}</p>
        </div>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-zinc-500">{t("قيمة المقدم")}</dt>
            <dd className="font-bold">{fmtPrice(Math.round(down))}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">{t("إجمالي المدفوع")}</dt>
            <dd className="font-bold">{fmtPrice(Math.round(total))}</dd>
          </div>
        </dl>
        <p className="text-xs text-zinc-500">{t("الحسبة دي تقريبية للتوضيح بس، ونظام السداد الفعلي بيتحدد مع المالك.")}</p>
      </div>
    </div>
  );
}

export default InstallmentCalculator;
