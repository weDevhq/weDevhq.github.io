// Local check of the real Function handlers with in-memory fakes (no Deno, no cloud).
// Not part of the publication package.
import { application } from "../functions/routes.mjs";

class BackendError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

const tables = { jobs: [], applications: [], leads: [] };

class Query {
  constructor(table) {
    this.table = table;
    this.op = "select";
    this.filters = [];
    this.ordering = null;
    this.lim = null;
    this.countExact = false;
    this.payload = null;
    this.returning = false;
    this.cols = "*";
  }
  select(cols, opts) {
    if (this.op === "select") {
      this.cols = cols;
      this.countExact = opts?.count === "exact";
    } else {
      this.returning = true;
      this.cols = cols;
    }
    return this;
  }
  insert(rows) {
    this.op = "insert";
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }
  update(patch) {
    this.op = "update";
    this.payload = patch;
    return this;
  }
  eq(col, val) {
    this.filters.push([col, val]);
    return this;
  }
  order(col, opts) {
    this.ordering = [col, opts?.ascending !== false];
    return this;
  }
  limit(n) {
    this.lim = n;
    return this;
  }
  match(row) {
    return this.filters.every(([c, v]) => row[c] === v);
  }
  pick(row) {
    if (!this.returning && this.op !== "select") return [];
    if (this.cols === "*") return { ...row };
    const out = {};
    for (const c of this.cols.split(",")) out[c] = row[c];
    return out;
  }
  run() {
    const t = tables[this.table];
    if (!t) throw new Error("unknown table " + this.table);
    try {
      if (this.op === "insert") {
        for (const row of this.payload) {
          if (this.table === "jobs" && t.some((r) => r.id === row.id || r.slug === row.slug)) {
            return { data: null, error: { code: "23505", status: 409 } };
          }
          t.push({ ...row });
        }
        return { data: this.payload.map((r) => ({ ...r })), error: null };
      }
      let rows = t.filter((r) => this.match(r));
      if (this.op === "update") {
        for (const r of rows) Object.assign(r, this.payload);
        return { data: rows.map((r) => this.pick(r)), error: null };
      }
      if (this.ordering) {
        const [col, asc] = this.ordering;
        rows = [...rows].sort((a, b) => (a[col] < b[col] ? -1 : a[col] > b[col] ? 1 : 0) * (asc ? 1 : -1));
      }
      if (this.lim) rows = rows.slice(0, this.lim);
      const result = { data: rows.map((r) => this.pick(r)), error: null };
      if (this.countExact) result.count = this.filters.length || this.ordering ? rows.length : t.length;
      return result;
    } catch (e) {
      return { data: null, error: { code: "fake_db_error", status: 500, message: String(e) } };
    }
  }
  then(res, rej) {
    try {
      res(this.run());
    } catch (e) {
      rej(e);
    }
  }
}

const db = { from: (t) => new Query(t) };

const storageOps = [];
const storage = {
  async upload(path, bytes, opts) {
    storageOps.push(["upload", path, bytes.byteLength, opts?.contentType]);
    return { path };
  },
  async remove(paths) {
    storageOps.push(["remove", ...paths]);
    return {};
  },
  async createSignedUrl(path, ttl) {
    storageOps.push(["sign", path, ttl]);
    return { signedUrl: "/storage/v1/object/sign/" + path };
  },
};

const ADMIN = "test-token-1234567890";
const handle = application({ db, storage, adminToken: ADMIN, BackendError });
const ctx = (request) => ({ request });

let pass = 0;
let fail = 0;
function check(name, cond, extra = "") {
  if (cond) {
    pass++;
    console.log("  ok  " + name);
  } else {
    fail++;
    console.log("FAIL  " + name + (extra ? " — " + extra : ""));
  }
}

const base = "https://site.test/functions/v1/app";

// health
{
  const res = await handle(ctx(new Request(base + "/api/health")));
  const body = await res.json();
  check("health 200", res.status === 200 && body.ok === true);
}
// unknown route
{
  const res = await handle(ctx(new Request(base + "/api/nope")));
  check("unknown route 404", res.status === 404);
}
// jobs list seeds
{
  const res = await handle(ctx(new Request(base + "/api/jobs")));
  const jobs = await res.json();
  check("jobs list 200 x4", res.status === 200 && jobs.length === 4, JSON.stringify(jobs).slice(0, 120));
  check("jobs ordered by id", jobs[0]?.id === 13 && jobs[3]?.id === 16);
  check("jobs fields only", Object.keys(jobs[0]).sort().join(",") === "about,id,location,salary_band,slug,team,title,type");
}
// jobs list again does not duplicate seed
{
  const res = await handle(ctx(new Request(base + "/api/jobs")));
  const jobs = await res.json();
  check("seed idempotent", jobs.length === 4);
}
// job detail
{
  const res = await handle(ctx(new Request(base + "/api/jobs/video-editor")));
  const job = await res.json();
  check("job detail 200", res.status === 200 && job.slug === "video-editor" && typeof job.responsibilities === "string");
  const missing = await handle(ctx(new Request(base + "/api/jobs/nope")));
  check("job detail 404", missing.status === 404);
}
// lead validation + create
{
  const badRes = await handle(
    ctx(
      new Request(base + "/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "A", phone: "123", business: "B", city: "C", service: "Premium" }),
      }),
    ),
  );
  const badBody = await badRes.json();
  check("lead bad phone 400", badRes.status === 400 && badBody.field === "phone", JSON.stringify(badBody));

  const okRes = await handle(
    ctx(
      new Request(base + "/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Rahul Sharma",
          phone: "9876543210",
          business: "Sharma Dental",
          city: "Indore",
          service: "Premium",
          budget: "25-40k",
          message: "Need a site this month",
        }),
      }),
    ),
  );
  const okBody = await okRes.json();
  check("lead created 201", okRes.status === 201 && okBody.status === "received", JSON.stringify(okBody));
  check("lead row stored", tables.leads.length === 1 && tables.leads[0].status === "new");
}
// application multipart
{
  const form = new FormData();
  form.append("job_id", "13");
  form.append("name", "Priya Verma");
  form.append("phone", "9876501234");
  form.append("email", "priya@example.com");
  form.append("city", "Pune");
  form.append("portfolio", "https://github.com/priya");
  form.append("experience_years", "2");
  form.append("note", "Built three React dashboards");
  form.append("cv", new File([new Uint8Array(1024).fill(65)], "priya-cv.pdf", { type: "application/pdf" }));

  const res = await handle(ctx(new Request(base + "/api/applications", { method: "POST", body: form })));
  const body = await res.json();
  check("application 201", res.status === 201 && body.status === "received", JSON.stringify(body));
  const row = tables.applications[0];
  check("application row complete", tables.applications.length === 1 && row.job_id === 13 && row.email === "priya@example.com");
  check("cv uploaded to storage", storageOps.some((o) => o[0] === "upload" && o[1].startsWith("cvs/") && o[3] === "application/pdf"));
  check("cv path stored on row", typeof row.cv_path === "string" && row.cv_path.startsWith("cvs/"));
}
// application rejects wrong file type
{
  const form = new FormData();
  form.append("job_id", "13");
  form.append("name", "Test User");
  form.append("phone", "9876500000");
  form.append("email", "t@example.com");
  form.append("city", "Pune");
  form.append("experience_years", "1");
  form.append("cv", new File(["x"], "virus.exe", { type: "application/octet-stream" }));
  const res = await handle(ctx(new Request(base + "/api/applications", { method: "POST", body: form })));
  check("bad cv type 415", res.status === 415);
}
// admin gate
{
  const noToken = await handle(ctx(new Request(base + "/api/admin/leads")));
  check("admin no token 401", noToken.status === 401);
  const wrong = await handle(ctx(new Request(base + "/api/admin/leads", { headers: { "x-admin-token": "nope" } })));
  check("admin wrong token 401", wrong.status === 401);
}
// admin data + status + cv link
{
  const apps = await handle(ctx(new Request(base + "/api/admin/applications", { headers: { "x-admin-token": ADMIN } })));
  const appRows = await apps.json();
  check("admin applications list", apps.status === 200 && appRows.length === 1 && appRows[0].name === "Priya Verma");

  const filtered = await handle(
    ctx(new Request(base + "/api/admin/applications?job=video-editor", { headers: { "x-admin-token": ADMIN } })),
  );
  check("admin job filter excludes", (await filtered.json()).length === 0);

  const leads = await handle(ctx(new Request(base + "/api/admin/leads", { headers: { "x-admin-token": ADMIN } })));
  check("admin leads list", leads.status === 200 && (await leads.json()).length === 1);

  const leadId = tables.leads[0].id;
  const upd = await handle(
    ctx(
      new Request(base + "/api/admin/status", {
        method: "POST",
        headers: { "x-admin-token": ADMIN, "content-type": "application/json" },
        body: JSON.stringify({ kind: "lead", id: leadId, status: "contacted" }),
      }),
    ),
  );
  check("status update 204", upd.status === 204);
  check("status persisted", tables.leads[0].status === "contacted");

  const badStatus = await handle(
    ctx(
      new Request(base + "/api/admin/status", {
        method: "POST",
        headers: { "x-admin-token": ADMIN, "content-type": "application/json" },
        body: JSON.stringify({ kind: "lead", id: leadId, status: "bogus" }),
      }),
    ),
  );
  check("bad status 400", badStatus.status === 400);

  const appRow = tables.applications[0];
  const cv = await handle(
    ctx(new Request(base + "/api/admin/applications/" + appRow.id + "/cv", { headers: { "x-admin-token": ADMIN } })),
  );
  const cvBody = await cv.json();
  check("cv signed url", cv.status === 200 && typeof cvBody.url === "string" && cvBody.url.includes("sign"));
}
// admin unconfigured
{
  const bare = application({ db, storage, adminToken: "", BackendError });
  const res = await bare(ctx(new Request(base + "/api/admin/leads")));
  check("admin unconfigured 503", res.status === 503);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
