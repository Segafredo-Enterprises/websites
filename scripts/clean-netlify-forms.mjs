// Run with: NETLIFY_AUTH_TOKEN=... node scripts/clean-netlify-forms.mjs [--dry-run]
// Deletes contact-form messages stored on Netlify (verified and spam), as promised in the privacy policies:
// the messages also reach the mailbox by email, so Netlify does not need to keep them.
// Verified messages are kept KEEP_DAYS days, so one is never deleted before its email has arrived.
// Spam gets no email, so it is kept SPAM_KEEP_DAYS days: time to spot a real message caught by the filter.
// Sites: every Netlify site the token can see whose address is one of the sites in content/<site>/settings.yml.
import fs from "node:fs";
import yaml from "js-yaml";

const KEEP_DAYS = 7;
const SPAM_KEEP_DAYS = 30;
const token = process.env.NETLIFY_AUTH_TOKEN;
const dryRun = process.argv.includes("--dry-run");
if (!token) {
  console.log("NETLIFY_AUTH_TOKEN is not set: nothing to do. See docs/launch-checklist.md.");
  process.exit(0);
}

const api = async (path, method = "GET") => {
  const res = await fetch(`https://api.netlify.com/api/v1${path}`, { method, headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  return method === "GET" ? res.json() : null;
};
const all = async (path) => {
  const out = [];
  for (let page = 1; ; page++) {
    const items = await api(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
    out.push(...items);
    if (items.length < 100) return out;
  }
};

const hosts = fs.readdirSync("content", { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(`content/${d.name}/settings.yml`))
  .map((d) => new URL(yaml.load(fs.readFileSync(`content/${d.name}/settings.yml`, "utf8")).url).hostname.replace(/^www\./, ""));
const sites = (await all("/sites")).filter((s) => hosts.includes(String(s.custom_domain || "").replace(/^www\./, "")));
if (!sites.length) throw new Error(`No Netlify site found for ${hosts.join(", ")}`);

let deleted = 0;
for (const site of sites) {
  for (const form of await api(`/sites/${site.id}/forms`)) {
    for (const state of ["verified", "spam"]) {
      const cutoff = Date.now() - (state === "spam" ? SPAM_KEEP_DAYS : KEEP_DAYS) * 86400000;
      const old = (await all(`/forms/${form.id}/submissions?state=${state}`)).filter((s) => Date.parse(s.created_at) < cutoff);
      for (const s of old) if (!dryRun) await api(`/submissions/${s.id}`, "DELETE");
      if (old.length) console.log(`${site.custom_domain} · ${form.name} · ${state}: ${old.length} ${dryRun ? "to delete" : "deleted"}`);
      deleted += old.length;
    }
  }
}
console.log(`${deleted} submissions ${dryRun ? "to delete" : "deleted"} (messages older than ${KEEP_DAYS} days, spam older than ${SPAM_KEEP_DAYS}).`);
