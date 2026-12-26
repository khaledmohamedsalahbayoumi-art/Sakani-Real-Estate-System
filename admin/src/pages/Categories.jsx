import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import CategoryHeader from "../components/categories/CategoryHeader";
import CategoryToolbar from "../components/categories/CategoryItemToolbar";
import CategoryTable from "../components/categories/CategoryTable";
import CategoryForm from "../components/categories/CategoryForm";
import { getCategories, deleteCategory } from "../services/categoryService";
import { successToast, errorToast } from "../utils/toast";
import { t } from "../i18n";

function Categories() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      errorToast(t("تعذر تحميل الأقسام"));
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();

    const handleUpdated = () => {
      loadCategories();
    };

    window.addEventListener("sakani:categories-updated", handleUpdated);
    window.addEventListener("sakani:properties-updated", handleUpdated);

    return () => {
      window.removeEventListener("sakani:categories-updated", handleUpdated);
      window.removeEventListener("sakani:properties-updated", handleUpdated);
    };
  }, []);

  const handleDeleteCategory = async (category) => {
    const propertiesCount = category.properties_count || 0;

    if (propertiesCount > 0) {
      await Swal.fire({
        title: t("لا يمكن حذف هذا القسم"),
        text: t("يحتوي هذا القسم على {n} عقارات تابعة له. يرجى نقل أو حذف العقارات التابعة له أولاً.", { n: propertiesCount }),
        icon: "warning",
        confirmButtonText: t("حسناً"),
        confirmButtonColor: "#0F766E",
      });
      return;
    }

    const result = await Swal.fire({
      title: t("حذف قسم \"{name}\"؟", { name: category.name }),
      text: t("هل أنت متأكد من رغبتك في حذف هذا القسم؟"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("نعم، حذف"),
      cancelButtonText: t("إلغاء"),
      confirmButtonColor: "#DC2626",
      cancelButtonColor: "#6B7280",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteCategory(category.id);
      successToast(t("تم حذف القسم بنجاح"));
      loadCategories();
    } catch (error) {
      errorToast(error.response?.data?.message || t("حدث خطأ أثناء حذف القسم"));
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.name?.toLowerCase().includes(search.toLowerCase()) ||
    category.slug?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 sm:p-8">
      <CategoryHeader
        onAdd={() => {
          setSelectedCategory(null);
          setOpenForm(true);
        }}
      />

      <CategoryToolbar
        search={search}
        setSearch={setSearch}
      />

      <CategoryTable
        categories={filteredCategories}
        onManage={(category) =>
          navigate(`/dashboard/categories/${category.id}`)
        }
        onEdit={(category) => {
          setSelectedCategory(category);
          setOpenForm(true);
        }}
        onDelete={handleDeleteCategory}
      />

      {openForm && (
        <CategoryForm
          category={selectedCategory}
          loadCategories={loadCategories}
          onClose={() => {
            setOpenForm(false);
            setSelectedCategory(null);
          }}
        />
      )}
    </div>
  );
}

export default Categories;