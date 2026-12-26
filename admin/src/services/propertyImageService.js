import api from "./api";

export const uploadPropertyImage = async (propertyId, imageUrl, imagePublicId) => {
  if (imageUrl instanceof File) {
    const formData = new FormData();
    formData.append("property_id", propertyId);
    formData.append("image", imageUrl);
    const response = await api.post("/property-images", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  }

  const response = await api.post("/property-images", {
    property_id: propertyId,
    image_url: imageUrl,
    image_public_id: imagePublicId,
  });

  return response.data;
};

export const deletePropertyImage = async (id) => {
  const response = await api.delete(`/property-images/${id}`);
  return response.data;
};