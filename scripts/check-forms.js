// Contrôle de docs/formulaires/Code.gs avec de faux services Google : aucun e-mail n'est envoyé.
// Usage : npm run check:forms   (Node.js, aucune dépendance)
"use strict";

const assert = require("assert");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const SCRIPT = fs.readFileSync(path.join(ROOT, "docs/formulaires/Code.gs"), "utf8");
const PAGES = ["main-pages.js", "extended-pages.js"].map((f) => fs.readFileSync(path.join(ROOT, "assets/js/pages", f), "utf8")).join("\n");

function load() {
  const sent = [];
  const cache = {};
  const props = {};
  const context = vm.createContext({
    console: { error() {} },
    MailApp: { sendEmail: (mail) => sent.push(mail) },
    Session: { getEffectiveUser: () => ({ getEmail: () => "owner@example.com" }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (text) => ({ setMimeType: () => JSON.parse(text) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] ?? null, put: (k, v) => { cache[k] = v; } }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v; } }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: "sha256" },
      computeDigest: (_, text) => crypto.createHash("sha256").update(text).digest(),
      base64EncodeWebSafe: (bytes) => bytes.toString("base64url"),
      formatDate: () => "2026-01-01",
    },
  });
  vm.runInContext(SCRIPT, context);
  return { sent, forms: context.FORMS, post: (parameter) => context.doPost({ parameter }) };
}

const contact = { form_type: "contact", _elapsed: "9000", name: "Awa", email: "awa@example.com", project: "Site vitrine", message: "Bonjour\nMerci" };

{
  const { sent, post } = load();
  assert.strictEqual(post(contact).ok, true);
  assert.strictEqual(sent[0].to, "owner@example.com");
  assert.strictEqual(sent[0].replyTo, "awa@example.com");
  assert.strictEqual(sent[0].subject, "[Site · Devis] Awa — Site vitrine");
  assert.ok(sent[0].htmlBody.includes("Bonjour<br>Merci"));
}
{
  const { sent, post } = load();
  post({ ...contact, name: "<img src=x>\r\nBcc: a@b.co" });
  assert.ok(!sent[0].htmlBody.includes("<img"), "HTML du visiteur échappé");
  assert.ok(!/[\r\n]/.test(sent[0].subject), "objet sur une ligne");
}
{
  const { sent, post } = load();
  assert.strictEqual(post({ ...contact, _gotcha: "x" }).ok, true);
  for (const bad of [
    { _elapsed: "200" }, { _elapsed: "" }, { form_type: "autre" }, { form_type: "constructor" },
    { email: "awa@example.com,b@example.com" }, { email: "awa" }, { name: " " }, { message: "x".repeat(5001) },
  ]) assert.strictEqual(post({ ...contact, ...bad }).ok, false, JSON.stringify(bad).slice(0, 60));
  assert.strictEqual(sent.length, 0, "aucun e-mail pour un envoi refusé");
}
{
  const { sent, post } = load();
  for (let i = 0; i < 4; i += 1) post(contact);
  assert.strictEqual(sent.length, 3, "limite par adresse");
  for (let i = 0; i < 80; i += 1) post({ ...contact, email: `v${i}@example.com` });
  assert.strictEqual(sent.length, 60, "plafond quotidien");
}
{
  const { sent, post } = load();
  const application = { form_type: "application", _elapsed: "9000", position: "Développeur Backend (CDI)", name: "Awa", email: "awa@example.com", phone: "+241", message: "Motivée" };
  assert.strictEqual(post(application).ok, true);
  assert.strictEqual(sent[0].subject, "[Site · Candidature] Awa — Développeur Backend (CDI)");
  assert.strictEqual(post({ ...application, position: "" }).ok, false, "poste obligatoire");
}
{
  // Chaque champ attendu par le script existe dans le formulaire du site.
  const { forms } = load();
  for (const [type, form] of Object.entries(forms)) {
    assert.ok(PAGES.includes(`"${type}"`), `formulaire absent du site : ${type}`);
    for (const [name] of form.fields) assert.ok(new RegExp(`name(="|: ")${name}"`).test(PAGES), `champ absent du site : ${type}.${name}`);
  }
}
console.log("Formulaires : tous les contrôles sont passés.");
