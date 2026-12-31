import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Building2,
  
  Search,
  Filter,
  Layers,
  Plus,
} from "lucide-react";

import { PERMISSIONS } from "../constants/permissions";
import { useCan } from "../hooks/useCurrentUser";
import CategoryDetailsHeader from "../components/categories/CategoryDetailsHeader";
import PropertyTable from "../components/properties/PropertyTable";
import PropertyForm from "../components/properties/PropertyForm";
import PropertyPreviewModal from "../components/properties/PropertyPreviewModal";

import CategoryItemsTable from "../components/categories/CategoryItemsTable";
import CategoryItemForm from "../components/categories/CategoryItemForm";

import { getCategory } from "../services/categoryService";
import {
  deleteProperty,
  changePropertyStatus,
} from "../services/propertyService";
import {
  getPropertyTypes,
  deletePropertyType,
} from "../services/propertyTypeService";
import { getLocations } from "../services/locationService";
import { successToast, errorToast } from "../utils/toast";
import { confirmDelete } from "../utils/confirm";
import { COFFEE } from "../constants/constants";
import { t } from "../i18n";

function CategoryDetails() {
  const { id } = useParams();

  // Active Tab: "properties" or "types"
  const can = useCan();
  const canManageProperties = can(PERMISSIONS.propertiesManage);
  const [activeTab, setActiveTab] = useState("properties");

  // Category Info
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  // Properties State
  const [properties, setProperties] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [previewProperty, setPreviewProperty] = useState(null);
  const [openPropertyForm, setOpenPropertyForm] = useState(false);

  // Property Filters
  const [propSearch, setPropSearch] = useState("");
  const [propStatus, setPropStatus] = useState("");
  const [propLocation, setPropLocation] = useState("");
  const [propType, setPropType] = useState("");

  // Property Types State (Tab 2)
  const [types, setTypes] = useState([]);
  const [typeSearch, setTypeSearch] = useState("");
  const [openTypeForm, setOpenTypeForm] = useState(false);
  const [selectedType, setSelectedType] = useState(null);

  const loadCategoryData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getCategory(id);
      setCategory(data);
      setProperties(
        (data.properties || []).map((p) => ({ ...p, category: { id: data.id, name: data.name } }))
      );
    } catch (error) {
      errorToast(t("تعذر تحميل بيانات القسم"));
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadTypes = useCallback(async () => {
    try {
      const allTypes = await getPropertyTypes();
      setTypes(allTypes.filter((type) => String(type.category_id) === String(id)));
    } catch (error) {
      console.error(error);
    }
  }, [id]);

  const loadLocationsData = async () => {
    try {
      const locs = await getLocations();
      setLocations(locs);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadCategoryData();
    loadTypes();
    loadLocationsData();

    const handleUpdated = () => {
      loadCategoryData();
    };

    window.addEventListener("sakani:properties-updated", handleUpdated);
    return () => {
      window.removeEventListener("sakani:properties-updated", handleUpdated);
    };
  }, [loadCategoryData, loadTypes]);

  // Property Handlers
  const handleDeleteProperty = async (propertyId) => {
    const result = await Swal.fire({
      title: t("حذف العقار؟"),
      text: t("لن تستطيع استرجاعه بعد الحذف"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("نعم، حذف"),
      cancelButtonText: t("إلغاء"),
      confirmButtonColor: "#DC2626",
      cancelButtonColor: "#6B7280",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteProperty(propertyId);
      successToast(t("تم حذف العقار بنجاح"));
      await loadCategoryData();
    } catch (error) {
      errorToast(error.response?.data?.message || t("حدث خطأ أثناء حذف العقار"));
    }
  };

  const handleStatusChange = async (propertyId, status) => {
    try {
      await changePropertyStatus(propertyId, status);
      successToast(t("تم تحديث حالة العقار بنجاح"));
      await loadCategoryData();
    } catch (error) {
      errorToast(error.response?.data?.message || t("تعذر تحديث الحالة"));
    }
  };

  // Property Types Handlers
  const handleDeleteType = async (typeId) => {
    const confirmed = await confirmDelete(t("النوع"));
    if (!confirmed) return;

    try {
      await deletePropertyType(typeId);
      successToast(t("تم حذف نوع العقار بنجاح"));
      await loadTypes();
    } catch (error) {
      errorToast(error.response?.data?.message || t("حدث خطأ أثناء حذف النوع"));
    }
  };

  // Filter Properties
  const filteredProperties = properties.filter((p) => {
    const matchSearch =
      !propSearch ||
      p.title?.toLowerCase().includes(propSearch.toLowerCase()) ||
      p.description?.toLowerCase().includes(propSearch.toLowerCase());

    const matchStatus = !propStatus || p.status === propStatus;
    const matchLocation =
      !propLocation || String(p.location_id) === String(propLocation);
    const matchType =
      !propType || String(p.property_type_id) === String(propType);

    return matchSearch && matchStatus && matchLocation && matchType;
  });

  // Filter Types
  const filteredTypes = types.filter((type) =>
    type.name?.toLowerCase().includes(typeSearch.toLowerCase())
  );

  return (
    <div className="p-6 sm:p-8">
      {/* Header */}
      <CategoryDetailsHeader
        categoryName={category?.name || (loading ? t("جارٍ التحميل...") : t("القسم"))}
        propertiesCount={properties.length}
        activeTab={activeTab}
        onAddProperty={canManageProperties && (() => {
          setSelectedProperty(null);
          setOpenPropertyForm(true);
        })}
        onAddType={() => {
          setSelectedType(null);
          setOpenTypeForm(true);
        }}
      />

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-zinc-200 mb-8">
        <button
          onClick={() => setActiveTab("properties")}
          className={`flex items-center gap-2 pb-4 px-3 font-extrabold text-base transition-all relative ${
            activeTab === "properties"
              ? "text-teal-900 border-b-2"
              : "text-zinc-500 hover:text-zinc-700"
          }`}
          style={{
            borderColor: activeTab === "properties" ? COFFEE.gold : "transparent",
          }}
        >
          <Building2 size={20} />
          <span>{t("عقارات هذا القسم")}</span>
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-bold"
            style={{
              backgroundColor:
                activeTab === "properties"
                  ? "rgba(15,118,110,0.20)"
                  : "#F3F4F6",
              color: activeTab === "properties" ? COFFEE.dark : "#6B7280",
            }}
          >
            {properties.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("types")}
          className={`flex items-center gap-2 pb-4 px-3 font-extrabold text-base transition-all relative ${
            activeTab === "types"
              ? "text-teal-900 border-b-2"
              : "text-zinc-500 hover:text-zinc-700"
          }`}
          style={{
            borderColor: activeTab === "types" ? COFFEE.gold : "transparent",
          }}
        >
          <Layers size={20} />
          <span>{t("أنواع العقارات التابعة")}</span>
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-bold"
            style={{
              backgroundColor:
                activeTab === "types" ? "rgba(15,118,110,0.20)" : "#F3F4F6",
              color: activeTab === "types" ? COFFEE.dark : "#6B7280",
            }}
          >
            {types.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Properties */}
      {activeTab === "properties" && (
        <div className="space-y-6">
          {/* Properties Filter Toolbar */}
          <div className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Filter size={20} style={{ color: COFFEE.gold }} />
              <h3 className="font-extrabold text-lg" style={{ color: COFFEE.dark }}>
                {t("تصفية عقارات القسم")}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search */}
              <div>
                <label className="block text-xs font-bold mb-2 text-zinc-600">
                  {t("بحث بالاسم")}
                </label>
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute start-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
                  />
                  <input
                    type="text"
                    placeholder={t("ابحث في عقارات القسم...")}
                    value={propSearch}
                    onChange={(e) => setPropSearch(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 ps-10 pe-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-bold mb-2 text-zinc-600">
                  {t("حالة العقار")}
                </label>
                <select
                  value={propStatus}
                  onChange={(e) => setPropStatus(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600 bg-white"
                >
                  <option value="">{t("جميع الحالات")}</option>
                  <option value="available">{t("متاح")}</option>
                  <option value="reserved">{t("محجوز")}</option>
                  <option value="sold">{t("تم البيع")}</option>
                  <option value="rented">{t("تم التأجير")}</option>
                </select>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-bold mb-2 text-zinc-600">
                  {t("المكان / المنطقة")}
                </label>
                <select
                  value={propLocation}
                  onChange={(e) => setPropLocation(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600 bg-white"
                >
                  <option value="">{t("جميع الأماكن")}</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Property Type */}
              <div>
                <label className="block text-xs font-bold mb-2 text-zinc-600">
                  {t("نوع العقار")}
                </label>
                <select
                  value={propType}
                  onChange={(e) => setPropType(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600 bg-white"
                >
                  <option value="">{t("جميع الأنواع")}</option>
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Properties Table */}
          {loading ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-zinc-200">
              <div className="inline-block animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full mb-3" />
              <p className="text-zinc-500 font-bold">{t("جاري تحميل عقارات القسم...")}</p>
            </div>
          ) : properties.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-zinc-200 px-6">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: "rgba(15,118,110,0.18)" }}
              >
                <Building2 size={32} style={{ color: COFFEE.gold }} />
              </div>
              <h4 className="text-xl font-extrabold text-zinc-800 mb-2">
                {t("لا توجد عقارات مضافة في هذا القسم حتى الآن")}
              </h4>
              <p className="text-zinc-500 text-sm max-w-md mx-auto mb-6">
                {t("يمكنك إضافة أول عقار داخل قسم")} "{category?.name}" {t("مباشرة وسينعكس فورياً في الموقع والاستور ولوحة التحكم.")}
              </p>
              {canManageProperties && <button
                onClick={() => {
                  setSelectedProperty(null);
                  setOpenPropertyForm(true);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-white shadow-md transition hover:opacity-95"
                style={{ backgroundColor: COFFEE.gold }}
              >
                <Plus size={18} />
                {t("إضافة عقار لهذا القسم الآن")}
              </button>}
            </div>
          ) : (
            <PropertyTable
              properties={filteredProperties}
              onPreview={(p) => setPreviewProperty(p)}
              onEdit={canManageProperties && ((p) => {
                setSelectedProperty(p);
                setOpenPropertyForm(true);
              })}
              onDelete={can(PERMISSIONS.propertiesDelete) && handleDeleteProperty}
              onStatusChange={canManageProperties && handleStatusChange}
            />
          )}
        </div>
      )}

      {/* Tab 2: Property Types */}
      {activeTab === "types" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm flex items-center justify-between flex-wrap gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                size={18}
                className="absolute start-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
              />
              <input
                type="text"
                placeholder={t("ابحث في أنواع العقارات...")}
                value={typeSearch}
                onChange={(e) => setTypeSearch(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 ps-10 pe-3 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <button
              onClick={() => {
                setSelectedType(null);
                setOpenTypeForm(true);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white shadow transition hover:opacity-95"
              style={{ backgroundColor: COFFEE.gold }}
            >
              <Plus size={16} />
              {t("إضافة نوع جديد")}
            </button>
          </div>

          <CategoryItemsTable
            items={filteredTypes}
            onEdit={(item) => {
              setSelectedType(item);
              setOpenTypeForm(true);
            }}
            onDelete={handleDeleteType}
          />
        </div>
      )}

      {/* Property Form Modal */}
      {openPropertyForm && (
        <PropertyForm
          property={selectedProperty}
          defaultCategoryId={id}
          loadProperties={loadCategoryData}
          onClose={() => {
            setOpenPropertyForm(false);
            setSelectedProperty(null);
          }}
        />
      )}

      {/* Property Preview Modal */}
      {previewProperty && (
        <PropertyPreviewModal
          property={previewProperty}
          onClose={() => setPreviewProperty(null)}
        />
      )}

      {/* Category Item (Property Type) Form Modal */}
      {openTypeForm && (
        <CategoryItemForm
          item={selectedType}
          categoryId={id}
          loadItems={loadTypes}
          onClose={() => {
            setOpenTypeForm(false);
            setSelectedType(null);
          }}
        />
      )}
    </div>
  );
}

export default CategoryDetails;