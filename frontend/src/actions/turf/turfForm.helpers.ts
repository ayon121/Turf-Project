import "server-only";

// Shared by createTurf and updateTurf: read the form fields once.
// "values" go back to the form on errors, so the owner does not lose what they typed.
export const readTurfForm = (formData: FormData) => {
  const fields = ["name", "description", "location", "address", "sportType", "pricePerHour", "openingHour", "closingHour", "images"];
  const values: Record<string, string> = {};
  for (const field of fields) {
    values[field] = String(formData.get(field) ?? "");
  }
  return values;
};
