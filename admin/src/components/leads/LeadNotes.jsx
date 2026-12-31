import { useEffect, useState } from "react";
import { errorToast } from "../../utils/toast";
import { formatDateTime } from "../../utils/dates";
import { t } from "../../i18n";

/** What staff wrote about the request, newest first. */
function LeadNotes({ leadId, service }) {
  const [notes, setNotes] = useState(null);
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    service
      .getNotes(leadId)
      .then((list) => active && setNotes(list))
      .catch((error) => {
        console.error(error);
        if (!active) return;
        setNotes([]);
        errorToast(t("تعذر تحميل الملاحظات"));
      });
    return () => {
      active = false;
    };
  }, [leadId, service]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim() || saving) return;
    setSaving(true);
    try {
      const note = await service.addNote(leadId, body.trim());
      setNotes((prev) => [note, ...(prev || [])]);
      setBody("");
    } catch (error) {
      console.error(error);
      errorToast(t("تعذر حفظ الملاحظة"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <label className="block font-bold text-zinc-700 mb-2" htmlFor="lead-note">
          {t("ملاحظات الفريق")}
        </label>
        <textarea
          id="lead-note"
          rows={2}
          maxLength={2000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t("مثال: كلمته وهيرد بكرة")}
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
        />
        <button
          type="submit"
          disabled={!body.trim() || saving}
          className="mt-2 px-6 py-2.5 rounded-xl font-bold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-zinc-200 disabled:text-zinc-500"
        >
          {saving ? t("جاري الحفظ...") : t("إضافة ملاحظة")}
        </button>
      </form>

      <ul className="mt-4 space-y-3">
        {notes === null && <li className="text-zinc-500">{t("جاري التحميل...")}</li>}
        {notes?.length === 0 && <li className="text-zinc-500">{t("لسه مفيش ملاحظات")}</li>}
        {notes?.map((note) => (
          <li key={note.id} className="rounded-xl border border-zinc-200 bg-white p-4">
            <p className="whitespace-pre-wrap break-words text-zinc-800">{note.body}</p>
            <p className="mt-2 text-xs text-zinc-500">
              {note.author} · {formatDateTime(note.created_at)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LeadNotes;
