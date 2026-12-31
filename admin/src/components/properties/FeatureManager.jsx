import { X, Plus, Pencil, Trash2 } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { useState, useEffect } from "react";
import {
  getAmenities,
  createAmenity,
  updateAmenity,
  deleteAmenity,
} from "../../services/amenityService";

import Swal from "sweetalert2";

import {
  successToast,
  errorToast,
} from "../../utils/toast";
import { PERMISSIONS } from "../../constants/permissions";
import { useCan } from "../../hooks/useCurrentUser";
import { t } from "../../i18n";
function FeatureManager({
  open,
  onClose,
}) {
  const canDelete = useCan()(PERMISSIONS.propertiesDelete);
  const [featureName, setFeatureName] = useState("");
  const [featureNameEn, setFeatureNameEn] = useState("");
const [editingFeature, setEditingFeature] = useState(null);
 const [features, setFeatures] = useState([]);
 const loadAmenities = async () => {
    try {
        const data = await getAmenities();
        setFeatures(data);
    } catch (error) {
        console.error(error);
    }
};
useEffect(() => {
    loadAmenities();
}, []);
  if (!open) return null;

 const handleAdd = async () => {
  if (!featureName.trim()) return;

  try {

    if (editingFeature) {

      await updateAmenity(editingFeature.id, {
        name: featureName,
        name_en: featureNameEn.trim() || null,
      });

      successToast(t("تم تعديل الميزة بنجاح"));

    } else {

      await createAmenity({
        name: featureName,
        name_en: featureNameEn.trim() || null,
      });

      successToast(t("تم إضافة الميزة بنجاح"));

    }

    await loadAmenities();

    setFeatureName("");
    setFeatureNameEn("");

    setEditingFeature(null);

  } catch (error) {

    errorToast(
      error.response?.data?.message ||
      t("حدث خطأ")
    );

  }
};
  const handleDelete = async (id) => {

  const result = await Swal.fire({

    title: t("حذف الميزة؟"),

    text: t("لن تستطيع استرجاعها"),

    icon: "warning",

    showCancelButton: true,

    confirmButtonText: t("حذف"),

    cancelButtonText: t("إلغاء"),

    confirmButtonColor: "#DC2626",

    cancelButtonColor: "#6B7280",

  });

  if (!result.isConfirmed) return;

  try {

    await deleteAmenity(id);

    successToast(t("تم حذف الميزة"));

    loadAmenities();

  } catch (error) {

    errorToast(
      error.response?.data?.message ||
      t("تعذر حذف الميزة")
    );

  }
  

};

  const handleEdit = (feature) => {

  setEditingFeature(feature);

  setFeatureName(feature.name);
  setFeatureNameEn(feature.name_en || "");

};

  return (
    <div className="fixed inset-0 z-[300] bg-black/50 flex items-center justify-center p-6">

      <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden">

        {/* Header */}

        <div
          className="flex justify-between items-center px-8 py-6"
          style={{
            backgroundColor: COFFEE.dark,
          }}
        >
          <h2 className="text-2xl font-bold text-white">
            {t("إدارة المميزات")}
          </h2>

          <button aria-label={t("إغلاق")}
            onClick={onClose}
            className="text-white"
          >
            <X size={28} />
          </button>
        </div>

        {/* Body */}

        <div className="p-8">

          <div className="flex gap-3 mb-8">

            <input
              type="text"
              value={featureName}
              onChange={(e) =>
                setFeatureName(e.target.value)
              }
              placeholder={t("اسم الميزة...")}
              className="flex-1 border rounded-xl px-5 py-4 outline-none focus:ring-2 focus:ring-teal-200"
            />

            <input
              type="text"
              value={featureNameEn}
              onChange={(e) => setFeatureNameEn(e.target.value)}
              placeholder={t("الاسم بالإنجليزي (اختياري)")}
              dir="ltr"
              lang="en"
              className="flex-1 border rounded-xl px-5 py-4 outline-none focus:ring-2 focus:ring-teal-200 text-start"
            />

            <button
              onClick={handleAdd}
              className="px-6 rounded-xl flex items-center gap-2 font-bold"
              style={{
                backgroundColor: COFFEE.gold,
                color: COFFEE.onAccent,
              }}
            >
              <Plus size={20} />
            {editingFeature ? t("حفظ") : t("إضافة")}
            </button>

          </div>

          {/* الجدول */}

          <div className="border rounded-2xl overflow-hidden">

            <table className="w-full">

              <thead
                className="text-start"
                style={{
                  backgroundColor: "#F4F4F2",
                }}
              >
                <tr>

                  <th className="px-6 py-4">
                    {t("الميزة")}
                  </th>

                  <th className="px-6 py-4 text-center w-40">
                    {t("الإجراءات")}
                  </th>

                </tr>

              </thead>

              <tbody>

                {features.map((feature) => (

                  <tr
                   key={feature.id}
                    className="border-t"
                  >

                    <td className="px-6 py-4">
                      {feature.name}
                    </td>

                    <td className="px-6 py-4">

                      <div className="flex justify-center gap-2">

                        <button
                          onClick={() =>
                            handleEdit(feature)
                          }
                          className="w-10 h-10 rounded-lg hover:bg-zinc-100 flex items-center justify-center"
                        >
                          <Pencil
                            size={18}
                            color={COFFEE.dark}
                          />
                        </button>

                        {canDelete && <button
                          onClick={() =>
                            handleDelete(feature.id)
                          }
                          className="w-10 h-10 rounded-lg hover:bg-red-50 flex items-center justify-center"
                        >
                          <Trash2
                            size={18}
                            color="#DC2626"
                          />
                        </button>}

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      </div>

    </div>
  );
}

export default FeatureManager;