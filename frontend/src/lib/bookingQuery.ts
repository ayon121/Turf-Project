// Reads ?status= and ?page= from the URL for the booking and payment lists. Other params are ignored.
export const readBookingQuery = (params: Record<string, string | string[] | undefined>) => {
  const query: Record<string, string> = { limit: "10" };
  if (typeof params.status === "string" && params.status) query.status = params.status;
  if (typeof params.page === "string" && params.page) query.page = params.page;
  return query;
};
