import RequestModal from "../components/RequestModal";
import RentRequestForm from "../components/RentRequestForm";
import BuyRequestForm from "../components/BuyRequestForm";

import { useState } from "react";
import {
  Tag,
  ShoppingBag,
  KeyRound,
  ChevronLeft,
} from "lucide-react";

import SectionHeader from "../components/SectionHeader";

import { COFFEE } from "../constants/constants";
import { useNavigate } from "react-router-dom";
import useSeo from "../hooks/useSeo";
import { t } from "../i18n";

/* -------------------------------------------------------------------- */
/*  صفحة: محتاج؟                                                         */
/* -------------------------------------------------------------------- */
function Need() {
  useSeo({ title: t("محتاج إيه؟"), description: t("اختار الخدمة اللي تناسبك وهنوجهك للصفحة الصح على طول") });
  const [openModal, setOpenModal] = useState(false);
const [requestType, setRequestType] = useState("");
const navigate = useNavigate();
const options = [
  {
    key: "buy",
    label: t("عايز تشتري عقار"),
    icon: ShoppingBag,
    text: t("قدّم طلب شراء بالمواصفات اللي محتاجها وسنتواصل معك بأفضل الفرص"),
  },
  {
    key: "rent",
    label: t("عايز تأجر عقار"),
    icon: KeyRound,
    text: t("قدّم طلب إيجار بالمواصفات والميزانية اللي تناسبك في دمياط"),
  },
  {
    key: "sell",
    label: t("عايز تعرض عقارك"),
    icon: Tag,
    text: t("تواصل معنا لعرض شقتك أو عقارك وتسويقه لأكبر قاعدة مشترين"),
  },
];
  return (
    <div className="page">
      <div className="max-w-5xl mx-auto w-full">
        <div className="animate-heroFade">
          <SectionHeader
            as="h1"
            center
            eyebrow={t("خدماتنا")}
            title={t("محتاج مساعدة؟ قولنا محتاج إيه بالظبط")}
            lead={t("اختر الخدمة اللي تناسبك وهنوجهك للصفحة الصح على طول")}
          />
        </div>

        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {options.map((o) => {
            const Icon = o.icon;
            return (
              <li key={o.key}>
              <button
                type="button"
               onClick={() => {
                if (o.key === "sell") {
                  navigate("/contact");
                } else {
                    setRequestType(o.key);
                    setOpenModal(true);
                  }
                }}
                className="card card--interactive flex h-full w-full flex-col items-center p-10 text-center"
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mb-6"
                  style={{ backgroundColor: COFFEE.gold }}
                  aria-hidden="true"
                >
                  <Icon className="w-7 h-7" style={{ color: COFFEE.onAccent }} />
                </div>
                <h2 className="font-extrabold mb-2" style={{ fontSize: "var(--fs-h3)", color: COFFEE.dark }}>{o.label}</h2>
                <p className="mb-6 flex-1" style={{ color: "var(--text-muted)" }}>{o.text}</p>
                <span className="inline-flex items-center gap-1 text-sm font-bold" style={{ color: "var(--gold-ink)" }}>
                  {t("اذهب الآن")} <ChevronLeft className="ltr:-scale-x-100 w-4 h-4" />
                </span>
              </button>
              </li>
            );
          })}
        </ul>
      </div>
      <RequestModal
  open={openModal}
  onClose={() => setOpenModal(false)}
>
 {requestType === "rent" && (
  <RentRequestForm onClose={() => setOpenModal(false)} />
)}

{requestType === "buy" && (
  <BuyRequestForm onClose={() => setOpenModal(false)} />
)}
</RequestModal>
    </div>
  );
}

export default Need;