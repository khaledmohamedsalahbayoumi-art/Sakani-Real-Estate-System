import React from "react";
import { Plus, FolderTree, ArrowRight, Building2, Tag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { COFFEE } from "../../constants/constants";
import { t } from "../../i18n";

function CategoryDetailsHeader({
  categoryName,
  propertiesCount = 0,
  activeTab = "properties",
  onAddProperty,
  onAddType,
}) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-between flex-wrap gap-5 mb-8">
      <div>
        <button
          onClick={() => navigate("/dashboard/categories")}
          className="inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-800 text-sm font-bold mb-3 transition group"
        >
          <ArrowRight size={16} className="group-hover:-translate-x-1 transition-transform ltr:-scale-x-100" />
          <span>{t("العودة لكل الأقسام")}</span>
        </button>

        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: "rgba(15,118,110,0.20)" }}
          >
            <FolderTree size={28} style={{ color: COFFEE.gold }} />
          </div>

          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold" style={{ color: COFFEE.dark }}>
                {t("قسم:")} {categoryName}
              </h1>
              <span
                className="px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1"
                style={{ backgroundColor: "rgba(15,118,110,0.20)", color: COFFEE.dark }}
              >
                <Building2 size={13} />
                {propertiesCount} {t("عقار")}
              </span>
            </div>
            <p className="text-zinc-500 text-sm mt-1">
              {t("إدارة كافة العقارات المضافة تحت قسم")} "{categoryName}" {t("والتحكم بها.")}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {activeTab === "properties" && onAddProperty && (
          <button
            onClick={onAddProperty}
            className="flex items-center gap-2 rounded-2xl px-6 py-3.5 shadow-lg font-extrabold text-sm sm:text-base text-white transition hover:-translate-y-0.5"
            style={{ backgroundColor: COFFEE.gold }}
          >
            <Plus size={20} />
            {t("إضافة عقار لهذا القسم")}
          </button>
        )}

        {activeTab === "types" && onAddType && (
          <button
            onClick={onAddType}
            className="flex items-center gap-2 rounded-2xl px-6 py-3.5 shadow-lg font-extrabold text-sm sm:text-base text-white transition hover:-translate-y-0.5"
            style={{ backgroundColor: COFFEE.gold }}
          >
            <Plus size={20} />
            {t("إضافة نوع جديد")}
          </button>
        )}
      </div>
    </div>
  );
}

export default CategoryDetailsHeader;