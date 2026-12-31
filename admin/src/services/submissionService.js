import api from "./api";

const PATH = "/property-submissions";

export const getSubmissions = async () => (await api.get(PATH)).data;

/** Photos are private: fetch them with the session, not as a plain <img> link. */
export const getSubmissionImage = async (id, index) =>
  (await api.get(`${PATH}/${id}/images/${index}`, { responseType: "blob" })).data;

export const approveSubmission = async (id, data) => (await api.post(`${PATH}/${id}/approve`, data)).data.data;

export const rejectSubmission = async (id) => (await api.post(`${PATH}/${id}/reject`)).data.data;

export const deleteSubmission = async (id) => {
  await api.delete(`${PATH}/${id}`);
};
