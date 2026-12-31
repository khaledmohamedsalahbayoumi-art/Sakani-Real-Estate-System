import { useCallback } from "react";
import {
  X,
  User,
  Phone,
  MapPin,
  Wallet,
  FileText,
  Home,
} from "lucide-react";
import { COFFEE } from "../../../constants/constants";
import { getMatchingProperties, needRequestLeads } from "../../../services/leadService";
import { fmtPrice, optimizeImage } from "../../../utils/helpers";
import { t } from "../../../i18n";
import LeadFollowUp from "../../leads/LeadFollowUp";
import MatchList from "../../leads/MatchList";

function NeedRequestDetails({
  request,
  onClose,
  assignees,
  onChange,
}) {
  // ⚠️ مهم: request.customerName كان فاضي عشان الحقل مش موجود بالاسم ده في الداتا الحقيقية.
  // حطيت fallback لأشهر الأسماء المحتملة. لو لسه فاضي، افتح الـ console واعمل
  // console.log(request) عشان تشوف اسم الحقل الصح وابعتهولي.
  const customerName =
    request.customerName ||
    request.name ||
    request.clientName ||
    request.fullName ||
    t("غير محدد");

  const requestTypeMap = {
    rent: t("إيجار"),
    buy: t("شراء"),
    sell: t("بيع"),
  };

  const loadMatches = useCallback(() => getMatchingProperties(request.id), [request.id]);

  return (
    <div
      className="fixed inset-0 z-[300] bg-black/50 flex items-center justify-center p-6"
    >
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div
          className="sticky top-0 z-10 flex items-center justify-between px-8 py-6"
          style={{ backgroundColor: COFFEE.dark }}
        >
          <h2 className="text-2xl font-extrabold text-white">
            {t("تفاصيل طلب العميل")}
          </h2>

          <button aria-label={t("إغلاق")}
            onClick={onClose}
            className="text-white hover:rotate-90 transition"
          >
            <X size={28} />
          </button>
        </div>

        <div className="p-8 space-y-10">
          <LeadFollowUp lead={request} service={needRequestLeads} assignees={assignees} onChange={onChange} />

          {/* بيانات العميل */}
          <div>
            <h3 className="text-xl font-bold mb-5 flex items-center gap-2">
              <User size={22} />
              {t("بيانات العميل")}
            </h3>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="text-zinc-500 block mb-1">{t("الاسم")}</label>
                <div className="font-bold">{customerName}</div>
              </div>

              <div>
                <label className="text-zinc-500 block mb-1">{t("الهاتف")}</label>
                <div className="font-bold flex items-center gap-2">
                  <Phone size={18} />
                  {request.phone || t("غير محدد")}
                </div>
              </div>
            </div>
          </div>

          {/* بيانات الطلب */}
          <div>
            <h3 className="text-xl font-bold mb-5 flex items-center gap-2">
              <Home size={22} />
              {t("بيانات الطلب")}
            </h3>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="text-zinc-500 block mb-1">{t("نوع الطلب")}</label>
                <div className="font-bold">
                  {requestTypeMap[request.listing_type] || t("غير محدد")}
                </div>
              </div>

              <div>
                <label className="text-zinc-500 block mb-1">{t("المنطقة")}</label>
                <div className="font-bold flex items-center gap-2">
                  <MapPin size={18} />
                  {request.location || t("غير محدد")}
                </div>
              </div>

              <div>
                <label className="text-zinc-500 block mb-1">{t("نوع العقار")}</label>
                <div className="font-bold">{request.property_type || t("غير محدد")}</div>
              </div>

              <div>
                <label className="text-zinc-500 block mb-1">{t("المساحة")}</label>
                <div className="font-bold">{request.area || t("غير محدد")}</div>
              </div>

              <div>
                <label className="text-zinc-500 block mb-1">
                  {t("عدد الغرف")}
                </label>
                <div className="font-bold">{request.rooms || t("غير محدد")}</div>
              </div>

              {request.listing_type === "rent" && (
                <div>
                  <label className="text-zinc-500 block mb-1">
                    {t("مدة الإيجار")}
                  </label>
                  <div className="font-bold">
                    {request.rent_duration || t("غير محدد")}
                  </div>
                </div>
              )}

              <div>
                <label className="text-zinc-500 block mb-1">
                  {t("الميزانية")}
                </label>
                <div className="font-bold flex items-center gap-2">
                  <Wallet size={18} />
                  {request.budget}
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="text-zinc-500 block mb-1">
                  {t("ملاحظات")}
                </label>
                <div className="bg-zinc-100 rounded-xl p-4 flex gap-2">
                  <FileText size={18} />
                  {request.notes || t("لا توجد ملاحظات")}
                </div>
              </div>
            </div>
          </div>

          <MatchList
            title={t("عقارات مناسبة للعميل")}
            emptyText={t("مفيش عقار متاح مناسب للطلب ده دلوقتي")}
            load={loadMatches}
            renderItem={(property) => (
              <div className="flex items-center gap-4">
                {property.images?.length > 0 && (
                  <img
                    src={optimizeImage(property.images[0].image_url, 80)}
                    alt=""
                    className="w-20 h-14 rounded-lg object-cover bg-zinc-100"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-bold text-zinc-800">
                    {property.title} <span className="text-sm text-teal-800" dir="ltr">{property.code}</span>
                  </p>
                  <p className="text-sm text-zinc-600">
                    {fmtPrice(property.price)} · {property.location?.name} · {property.area} {t("م²")}
                  </p>
                </div>
              </div>
            )}
          />

          {/* Buttons */}
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-7 py-3 border rounded-xl"
            >
              {t("إغلاق")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NeedRequestDetails;