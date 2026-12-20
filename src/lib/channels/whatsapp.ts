/** Pakistani numbers to wa.me format: 0300-1234567, +92 300 1234567, 300 1234567 all become 923001234567. */
export function normalizePhone(phone: string | undefined): string {
  let d = (phone ?? "").replace(/\D/g, "");
  if (d.startsWith("0092")) d = d.slice(2);
  if (d.startsWith("92")) return d;
  if (d.startsWith("0")) return `92${d.slice(1)}`;
  if (d.length === 10 && d.startsWith("3")) return `92${d}`;
  return d;
}

export function whatsappLink(phone: string | undefined, text: string) {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(text)}`;
}
