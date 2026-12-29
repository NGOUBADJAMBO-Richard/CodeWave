/**
 * Réception des formulaires du site M.G.N CodeWave (contact, partenariat, candidature, newsletter).
 * À déployer comme application Web Google Apps Script : voir README.md dans ce dossier.
 *
 * Aucun mot de passe : le script s'exécute dans le compte Google qui le déploie et n'écrit
 * qu'à ce compte. Aucun e-mail n'est envoyé au visiteur, pour ne pas servir de relais à spam.
 */

var MAX_PER_EMAIL_PER_HOUR = 3;
var MAX_PER_DAY = 60; // Gmail gratuit autorise 100 destinataires par jour via Apps Script.
var MIN_FILL_MS = 3000;
var EMAIL_PATTERN = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/;

// Seuls ces champs sont lus, dans cet ordre : [nom, libellé, longueur maximale, obligatoire].
var FORMS = {
  contact: {
    tag: "Devis",
    title: "Nouvelle demande de devis",
    detail: "project",
    fields: [
      ["name", "Nom", 120, true],
      ["email", "E-mail", 160, true],
      ["phone", "Téléphone / WhatsApp", 40],
      ["company", "Entreprise", 160],
      ["project", "Type de projet", 120, true],
      ["deadline", "Échéance", 80],
      ["budget", "Budget indicatif", 80],
      ["message", "Projet", 5000, true],
    ],
  },
  partnership: {
    tag: "Partenariat",
    title: "Nouvelle demande de partenariat",
    detail: "partner_type",
    fields: [
      ["name", "Nom", 120, true],
      ["company", "Entreprise", 160, true],
      ["role", "Poste", 120],
      ["email", "E-mail", 160, true],
      ["phone", "Téléphone / WhatsApp", 40, true],
      ["city", "Ville", 80],
      ["partner_type", "Type de partenariat", 120, true],
      ["sector", "Secteur d'activité", 160, true],
      ["message", "Proposition et attentes", 5000, true],
      ["size", "Taille de l'entreprise", 80],
      ["experience", "Années d'expérience", 40],
      ["website", "Site web / LinkedIn", 300],
      ["clients", "Clients ou projets ciblés", 1000],
      ["partners", "Partenaires techniques actuels", 1000],
    ],
  },
  application: {
    tag: "Candidature",
    title: "Nouvelle candidature",
    detail: "position",
    fields: [
      ["position", "Poste", 160, true],
      ["name", "Nom", 120, true],
      ["email", "E-mail", 160, true],
      ["phone", "Téléphone / WhatsApp", 40, true],
      ["cv_link", "CV, LinkedIn ou portfolio", 300],
      ["message", "Motivation", 5000, true],
    ],
  },
  newsletter: {
    tag: "Newsletter",
    title: "Nouvelle inscription à la newsletter",
    detail: "email",
    fields: [["email", "E-mail", 160, true]],
  },
};

function doPost(e) {
  try {
    var params = (e && e.parameter) || {};
    // Champ invisible rempli : c'est un robot. On répond « ok » sans rien envoyer.
    if (params._gotcha) return reply({ ok: true });
    if (!(Number(params._elapsed) >= MIN_FILL_MS)) return reply({ ok: false, error: "too_fast" });

    var form = Object.prototype.hasOwnProperty.call(FORMS, params.form_type) ? FORMS[params.form_type] : null;
    if (!form) return reply({ ok: false, error: "invalid" });
    var data = readFields(form, params);
    if (!data) return reply({ ok: false, error: "invalid" });
    if (!takeQuota(data.email)) return reply({ ok: false, error: "rate_limited" });

    MailApp.sendEmail(buildMail(form, data));
    return reply({ ok: true });
  } catch (error) {
    // Détail dans le journal Apps Script seulement, jamais dans la réponse ; pas de donnée personnelle.
    console.error("Formulaire non transmis : " + error);
    return reply({ ok: false, error: "server" });
  }
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

// Renvoie les champs validés, ou null si l'un d'eux est manquant, trop long ou mal formé.
function readFields(form, params) {
  var data = {};
  for (var i = 0; i < form.fields.length; i++) {
    var field = form.fields[i];
    var value = String(params[field[0]] || "").trim();
    if (value.length > field[2] || (field[3] && !value)) return null;
    data[field[0]] = value;
  }
  return EMAIL_PATTERN.test(data.email) ? data : null;
}

// Limite par adresse (1 h) et plafond quotidien, sous verrou pour que deux envois simultanés comptent.
function takeQuota(email) {
  var lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    var cache = CacheService.getScriptCache();
    var key = "mail:" + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email.toLowerCase()));
    var used = Number(cache.get(key) || 0);
    var props = PropertiesService.getScriptProperties();
    var today = Utilities.formatDate(new Date(), "Africa/Libreville", "yyyy-MM-dd");
    var day = (props.getProperty("day") || "").split("|");
    var sentToday = day[0] === today ? Number(day[1]) : 0;
    if (used >= MAX_PER_EMAIL_PER_HOUR || sentToday >= MAX_PER_DAY) return false;
    cache.put(key, String(used + 1), 3600);
    props.setProperty("day", today + "|" + (sentToday + 1));
    return true;
  } finally {
    lock.releaseLock();
  }
}

function buildMail(form, data) {
  var date = Utilities.formatDate(new Date(), "Africa/Libreville", "dd/MM/yyyy 'à' HH:mm");
  var filled = form.fields.filter(function (f) { return data[f[0]]; });
  var rows = filled.map(function (f) {
    return '<tr><td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;vertical-align:top;width:34%">' + escapeHtml(f[1]) +
      '</td><td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;line-height:1.55">' +
      escapeHtml(data[f[0]]).replace(/\r?\n/g, "<br>") + "</td></tr>";
  }).join("");
  var who = data.name ? data.name + " — " + data[form.detail] : data.email;
  return {
    to: Session.getEffectiveUser().getEmail(),
    replyTo: data.email,
    name: "Site M.G.N CodeWave",
    subject: oneLine("[Site · " + form.tag + "] " + who).slice(0, 180),
    body: form.title + " (" + date + ")\n\n" +
      filled.map(function (f) { return f[1] + " : " + data[f[0]]; }).join("\n") +
      "\n\nRépondre à cet e-mail écrit directement à " + data.email + ".",
    htmlBody: '<div style="max-width:640px;margin:0 auto;font-family:Arial,sans-serif">' +
      '<div style="background:#0A1F44;color:#ffffff;padding:18px 20px;border-radius:8px 8px 0 0"><strong style="font-size:17px">' + escapeHtml(form.title) +
      '</strong><br><span style="font-size:13px;color:#cbd5e1">Reçue le ' + date + "</span></div>" +
      '<table role="presentation" style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0">' + rows + "</table>" +
      '<p style="font-size:13px;color:#475569;padding:0 4px">Répondre à cet e-mail écrit directement à ' + escapeHtml(data.email) + ".</p></div>",
  };
}

function oneLine(text) {
  return text.replace(/[\r\n\t]+/g, " ");
}

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** À lancer une fois depuis l'éditeur : accorde les autorisations et envoie un e-mail d'essai. */
function envoyerUnEssai() {
  MailApp.sendEmail(buildMail(FORMS.contact, {
    name: "Essai", email: Session.getEffectiveUser().getEmail(), project: "Test du formulaire", message: "Si vous lisez ceci, l'envoi fonctionne.",
  }));
}
