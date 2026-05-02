export function normalizePhone(rawPhone: string): string {
  const trimmed = rawPhone.trim();
  const digits = trimmed.replace(/\D/g, "");

  if (!digits) {
    return trimmed;
  }

  if (digits.startsWith("54")) {
    return `+${digits}`;
  }

  return `+54${digits}`;
}

export function detectWhatsapp(urlOrPhone: string): boolean {
  const value = urlOrPhone.toLowerCase();

  return (
    value.includes("whatsapp") ||
    value.includes("wa.me") ||
    value.includes("api.whatsapp.com")
  );
}
