import { useRef, useState } from "react";
import { LEAD_STAGES } from "../../constants/leadStages";
import { isAdmin, useCurrentUser } from "../../hooks/useCurrentUser";
import { errorToast, successToast } from "../../utils/toast";
import { t } from "../../i18n";
import LeadNotes from "./LeadNotes";

const fieldClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 disabled:bg-zinc-100";
const labelClass = "block text-sm font-bold mb-2 text-zinc-600";

/** Admins choose anyone; a supervisor takes a free request or gives up their own. */
function AssigneeField({ lead, assignees, saving, onSave }) {
  const user = useCurrentUser();

  if (isAdmin(user)) {
    return (
      <label>
        <span className={labelClass}>{t("المسؤول")}</span>
        <select
          value={lead.assigned_to ?? ""}
          disabled={saving}
          onChange={(e) => onSave({ assigned_to: e.target.value ? Number(e.target.value) : null })}
          className={fieldClass}
        >
          <option value="">{t("من غير مسؤول")}</option>
          {assignees.map(({ id, username, position }) => (
            <option key={id} value={id}>{position ? `${username} (${position})` : username}</option>
          ))}
        </select>
      </label>
    );
  }

  const isMine = lead.assigned_to === user?.id;
  return (
    <div>
      <span className={labelClass}>{t("المسؤول")}</span>
      {lead.assigned_to && !isMine ? (
        <p className="py-3 font-bold text-zinc-800">{lead.assignee?.username}</p>
      ) : (
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave({ assigned_to: isMine ? null : user.id })}
          className="w-full px-4 py-3 rounded-xl font-bold border border-teal-700 text-teal-800 bg-white hover:bg-teal-50"
        >
          {isMine ? t("الطلب معايا، سيبه") : t("آخد الطلب ده")}
        </button>
      )}
    </div>
  );
}

/**
 * Stage, responsible person, next call and notes of one request. Every change
 * is saved at once.
 * @param {{ lead: object, service: object, assignees: object[], onChange: (lead: object) => void, showViewing?: boolean }} props
 */
function LeadFollowUp({ lead, service, assignees, onChange, showViewing = false }) {
  const [saving, setSaving] = useState(false);

  const save = async (changes) => {
    setSaving(true);
    try {
      const { status, assigned_to, assignee, follow_up_at, viewing_at, updated_at } = await service.update(lead.id, changes);
      onChange({ ...lead, status, assigned_to, assignee, follow_up_at, viewing_at, updated_at });
      successToast(t("تم الحفظ"));
    } catch (error) {
      console.error(error);
      errorToast(error.response?.data?.message || t("تعذر حفظ التعديل"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-teal-700/30 bg-teal-50/40 p-6">
      <h3 className="text-xl font-bold mb-5 text-zinc-800">{t("متابعة الطلب")}</h3>

      <div className={`grid gap-5 mb-6 sm:grid-cols-2 ${showViewing ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        <label>
          <span className={labelClass}>{t("حالة الطلب")}</span>
          <select
            value={lead.status || "pending"}
            disabled={saving}
            onChange={(e) => save({ status: e.target.value })}
            className={fieldClass}
          >
            {LEAD_STAGES.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        <AssigneeField lead={lead} assignees={assignees} saving={saving} onSave={save} />

        <DateField
          key={`follow-${lead.follow_up_at}`}
          type="date"
          label={t("ميعاد المتابعة الجاية")}
          value={lead.follow_up_at}
          onSave={(value) => save({ follow_up_at: value })}
        />

        {showViewing && (
          <DateField
            key={`viewing-${lead.viewing_at}`}
            type="datetime-local"
            label={t("ميعاد المعاينة")}
            value={lead.viewing_at}
            onSave={(value) => save({ viewing_at: value })}
          />
        )}
      </div>

      <LeadNotes leadId={lead.id} service={service} />
    </section>
  );
}

/**
 * Saves when the field is left: browsers report half-typed dates while typing.
 * The button (or Enter) only leaves the field, so a change is saved once.
 */
function DateField({ type, label, value, onSave }) {
  const [draft, setDraft] = useState(value || "");
  const input = useRef(null);
  const isChanged = draft !== (value || "");

  return (
    <div>
      <label>
        <span className={labelClass}>{label}</span>
        <input
          ref={input}
          type={type}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          onBlur={() => isChanged && onSave(draft || null)}
          className={fieldClass}
        />
      </label>
      {isChanged && (
        <button
          type="button"
          onClick={() => input.current?.blur()}
          className="mt-2 w-full px-4 py-2 rounded-xl font-bold bg-teal-700 text-white hover:bg-teal-800"
        >
          {t("حفظ")}
        </button>
      )}
    </div>
  );
}

export default LeadFollowUp;
