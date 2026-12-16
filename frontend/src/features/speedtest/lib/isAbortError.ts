// isAbortError.ts tells a deliberate stop apart from a real failure.
export const isAbortError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "name" in error &&
  error.name === "AbortError";
