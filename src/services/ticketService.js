import api from "./api";

export const getTicketsByConcert = async (concertId) => {
  const response = await api.get(`/tickets/concert/${concertId}`);
  return response.data;
};
