import { useEffect, useState } from "react";

import PropertyHeader from "../components/properties/PropertyHeader";
import PropertyToolbar from "../components/properties/PropertyToolbar";
import PropertyTable from "../components/properties/PropertyTable";
import { PERMISSIONS } from "../constants/permissions";
import { useCan } from "../hooks/useCurrentUser";
import PropertyForm from "../components/properties/PropertyForm";
import FeatureManager from "../components/properties/FeatureManager";
import {
  getProperties,
  deleteProperty,
  changePropertyStatus,
} from "../services/propertyService";
import PropertyPreviewModal from "../components/properties/PropertyPreviewModal";
import Swal from "sweetalert2";

import {
  successToast,
  errorToast,
} from "../utils/toast";
import { getCategories } from "../services/categoryService";
import { getLocations } from "../services/locationService";
import { STATUS_LABELS } from "../constants/propertyOptions";
import { formatDateTime } from "../utils/dates";
import { exportExcel } from "../utils/exportExcel";
import { t } from "../i18n";

const EXPORT_COLUMNS = [
  { title: t("كود العقار"), value: (p) => p.code },
  { title: t("اسم العقار"), value: (p) => p.title, width: 34 },
  { title: t("القسم"), value: (p) => p.category?.name },
  { title: t("نوع العقار"), value: (p) => p.property_type?.name },
  { title: t("المكان"), value: (p) => p.location?.name },
  { title: t("السعر"), value: (p) => Number(p.price) },
  { title: t("المساحة"), value: (p) => p.area },
  { title: t("الغرف"), value: (p) => p.rooms },
  { title: t("الحمامات"), value: (p) => p.bathrooms },
  { title: t("الدور"), value: (p) => p.floor },
  { title: t("الحالة"), value: (p) => STATUS_LABELS[p.status]?.text },
  { title: t("المشاهدات"), value: (p) => p.views },
  { title: t("تاريخ الإضافة"), value: (p) => formatDateTime(p.created_at), width: 26 },
];

function Properties() {
  const can = useCan();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [location, setLocation] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
const [openFeatures, setOpenFeatures] = useState(false);
const [properties, setProperties] = useState([]);
const [categories, setCategories] = useState([]);
const [locations, setLocations] = useState([]);
const [previewProperty, setPreviewProperty] = useState(null);

const loadProperties = async () => {
  try {

    const data = await getProperties();

    setProperties(data);

  } catch (error) {

    errorToast(t("تعذر تحميل العقارات"));

    console.error(error);

  }
};
const loadCategories = async () => {
  try {
    const data = await getCategories();
    setCategories(data);
  } catch {
    errorToast(t("تعذر تحميل الأقسام"));
  }
};

const loadLocations = async () => {
  try {
    const data = await getLocations();
    setLocations(data);
  } catch {
    errorToast(t("تعذر تحميل الأماكن"));
  }
};

useEffect(() => {
  loadProperties();
  loadCategories();
  loadLocations();

  const handlePropsUpdated = () => {
    loadProperties();
  };
  const handleCatsUpdated = () => {
    loadCategories();
  };

  window.addEventListener("sakani:properties-updated", handlePropsUpdated);
  window.addEventListener("sakani:categories-updated", handleCatsUpdated);
  return () => {
    window.removeEventListener("sakani:properties-updated", handlePropsUpdated);
    window.removeEventListener("sakani:categories-updated", handleCatsUpdated);
  };
}, []);

  

  const filteredProperties = properties.filter((property) => {
    const matchSearch = [property.title, property.code].some((text) =>
      text.toLowerCase().includes(search.trim().toLowerCase())
    );

    const matchType = !type || property.category?.name === type;
    const matchStatus = !status || property.status === status;
    const matchLocation = !location || property.location?.name === location;

    return matchSearch && matchType && matchStatus && matchLocation;
  });

  return (
    <div className="p-8"> 
     <PropertyHeader
  onAdd={() => {
    setSelectedProperty(null);
    setOpenForm(true);
  }}
  onOpenFeatures={() => setOpenFeatures(true)}
  onExport={() => exportExcel("properties", EXPORT_COLUMNS, filteredProperties)}
/>

      <PropertyToolbar
    search={search}
    setSearch={setSearch}

    type={type}
    setType={setType}

    status={status}
    setStatus={setStatus}

    location={location}
    setLocation={setLocation}

    categories={categories}
    locations={locations}
/>

    <PropertyTable
  properties={filteredProperties}
  onPreview={(property) => {
    setPreviewProperty(property);
  }}
        onEdit={(property) => {
          setSelectedProperty(property);
          setOpenForm(true);
        }}
       onDelete={can(PERMISSIONS.propertiesDelete) && (async (id) => {

  const result = await Swal.fire({

    title: t("حذف العقار؟"),

    text: t("لن تستطيع استرجاعه بعد الحذف"),

    icon: "warning",

    showCancelButton: true,

    confirmButtonText: t("حذف"),

    cancelButtonText: t("إلغاء"),

    confirmButtonColor: "#DC2626",

    cancelButtonColor: "#6B7280",

  });

  if (!result.isConfirmed) return;

  try {

    await deleteProperty(id);

    successToast(t("تم حذف العقار بنجاح"));

    loadProperties();

  } catch (error) {

    errorToast(
      error.response?.data?.message ||
      t("حدث خطأ أثناء حذف العقار")
    );

  }

})}
       onStatusChange={async (id, status) => {

  try {

    await changePropertyStatus(id, status);

    successToast(t("تم تحديث حالة العقار"));

    loadProperties();

  } catch (error) {

    errorToast(
      error.response?.data?.message ||
      t("تعذر تحديث الحالة")
    );

    console.error(error);

  }

}}
      />
       <FeatureManager
    open={openFeatures}
    onClose={() => setOpenFeatures(false)}
/>

      {openForm && (
       <PropertyForm
  property={selectedProperty}
  loadProperties={loadProperties}
  onClose={() => {
    setOpenForm(false);
    setSelectedProperty(null);
  }}
/>

      )}
      {previewProperty && (
  <PropertyPreviewModal
    property={previewProperty}
    onClose={() => setPreviewProperty(null)}
  />
)}
    </div>
  );
}

export default Properties;