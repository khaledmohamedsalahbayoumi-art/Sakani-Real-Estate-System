import {
  X,
  User,
  Phone,
  Home,
  MapPin,
  Layers,
  Maximize2,
  BedDouble,
  Bath,
  Building2,
  Paintbrush,
} from "lucide-react";

import { COFFEE } from "../../constants/constants";
import { reservationLeads } from "../../services/leadService";
import { optimizeImage } from "../../utils/helpers";
import { t } from "../../i18n";
import LeadFollowUp from "../leads/LeadFollowUp";

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-zinc-100 last:border-0">
      <div className="flex items-center gap-2 text-zinc-500">
        <Icon size={17} />
        <span className="text-sm">{label}</span>
      </div>

      <span className="font-bold text-zinc-800 text-sm">
        {value ?? "—"}
      </span>
    </div>
  );
}

function ReservationDetails({
  reservation,
  onClose,
  assignees,
  onChange,
}) {
  if (!reservation) return null;

  const property = reservation.property || {};

  const image =
    property.images?.length > 0
      ? optimizeImage(property.images[0].image_url, 400)
      : "";

  return (
    <div className="fixed inset-0 z-[300] bg-black/50 flex items-center justify-center p-6">

      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl">

        <div
          className="flex items-center justify-between px-8 py-5 sticky top-0 z-10"
          style={{ backgroundColor: COFFEE.dark }}
        >
          <h2 className="text-xl font-extrabold text-white">
            {t("تفاصيل طلب الحجز")}
          </h2>

          <button aria-label={t("إغلاق")}
            onClick={onClose}
            className="text-white"
          >
            <X size={26} />
          </button>
        </div>

        <div className="p-8 space-y-8">

          <LeadFollowUp
            lead={reservation}
            service={reservationLeads}
            assignees={assignees}
            onChange={onChange}
            showViewing
          />

          <div className="grid lg:grid-cols-2 gap-8">

            <div>

              <img
                src={image}
                alt={property.title}
                className="w-full h-64 rounded-2xl object-cover border"
              />

              <div className="bg-zinc-50 rounded-2xl p-5 mt-5">

                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <User size={18} />
                  {t("بيانات العميل")}
                </h3>

                <InfoRow
                  icon={User}
                  label={t("الاسم")}
                  value={reservation.name}
                />

                <InfoRow
                  icon={Phone}
                  label={t("الهاتف")}
                  value={reservation.phone}
                />

                <div className="mt-4">
                  <span className="text-zinc-500 text-sm">
                    {t("الملاحظات")}
                  </span>

                  <div className="bg-white border rounded-xl p-3 mt-2">
                    {reservation.message ||
                      t("لا توجد ملاحظات")}
                  </div>
                </div>

              </div>

            </div>

            <div className="bg-zinc-50 rounded-2xl p-5">

              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Home size={18} />
                {t("بيانات العقار")}
              </h3>

              <div
                className="text-xl font-extrabold mb-5"
                style={{ color: COFFEE.dark }}
              >
                {property.title}
                {property.code && <span className="block mt-1 text-sm text-teal-800" dir="ltr">{property.code}</span>}
              </div>

              <InfoRow
                icon={Building2}
                label={t("النوع")}
                value={property.property_type?.name}
              />

              <InfoRow
                icon={Layers}
                label={t("القسم")}
                value={property.category?.name}
              />

              <InfoRow
                icon={MapPin}
                label={t("المكان")}
                value={property.location?.name}
              />

              <InfoRow
                icon={Maximize2}
                label={t("المساحة")}
                value={property.area}
              />

              <InfoRow
                icon={BedDouble}
                label={t("الغرف")}
                value={property.rooms}
              />

              <InfoRow
                icon={Bath}
                label={t("الحمامات")}
                value={property.bathrooms}
              />

              <InfoRow
                icon={Layers}
                label={t("الدور")}
                value={property.floor}
              />

              <InfoRow
                icon={Paintbrush}
                label={t("التشطيب")}
                value={property.finishing}
              />

              <div
                className="mt-5 rounded-xl px-5 py-4 text-center font-extrabold"
                style={{
                  background: "#F0FDFA",
                  color: COFFEE.dark,
                }}
              >
                {property.price
                  ? `${property.price} ${t("جنيه")}`
                  : t("السعر غير محدد")}
              </div>

            </div>

          </div>

          <div className="flex justify-end">

            <button
              onClick={onClose}
              className="px-8 py-3 border rounded-xl"
            >
              {t("إغلاق")}
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default ReservationDetails;