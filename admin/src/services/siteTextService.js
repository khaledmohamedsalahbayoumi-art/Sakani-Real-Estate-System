import api from "./api";

/** @returns {Promise<Record<string, {ar: string|null, en: string|null}>>} */
export const getSiteTexts = async () => {
  const response = await api.get("/site-texts");
  return response.data?.data || {};
};

/**
 * @param {{key: string, ar: string, en: string}[]} texts empty ar+en = back to built-in text
 * @returns {Promise<Record<string, {ar: string|null, en: string|null}>>}
 */
export const saveSiteTexts = async (texts) => {
  const response = await api.put("/site-texts", { texts });
  return response.data?.data || {};
};
