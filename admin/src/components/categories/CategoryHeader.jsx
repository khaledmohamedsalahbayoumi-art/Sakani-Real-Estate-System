import React from "react";
import { FolderTree, Plus } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { t } from "../../i18n";

function CategoryHeader({ onAdd }) {
  return (
    <div className="flex items-center justify-between mb-8 flex-wrap gap-5">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <FolderTree size={34} style={{ color: COFFEE.gold }} />
          <h1 className="text-3xl sm:text-4xl font-extrabold" style={{ color: COFFEE.dark }}>
            {t("إدارة الأقسام")}
          </h1>
        </div>
        <p className="text-zinc-500 text-base">
          {t("إدارة أقسام العقارات ومتابعة كافة العقارات التابعة لكل قسم بدقة.")}
        </p>
      </div>

      {onAdd && (
        <button
          onClick={onAdd}
          className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-white shadow-lg transition-all duration-300 hover:opacity-95 hover:-translate-y-0.5"
          style={{ backgroundColor: COFFEE.gold }}
        >
          <Plus size={20} />
          {t("إضافة قسم جديد")}
        </button>
      )}
    </div>
  );
}

export default CategoryHeader;