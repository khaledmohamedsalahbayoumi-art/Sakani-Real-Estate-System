import React, { useEffect, useState } from "react";

import PropertyHeader from "../components/properties/PropertyHeader";
import PropertyToolbar from "../components/properties/PropertyToolbar";
import PropertyTable from "../components/properties/PropertyTable";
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
import { t } from "../i18n";
function Properties() {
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
  } catch (error) {
    errorToast(t("تعذر تحميل الأقسام"));
  }
};

const loadLocations = async () => {
  try {
    const data = await getLocations();
    setLocations(data);
  } catch (error) {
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
    const matchSearch = property.title
      .toLowerCase()
      .includes(search.toLowerCase());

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
       onDelete={async (id) => {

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

}}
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