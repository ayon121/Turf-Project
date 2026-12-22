import { ZodType } from "zod";

export type FieldErrors = Record<string, string>;

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; errors: FieldErrors };

// Runs a zod schema and turns the issues into { fieldName: "first error message" }.
// Used in the browser (instant feedback) and in server actions (never trust the browser).
export const zodValidator = <T>(payload: unknown, schema: ZodType<T>): ValidationResult<T> => {
  const result = schema.safeParse(payload);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message; // keep only the first message per field
  }
  return { success: false, errors };
};
