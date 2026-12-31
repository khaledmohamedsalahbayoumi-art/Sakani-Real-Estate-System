import { useCallback } from "react";
import { X, MapPin, Layers, Ruler, BedDouble, Bath, ArrowUpDown, Paintbrush, Sofa, Building2, ImageIcon, Video, Sparkles } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { fmtPrice, optimizeImage } from "../../utils/helpers";
import { PERMISSIONS } from "../../constants/permissions";
import { useCan } from "../../hooks/useCurrentUser";
import { getMatchingRequests } from "../../services/leadService";
import { t } from "../../i18n";
import MatchList from "../leads/MatchList";

const STATUS_MAP = {
  available: { label: t("متاح"), color: "#16A34A", bg: "#DCFCE7" },
  reserved: { label: t("محجوز"), color: "#F59E0B", bg: "#FEF3C7" },
  sold: { label: t("تم البيع"), color: "#DC2626", bg: "#FEE2E2" },
  rented: { label: t("تم التأجير"), color: "#2563EB", bg: "#DBEAFE" },
};

const FINISHING_MAP = {
  super_lux: t("سوبر لوكس"),
  lux: t("لوكس"),
  semi_finished: t("نصف تشطيب"),
  red_brick: t("طوب أحمر"),
};

const FURNISHING_MAP = {
  furnished: t("مفروش"),
  unfurnished: t("غير مفروش"),
};

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div
      className="rounded-2xl p-4 border flex items-start gap-3"
      style={{ borderColor: COFFEE.line, background: "white" }}
    >
      <span
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: COFFEE.cream }}
      >
        <Icon size={18} color={COFFEE.gold} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-bold mb-1" style={{ color: COFFEE.stone }}>
          {label}
        </p>
        <p className="font-bold truncate" style={{ color: COFFEE.dark }}>
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

function PropertyPreviewModal({ property, onClose }) {
  const canSeeNeeds = useCan()(PERMISSIONS.needsManage);
  const loadRequests = useCallback(() => getMatchingRequests(property.id), [property.id]);

  const statusInfo = STATUS_MAP[property.status] || {
    label: property.status,
    color: COFFEE.stone,
    bg: COFFEE.cream,
  };

  const images = property.images || [];
  const amenities = property.amenities || [];

  return (
    <div
      className="fixed inset-0 bg-black/55 z-[500] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAFAF9] rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-hidden shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div
          className="shrink-0 flex justify-between items-center px-8 py-6"
          style={{ background: COFFEE.dark }}
        >
          <div>
            <h2 className="text-2xl font-bold text-white">{property.title}</h2>
            <p className="text-sm mt-1" style={{ color: COFFEE.goldLight }}>
              <span dir="ltr">{property.code}</span> · {property.price?.toLocaleString()} {t("ج.م")}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span
              className="px-4 py-2 rounded-full text-sm font-bold"
              style={{ background: statusInfo.bg, color: statusInfo.color }}
            >
              {statusInfo.label}
            </span>
            <button aria-label={t("إغلاق")}
              onClick={onClose}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition"
            >
              <X color="white" size={22} />
            </button>
          </div>
        </div>

        {/* Body (scrollable) */}
        <div className="overflow-y-auto p-8">
          {/* الصور */}
          {images.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <ImageIcon size={18} color={COFFEE.gold} />
                <h3 className="font-bold" style={{ color: COFFEE.dark }}>
                  {t("الصور (")}{images.length})
                </h3>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2">
        {images.map((img, idx) => (
  <img
    key={img.id || idx}
    src={optimizeImage(img.image_url, 600)}
    alt={`${t("صورة")} ${idx + 1}`}
    className="w-40 h-28 rounded-2xl object-cover shrink-0 border"
    style={{ borderColor: COFFEE.line }}
  />
))}
              </div>
            </div>
          )}

          {/* الفيديو */}
          {property.video_url && (
  <div className="mb-8">
    <div className="flex items-center gap-2 mb-3">
      <Video size={18} color={COFFEE.gold} />
      <h3 className="font-bold" style={{ color: COFFEE.dark }}>
        {t("فيديو العقار")}
      </h3>
    </div>
    <video
      src={property.video_url}
      controls
      className="w-full max-h-64 rounded-2xl border"
      style={{ borderColor: COFFEE.line }}
    />
  </div>
)}

          {/* البيانات الأساسية */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            <InfoCard icon={Layers} label={t("النوع")} value={property.category?.name} />
            <InfoCard icon={Building2} label={t("القسم")} value={property.property_type?.name} />
            <InfoCard icon={MapPin} label={t("المكان")} value={property.location?.name} />
            <InfoCard icon={Ruler} label={t("المساحة")} value={property.area ? `${property.area} ${t("م²")}` : null} />
            <InfoCard icon={BedDouble} label={t("الغرف")} value={property.rooms} />
            <InfoCard icon={Bath} label={t("الحمامات")} value={property.bathrooms} />
            <InfoCard icon={ArrowUpDown} label={t("الدور")} value={property.floor} />
            <InfoCard
              icon={Paintbrush}
              label={t("التشطيب")}
              value={FINISHING_MAP[property.finishing] || property.finishing}
            />
            <InfoCard
              icon={Sofa}
              label={t("الفرش")}
              value={FURNISHING_MAP[property.furnishing] || property.furnishing}
            />
            {property.balconies > 0 && (
              <InfoCard icon={Layers} label={t("البلكونات")} value={property.balconies} />
            )}
          </div>

          {/* المميزات */}
          {amenities.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={18} color={COFFEE.gold} />
                <h3 className="font-bold" style={{ color: COFFEE.dark }}>
                  {t("المميزات")}
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {amenities.map((a) => (
                  <span
                    key={a.id}
                    className="px-3 py-1.5 rounded-full text-xs font-bold"
                    style={{ background: "rgba(15,118,110,0.20)", color: COFFEE.dark }}
                  >
                    {a.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* الوصف */}
          <div>
            <h3 className="font-bold text-lg mb-3" style={{ color: COFFEE.dark }}>
              {t("الوصف")}
            </h3>
            <p className="leading-8" style={{ color: COFFEE.stone }}>
              {property.description || t("لا يوجد وصف")}
            </p>
          </div>

          {canSeeNeeds && (
            <div className="mt-8">
              <MatchList
                title={t("عملاء بيدوروا على عقار زي ده")}
                emptyText={t("مفيش طلب مفتوح مناسب للعقار ده دلوقتي")}
                load={loadRequests}
                renderItem={(request) => (
                  <>
                    <p className="font-bold text-zinc-800">
                      {request.name} · <span dir="ltr">{request.phone}</span>
                    </p>
                    <p className="text-sm text-zinc-600">
                      {request.property_type} · {request.location} · {t("الميزانية")}: {fmtPrice(request.budget)}
                    </p>
                  </>
                )}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PropertyPreviewModal;