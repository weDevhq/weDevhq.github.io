// Per-route head tags without a dependency (§2 allows no extra libs). SPA caveat:
// crawlers that run JS get the right tags; static-HTML OG is out of scope until SSG.

const BASE = "weDev Studio";

function setMeta(prop: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${prop}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("property", prop);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function useSEO(title: string, description: string) {
  // Home already spells the full title; don't stamp "— weDev Studio" twice
  const full = title.includes(BASE) ? title : `${title} — ${BASE}`;
  document.title = full;
  let desc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!desc) {
    desc = document.createElement("meta");
    desc.setAttribute("name", "description");
    document.head.appendChild(desc);
  }
  desc.setAttribute("content", description);
  setMeta("og:title", full);
  setMeta("og:description", description);
}
