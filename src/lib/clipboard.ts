// Copy text with a fallback for browsers where the async clipboard is blocked.
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // fall through to the legacy path
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function leadMessage(d: {
  name: string;
  phone: string;
  business: string;
  city: string;
  service: string;
  budget?: string;
  message?: string;
}): string {
  return [
    "New website enquiry — weDev Studio",
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    `Business: ${d.business}`,
    `City: ${d.city}`,
    `Needs: ${d.service}`,
    d.budget ? `Budget: ${d.budget}` : "",
    d.message ? `Message: ${d.message}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
