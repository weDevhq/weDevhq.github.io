// weDev Studio — business routes, ported from the Express server.
// Dependencies are injected so local tests can run the real handlers.

const SEED_JOBS = [
  {
    id: 13,
    slug: "react-frontend-developer",
    title: "React + TypeScript Developer",
    team: "Engineering",
    type: "Full-time, remote",
    location: "India (Pune/Indore preferred)",
    salary_band: "\u20b925,000\u201345,000/mo",
    about:
      "You'll build the React + TypeScript pages of client sites \u2014 Vite, Tailwind, GSAP scroll animations. The final offer depends on the skill round and Anurag's approval.",
    responsibilities:
      "Component and page development\nResponsive layouts (375px first)\nGSAP + ScrollTrigger motion\nVerify your own builds and previews",
    requirements:
      "Real experience with React 18 + TypeScript in strict mode\nProduction pages built with Tailwind\nMobile-first discipline, accessibility basics\nPortfolio or GitHub links (your own work, not copies)",
    created_at: "2026-11-05T16:30:51.307Z",
  },
  {
    id: 14,
    slug: "wordpress-developer",
    title: "WordPress Developer",
    team: "Engineering",
    type: "Contract",
    location: "Remote",
    salary_band: "\u20b918,000\u201330,000/mo",
    about:
      "Small business sites: theme setup, page builders, speed fixes, rescue jobs. The final offer depends on the skill round and Anurag's approval.",
    responsibilities:
      "New WordPress site setup\nSpeed and security fixes on existing sites\nForm and Instagram DM integration\nClient handoff docs",
    requirements:
      "Work with WordPress themes and child themes\nPage builder experience (Elementor/Gutenberg)\nBasic PHP and hosting panel upkeep\n2-3 live sites to show",
    created_at: "2026-11-05T16:30:51.307Z",
  },
  {
    id: 15,
    slug: "client-success-officer",
    title: "Client Success & Sales",
    team: "Growth",
    type: "Full-time",
    location: "Indore/Pune (field)",
    salary_band: "\u20b915,000/mo + incentive",
    about:
      "Meet Indian business owners in person, run demos, follow up on WhatsApp, renew care plans. The final offer depends on the skill round and Anurag's approval.",
    responsibilities:
      "Visit local businesses and follow up on WhatsApp\nWalk owners through demo links on a call\nEnter requirement notes into the server/CRM\nChase care plan renewals",
    requirements:
      "Confident Hindi and English communication, comfort with field sales\nEase talking to small-business owners\nBasic Google Sheets/Docs\nOwn two-wheeler is a plus (preferred, not required)",
    created_at: "2026-11-05T16:30:51.307Z",
  },
  {
    id: 16,
    slug: "video-editor",
    title: "Reels & Film Editor",
    team: "Content",
    type: "Part-time",
    location: "Remote",
    salary_band: "\u20b912,000\u201320,000/mo",
    about:
      "Client reels, product videos, studio demo videos \u2014 short format for Indian social feeds. The final offer depends on the skill round and Anurag's approval.",
    responsibilities:
      "Reel/short editing (9:16)\nSubtitles + clean cuts\n2-3 variants per project\nOrganized archive of assets",
    requirements:
      "Mastery of one of Premiere/DaVinci/CapCut\n3-5 reels you edited yourself\nSound design basics\nWeekly delivery discipline",
    created_at: "2026-11-05T16:30:51.307Z",
  },
];

const PHONE = /^(?:\+91[-\s]?)?[6-9]\d{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SERVICES = ["Studio Site", "Premium", "Pilot", "Rescue", "Care", "Not sure yet"];
const APP_STATUSES = ["new", "review", "shortlist", "rejected", "hired"];
const LEAD_STATUSES = ["new", "contacted", "won", "lost"];
const CV_TYPES = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};
const MAX_CV_BYTES = 5 * 1024 * 1024;

export function application({ db, storage, adminToken, BackendError }) {
  const fail = (code, status) => {
    throw new BackendError(code, status);
  };
  const dataOf = (result) => {
    if (result?.error) fail(result.error.code || "db_error", result.error.status || 503);
    return result?.data ?? [];
  };
  const json = (body, init = {}) =>
    Response.json(body, {
      ...init,
      headers: { "cache-control": "no-store", ...(init.headers || {}) },
    });
  const bad = (field, message) => json({ field, message }, { status: 400 });
  const nowIso = () => new Date().toISOString();
  const str = (v) => (typeof v === "string" ? v.trim() : "");

  function safeEqual(a, b) {
    if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }

  async function ensureSeed() {
    const count = await db.from("jobs").select("id", { count: "exact" }).limit(1);
    if (count?.error) fail(count.error.code || "db_error", count.error.status || 503);
    if (Number.isSafeInteger(count.count) && count.count > 0) return;
    const seedRows = SEED_JOBS.map((j) => ({ ...j, open: true }));
    const inserted = await db.from("jobs").insert(seedRows);
    // A concurrent request may have seeded first; unique constraint wins, ignore it.
    if (inserted?.error && inserted.error.code !== "23505") {
      fail(inserted.error.code || "db_error", inserted.error.status || 503);
    }
  }

  async function readJson(request, maxBytes = 32 * 1024) {
    const type = request.headers.get("content-type") || "";
    if (!type.startsWith("application/json")) return { error: "body" };
    const reader = request.body?.getReader();
    if (!reader) return { error: "body" };
    let size = 0;
    const chunks = [];
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) {
          await reader.cancel();
          return { tooLarge: true };
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    try {
      return { value: JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) };
    } catch {
      return { error: "body" };
    }
  }

  function adminOk(request) {
    const given = request.headers.get("x-admin-token") || "";
    return adminToken ? safeEqual(given, adminToken) : false;
  }

  function adminGate(request) {
    if (!adminToken) return json({ error: "Admin is not configured on this server." }, { status: 503 });
    if (!adminOk(request)) return json({ error: "Admin token required (x-admin-token header)." }, { status: 401 });
    return null;
  }

  async function handleApply(request, ctx) {
    const declared = Number(request.headers.get("content-length") || 0);
    if (declared > MAX_CV_BYTES + 256 * 1024) {
      return json({ field: "cv", message: "The CV is larger than 5 MB." }, { status: 413 });
    }
    let form;
    try {
      form = await request.formData();
    } catch {
      return bad("body", "That request could not be read.");
    }
    const field = (name) => str(form.get(name));
    const name = field("name");
    const phone = field("phone");
    const email = field("email");
    const city = field("city");
    const portfolio = field("portfolio");
    const note = field("note");
    const jobIdRaw = field("job_id");
    const slug = field("slug");
    const experience = Number(form.get("experience_years"));

    if (!slug && !/^\d+$/.test(jobIdRaw)) return bad("job_id", "Kaunsi job ke liye apply kar rahe ho?");
    if (name.length < 1 || name.length > 100) return bad("name", "Your name is required");
    if (!PHONE.test(phone)) return bad("phone", "An Indian 10-digit mobile number, +91 optional");
    if (!EMAIL.test(email)) return bad("email", "A valid email address");
    if (city.length < 1 || city.length > 60) return bad("city", "Your city is required");
    if (portfolio.length > 300) return bad("portfolio", "Keep the portfolio link under 300 characters");
    if (!Number.isInteger(experience) || experience < 0 || experience > 50) {
      return bad("experience_years", "Experience should be between 0 and 50 years");
    }
    if (note.length > 3000) return bad("note", "Keep the note under 3,000 characters");

    const cv = form.get("cv");
    if (!cv || typeof cv === "string" || typeof cv.arrayBuffer !== "function") {
      return bad("cv", "Attach your CV (PDF/DOC/DOCX/JPG/PNG, max 5 MB).");
    }
    const fileName = str(cv.name) || "cv";
    const ext = "." + (fileName.split(".").pop() || "").toLowerCase();
    if (!CV_TYPES[ext]) {
      return json({ field: "cv", message: "Your CV must be a PDF, DOC, DOCX, JPG or PNG file." }, { status: 415 });
    }
    if (cv.size > MAX_CV_BYTES) {
      return json({ field: "cv", message: "The CV is larger than 5 MB." }, { status: 413 });
    }

    const jobQuery = db.from("jobs").select("id,slug").eq("open", true);
    const jobRows = dataOf(await (slug ? jobQuery.eq("slug", slug) : jobQuery.eq("id", Number(jobIdRaw))).limit(1));
    if (!jobRows.length) return bad("job_id", "That job is not available.");

    const id = crypto.randomUUID();
    const objectPath = `cvs/${id}${ext}`;
    const bytes = new Uint8Array(await cv.arrayBuffer());
    try {
      const uploaded = await storage.upload(objectPath, bytes, { contentType: CV_TYPES[ext], upsert: false });
      if (uploaded?.error) throw new Error(uploaded.error);
    } catch {
      return json({ error: "The CV could not be stored. Please try again." }, { status: 503 });
    }

    const inserted = await db.from("applications").insert({
      id,
      job_id: jobRows[0].id,
      name,
      phone,
      email,
      city,
      portfolio,
      experience_years: experience,
      note,
      cv_path: objectPath,
      cv_original_name: fileName,
      status: "new",
      created_at: nowIso(),
    });
    if (inserted?.error) {
      try {
        await storage.remove([objectPath]);
      } catch {
        // orphaned object, harmless — the row was never created
      }
      fail(inserted.error.code || "db_error", inserted.error.status || 503);
    }
    return json({ id, status: "received" }, { status: 201 });
  }

  async function handleLead(request) {
    const parsed = await readJson(request);
    if (parsed.tooLarge) return json({ field: "body", message: "That request was too large." }, { status: 413 });
    if (parsed.error) return bad(parsed.error, "That request could not be read.");
    const body = parsed.value || {};
    const name = str(body.name);
    const phone = str(body.phone);
    const business = str(body.business);
    const city = str(body.city);
    const service = str(body.service);
    const budget = str(body.budget);
    const message = str(body.message);

    if (name.length < 1 || name.length > 100) return bad("name", "Your name is required");
    if (!PHONE.test(phone)) return bad("phone", "An Indian 10-digit mobile number, +91 optional");
    if (business.length < 1 || business.length > 120) return bad("business", "The business name is required");
    if (city.length < 1 || city.length > 60) return bad("city", "Your city is required");
    if (!SERVICES.includes(service)) {
      return bad("service", "Pick one of these: " + SERVICES.join(" / "));
    }
    if (budget.length > 100) return bad("budget", "Keep the budget under 100 characters");
    if (message.length > 3000) return bad("message", "Keep the message under 3,000 characters");

    const id = crypto.randomUUID();
    const inserted = await db.from("leads").insert({
      id,
      name,
      phone,
      business,
      city,
      service,
      budget,
      message,
      status: "new",
      created_at: nowIso(),
    });
    if (inserted?.error) fail(inserted.error.code || "db_error", inserted.error.status || 503);
    return json({ id, status: "received" }, { status: 201 });
  }

  return async (ctx) => {
    const request = ctx.request;
    const pathname = new URL(request.url).pathname;
    const match = pathname.match(/^\/(?:functions\/v1\/)?(?:app|app-d[0-9a-f]{32})(\/.*)?$/);
    if (!match) return json({ error: "Not found." }, { status: 404 });
    const path = match[1] || "/";
    const method = request.method;

    try {
      if (path === "/api/health" && method === "GET") {
        return json({ ok: true, time: nowIso() });
      }

      if (path === "/api/jobs" && method === "GET") {
        await ensureSeed();
        const jobs = dataOf(
          await db
            .from("jobs")
            .select("id,slug,title,team,type,location,salary_band,about")
            .eq("open", true)
            .order("id", { ascending: true }),
        );
        return json(jobs);
      }

      const jobMatch = path.match(/^\/api\/jobs\/([^/]+)$/);
      if (jobMatch && method === "GET") {
        await ensureSeed();
        const slug = decodeURIComponent(jobMatch[1]);
        const found = dataOf(
          await db
            .from("jobs")
            .select(
              "id,slug,title,team,type,location,salary_band,about,responsibilities,requirements,open,created_at",
            )
            .eq("slug", slug)
            .eq("open", true)
            .limit(1),
        );
        if (!found.length) return json({ error: "That job is gone or already closed." }, { status: 404 });
        return json(found[0]);
      }

      if (path === "/api/applications" && method === "POST") return handleApply(request, ctx);
      if (path === "/api/leads" && method === "POST") return handleLead(request);

      if (path.startsWith("/api/admin/")) {
        const blocked = adminGate(request);
        if (blocked) return blocked;
      }

      if (path === "/api/admin/applications" && method === "GET") {
        const jobSlug = new URL(request.url).searchParams.get("job") || "";
        let jobId = null;
        if (jobSlug) {
          const rows = dataOf(await db.from("jobs").select("id").eq("slug", jobSlug).limit(1));
          if (!rows.length) return json([]);
          jobId = rows[0].id;
        }
        let query = db
          .from("applications")
          .select(
            "id,job_id,name,phone,email,city,portfolio,experience_years,note,cv_original_name,status,created_at",
          );
        if (jobId !== null) query = query.eq("job_id", jobId);
        return json(dataOf(await query.order("created_at", { ascending: false }).limit(200)));
      }

      if (path === "/api/admin/leads" && method === "GET") {
        return json(
          dataOf(
            await db
              .from("leads")
              .select("id,name,phone,business,city,service,budget,message,status,created_at")
              .order("created_at", { ascending: false })
              .limit(200),
          ),
        );
      }

      const cvMatch = path.match(/^\/api\/admin\/applications\/([0-9a-f-]{36})\/cv$/);
      if (cvMatch && method === "GET") {
        if (!UUID.test(cvMatch[1])) return json({ error: "Record not found." }, { status: 404 });
        const found = dataOf(
          await db.from("applications").select("id,cv_path").eq("id", cvMatch[1]).limit(1),
        );
        if (!found.length || !found[0].cv_path) return json({ error: "Record not found." }, { status: 404 });
        try {
          const signed = await storage.createSignedUrl(found[0].cv_path, 300);
          return json({ url: signed?.signedUrl });
        } catch {
          return json({ error: "The CV could not be opened right now." }, { status: 503 });
        }
      }

      if (path === "/api/admin/status" && method === "POST") {
        const parsed = await readJson(request);
        if (parsed.error) return bad(parsed.error, "That request could not be read.");
        const body = parsed.value || {};
        const kind = str(body.kind);
        const status = str(body.status);
        const id = str(body.id);
        if (kind !== "application" && kind !== "lead") return bad("kind", "kind must be application or lead");
        if (!UUID.test(id)) return bad("id", "That record id is not valid.");
        const allowed = kind === "application" ? APP_STATUSES : LEAD_STATUSES;
        if (!allowed.includes(status)) {
          return bad("status", `For ${kind} the status must be one of: ${allowed.join(", ")}`);
        }
        const table = kind === "application" ? "applications" : "leads";
        const updated = dataOf(await db.from(table).update({ status }).eq("id", id).select("id"));
        if (!updated.length) return json({ error: "Record not found." }, { status: 404 });
        return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
      }

      return json({ error: "Not found." }, { status: 404 });
    } catch (error) {
      if (error instanceof BackendError) throw error;
      throw new BackendError("internal_error", 500);
    }
  };
}
