import { useEffect, useState } from "react";
import {
  Mail,
  Phone,
  
  MessageSquare,
  X,
  User,
  Trash2,
} from "lucide-react";
import { PERMISSIONS } from "../constants/permissions";
import { useCan } from "../hooks/useCurrentUser";
import { COFFEE } from "../constants/constants";
import {
  getContactMessages,
  updateContactMessage,
  deleteContactMessage,
} from "../services/contactMessageService";
import { locale, t } from "../i18n";

function ContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const canDelete = useCan()(PERMISSIONS.messagesDelete);
  const [messageToDelete, setMessageToDelete] = useState(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const data = await getContactMessages();
        setMessages(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  const handleMarkDone = async () => {
    try {
      await updateContactMessage(selectedMessage.id, {
        status: "replied",
      });

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === selectedMessage.id
            ? { ...msg, status: "replied" }
            : msg
        )
      );

      setSelectedMessage({
        ...selectedMessage,
        status: "replied",
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteContactMessage(messageToDelete.id);

      setMessages((prev) =>
        prev.filter((msg) => msg.id !== messageToDelete.id)
      );

      setMessageToDelete(null);
    } catch (error) {
      console.log(error);
    }
  };

  const openMessage = (item) => {
    setSelectedMessage(item);
    requestAnimationFrame(() => setShowModal(true));
  };

  const closeMessage = () => {
    setShowModal(false);
    setTimeout(() => setSelectedMessage(null), 200);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-3xl font-extrabold"
            style={{ color: COFFEE.dark }}
          >
            {t("رسائل التواصل")}
          </h1>

          <p className="text-zinc-500 mt-2">
            {t("جميع الرسائل المرسلة من العملاء.")}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="stack-table w-full">
          <thead
            style={{
              background: COFFEE.dark,
              color: "#fff",
            }}
          >
            <tr>
              <th className="py-4">{t("الاسم")}</th>
              <th>{t("البريد الإلكتروني")}</th>
              <th>{t("رقم الهاتف")}</th>
              <th>{t("الحالة")}</th>
              <th>{t("التاريخ")}</th>
              <th>{t("الإجراءات")}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center py-6">
                  {t("جاري التحميل...")}
                </td>
              </tr>
            ) : messages.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-6">
                  {t("لا توجد رسائل")}
                </td>
              </tr>
            ) : (
              messages.map((item) => (
                <tr key={item.id} className="text-center border-b">
                  <td data-label={t("الاسم")} className="py-5">{item.name}</td>
                  <td data-label={t("البريد الإلكتروني")}>{item.email || "-"}</td>
                  <td data-label={t("رقم الهاتف")}>{item.phone}</td>
                  <td data-label={t("الحالة")}>
                    <span
                      className="px-3 py-1 rounded-full text-sm"
                      style={{
                        background:
                          item.status === "new"
                            ? "#FEF3C7"
                            : item.status === "read"
                            ? "#DBEAFE"
                            : "#DCFCE7",
                        color:
                          item.status === "new"
                            ? "#92400E"
                            : item.status === "read"
                            ? "#1D4ED8"
                            : "#166534",
                      }}
                    >
                      {item.status === "new"
                        ? t("جديدة")
                        : item.status === "read"
                        ? t("تمت القراءة")
                        : t("تم الرد")}
                    </span>
                  </td>
                  <td data-label={t("التاريخ")}>
                    {new Date(item.created_at).toLocaleDateString(locale)}
                  </td>
                  <td data-label={t("الإجراءات")}>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openMessage(item)}
                        className="px-4 py-2 rounded-lg text-white transition hover:opacity-90"
                        style={{
                          background: COFFEE.gold,
                        }}
                      >
                        {t("عرض")}
                      </button>

                      {canDelete && <button
                        onClick={() => setMessageToDelete(item)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition"
                        title={t("حذف الرسالة")}
                      >
                        <Trash2 size={16} />
                      </button>}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal - تفاصيل الرسالة */}
      {selectedMessage && (
        <div
          onClick={closeMessage}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-200 ${
            showModal ? "opacity-100" : "opacity-0"
          }`}
          style={{ background: "rgba(23,25,28, 0.55)", backdropFilter: "blur(3px)" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden transition-all duration-200 ${
              showModal
                ? "opacity-100 scale-100 translate-y-0"
                : "opacity-0 scale-95 translate-y-4"
            }`}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-8 py-6"
              style={{ background: COFFEE.dark }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{ background: COFFEE.gold }}
                >
                  <MessageSquare size={20} color={COFFEE.onAccent} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {t("تفاصيل الرسالة")}
                  </h2>
                  <p className="text-zinc-300 text-sm">
                    {new Date(selectedMessage.created_at).toLocaleDateString(
                      locale
                    )}
                  </p>
                </div>
              </div>

              <button aria-label={t("إغلاق")}
                onClick={closeMessage}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 transition"
              >
                <X size={20} color="#fff" />
              </button>
            </div>

            {/* Body */}
            <div className="p-8 space-y-5">

              <div className="grid md:grid-cols-2 gap-4">

                <div className="flex items-center gap-3 bg-zinc-50 rounded-xl px-4 py-3">
                  <User size={18} color={COFFEE.gold} />
                  <div>
                    <p className="text-xs text-zinc-500">{t("الاسم")}</p>
                    <p className="font-semibold" style={{ color: COFFEE.dark }}>
                      {selectedMessage.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-zinc-50 rounded-xl px-4 py-3">
                  <Phone size={18} color={COFFEE.gold} />
                  <div>
                    <p className="text-xs text-zinc-500">{t("رقم الهاتف")}</p>
                    <p className="font-semibold" style={{ color: COFFEE.dark }}>
                      {selectedMessage.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-zinc-50 rounded-xl px-4 py-3 md:col-span-2">
                  <Mail size={18} color={COFFEE.gold} />
                  <div>
                    <p className="text-xs text-zinc-500">{t("البريد الإلكتروني")}</p>
                    <p className="font-semibold" style={{ color: COFFEE.dark }}>
                      {selectedMessage.email || "-"}
                    </p>
                  </div>
                </div>

              </div>

              <div>
                <p
                  className="font-bold mb-2 flex items-center gap-2"
                  style={{ color: COFFEE.dark }}
                >
                  <MessageSquare size={16} color={COFFEE.gold} />
                  {t("نص الرسالة")}
                </p>

                <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-5 min-h-[120px] leading-relaxed text-zinc-700">
                  {selectedMessage.message}
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 px-8 py-5 border-t border-zinc-100">

              {selectedMessage.status !== "replied" ? (
                <button
                  onClick={handleMarkDone}
                  className="px-6 py-3 rounded-xl text-white font-semibold hover:opacity-90 transition"
                  style={{ background: "#16A34A" }}
                >
                  {t("تم التواصل")}
                </button>
              ) : (
                <span
                  className="px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ background: "#DCFCE7", color: "#166534" }}
                >
                  {t("تم الرد بالفعل")}
                </span>
              )}

              <button
                onClick={closeMessage}
                className="px-6 py-3 rounded-xl border border-zinc-300 font-semibold hover:bg-zinc-50 transition"
                style={{ color: COFFEE.dark }}
              >
                {t("إغلاق")}
              </button>

            </div>

          </div>
        </div>
      )}

      {/* Modal - تأكيد الحذف */}
      {messageToDelete && (
        <div
          onClick={() => setMessageToDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(23,25,28, 0.55)", backdropFilter: "blur(3px)" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center"
          >
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
              <Trash2 size={24} className="text-red-500" />
            </div>

            <h3 className="text-lg font-bold mb-2" style={{ color: COFFEE.dark }}>
              {t("حذف الرسالة؟")}
            </h3>

            <p className="text-zinc-500 mb-6">
              {t("هل أنت متأكد إنك عايز تحذف رسالة")} "{messageToDelete.name}"{t("؟ الإجراء ده مش هينفع يتراجع فيه.")}
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setMessageToDelete(null)}
                className="flex-1 px-4 py-3 rounded-xl border border-zinc-300 font-semibold hover:bg-zinc-50 transition"
                style={{ color: COFFEE.dark }}
              >
                {t("إلغاء")}
              </button>

              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-3 rounded-xl text-white font-semibold bg-red-500 hover:bg-red-600 transition"
              >
                {t("حذف")}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default ContactMessages;