import api from "./api";

export const venueService = {
  create: (data) => api.post("/venues", data),
  getAll: () => api.get("/venues"),
  getById: (id) => api.get(`/venues/${id}`),
  update: (id, data) => api.put(`/venues/${id}`, data),
  delete: (id) => api.delete(`/venues/${id}`),
};

export const concertService = {
  create: (data) => api.post("/concerts", data),
  getAll: () => api.get("/concerts"),
  getById: (id) => api.get(`/concerts/${id}`),
  update: (id, data) => api.put(`/concerts/${id}`, data),
  delete: (id) => api.delete(`/concerts/${id}`),
};

export const ticketService = {
  create: (data) => api.post("/tickets", data),
  getAll: () => api.get("/tickets"),
  getById: (id) => api.get(`/tickets/${id}`),
  update: (id, data) => api.put(`/tickets/${id}`, data),
  delete: (id) => api.delete(`/tickets/${id}`),
};

export const userService = {
  getAll: () => api.get("/admin/users"),
};

export const bookingService = {
  getAll: () => api.get("/bookings/admin"),
  export: () => api.get("/export/bookings", { responseType: "blob" }),
};
