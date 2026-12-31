import api from "./api";

/**
 * Follow-up calls shared by both kinds of customer requests.
 * @param {"reservations"|"need-requests"} path
 */
export const createLeadService = (path) => ({
  getAssignees: async () => (await api.get(`/${path}/assignees`)).data,
  update: async (id, changes) => (await api.put(`/${path}/${id}`, changes)).data.data,
  getNotes: async (id) => (await api.get(`/${path}/${id}/notes`)).data,
  addNote: async (id, body) => (await api.post(`/${path}/${id}/notes`, { body })).data.data,
});

export const reservationLeads = createLeadService("reservations");
export const needRequestLeads = createLeadService("need-requests");

export const getMatchingProperties = async (needRequestId) =>
  (await api.get(`/need-requests/${needRequestId}/matches`)).data;

export const getMatchingRequests = async (propertyId) =>
  (await api.get(`/need-requests/for-property/${propertyId}`)).data;
