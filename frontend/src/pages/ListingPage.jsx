
import PropertyGrid from "../components/PropertyGrid";
import SectionHeader from "../components/SectionHeader";

import { COFFEE } from "../constants/constants";
import useSeo from "../hooks/useSeo";
import { t } from "../i18n";

/* -------------------------------------------------------------------- */
/*  صفحة: شراء / بيع                                                     */
/* -------------------------------------------------------------------- */
function ListingPage({
  title,
  subtitle,
  list,
  // eslint-disable-next-line no-unused-vars
  icon: Icon,
  favorites,
  onToggleFav,
  onOpen,
}) {
  useSeo({ title, description: subtitle });
  return (
    <div className="page">
      <div className="max-w-7xl mx-auto">
        <div className="animate-heroFade">
          <SectionHeader as="h1" eyebrow={t("بيع")} title={title} lead={subtitle} />
        </div>

        {/* لو مفيش بيانات */}
        {list.length === 0 ? (
          <div className="flex items-center justify-center min-h-[55vh]">
            <div
              className="card px-10 py-16 text-center w-full max-w-2xl"
            >
              <h2
                className="text-3xl font-extrabold mb-4"
                style={{ color: COFFEE.dark }}
              >
                {t("لا توجد طلبات حالياً")}
              </h2>

              <p
                className="text-lg"
                style={{ color: "var(--text-muted)" }}
              >
                {t("سيقوم الأدمن بإضافة البيانات وستظهر هنا تلقائياً.")}
              </p>
            </div>
          </div>
        ) : (
          <PropertyGrid
            list={list}
            favorites={favorites}
            onToggleFav={onToggleFav}
            onOpen={onOpen}
          />
        )}
      </div>
    </div>
  );
}

export default ListingPage;