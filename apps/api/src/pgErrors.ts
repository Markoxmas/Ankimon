export function getPgErrorCode(err: unknown): string | null {
  if (!err || typeof err !== "object") {
    return null;
  }

  const direct = "code" in err ? (err as { code: unknown }).code : undefined;
  if (typeof direct === "string") {
    return direct;
  }

  const cause =
    "cause" in err ? (err as { cause: unknown }).cause : undefined;
  if (cause && typeof cause === "object" && "code" in cause) {
    const code = (cause as { code: unknown }).code;
    return typeof code === "string" ? code : null;
  }

  return null;
}