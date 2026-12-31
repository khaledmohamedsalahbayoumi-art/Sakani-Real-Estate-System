import api from "./api";

/** @param {Record<string, string>} fields @param {File[]} images */
export const submitProperty = async (fields, images) => {
  const data = new FormData();
  Object.entries(fields).forEach(([key, value]) => value !== "" && data.append(key, value));
  images.forEach((image) => data.append("images[]", image));
  const response = await api.post("/property-submissions", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};
