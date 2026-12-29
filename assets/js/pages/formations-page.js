// ==================== FORMATIONS PAGE (CodeWave Academy) ====================
// Chargé uniquement par formations.html, après content-formations.js.

// Seule la formation de 9 mois est ouverte : les autres affichent « À venir », sans prix ni inscription.
function comingSoonBadge(lang) {
  return `<span class="badge badge-blue">${lang === "en" ? "Coming soon" : "À venir"}</span>`;
}

function formationMeta(item, lang) {
  if (item.hours) return `${item.hours} h`;
  if (item.maxParticipants) return lang === "en" ? `Up to ${item.maxParticipants} people` : `Jusqu'à ${item.maxParticipants} personnes`;
  return lang === "en" ? "Built with you" : "Construit avec vous";
}

function renderFormationCard(item, lang) {
  const title = item.code ? `${item.code} — ${item.title[lang]}` : item.title[lang];
  return `
          <article class="card p-6 flex flex-col reveal">
            <p class="text-xs uppercase tracking-wider mb-2" style="color:var(--muted)">${formationMeta(item, lang)}</p>
            <h4 class="font-display font-700 text-lg mb-2" style="color:var(--fg)">${title}</h4>
            ${item.summary ? `<p class="text-sm mb-4" style="color:var(--muted)">${item.summary[lang]}</p>` : ""}
            <p class="mt-auto">${comingSoonBadge(lang)}</p>
          </article>`;
}

function renderAcademyProgramBlock(lang) {
  const p = academyProgram;
  const facts =
    lang === "en"
      ? [`${p.hours} hours over ${p.weeks} weeks`, `${p.sessionsPerWeek} sessions a week, 100% online`, `${p.practiceShare}% hands-on`]
      : [`${p.hours} heures sur ${p.weeks} semaines`, `${p.sessionsPerWeek} séances par semaine, 100 % en ligne`, `${p.practiceShare} % de pratique`];
  const optionPrice = (o) => `${o.installments ? `${o.installments} × ` : ""}${formatXAF(o.installmentAmount || o.amount, lang)} XAF`;
  const link = (path, cls, text) =>
    `<a href="${ACADEMY_PLATFORM_URL}${path}" target="_blank" rel="noopener noreferrer" class="${cls} w-full justify-center text-center text-sm">${text}</a>`;

  return `
    <section class="card p-6 md:p-10 mb-16 reveal" style="border-top:3px solid var(--primary)" aria-labelledby="academy-program-title">
      <div class="grid lg:grid-cols-2 gap-10">
        <div>
          <p class="section-label mb-3">${lang === "en" ? "Enrolment open" : "Inscriptions ouvertes"}</p>
          <h2 id="academy-program-title" class="font-display font-700 leading-tight mb-4" style="font-size:clamp(1.8rem,3.5vw,2.6rem); color:var(--fg)">${p.title[lang]}</h2>
          <p class="mb-6" style="color:var(--muted)">${p.summary[lang]}</p>
          <ul class="space-y-2 mb-6">
            ${facts.map((f) => `<li class="flex items-center gap-2 text-sm" style="color:var(--fg)"><span aria-hidden="true" style="color:var(--primary-fg)">✓</span>${f}</li>`).join("")}
          </ul>
          <p class="text-sm" style="color:var(--muted)">${p.outcome[lang]}</p>
        </div>
        <div>
          <h3 class="font-display font-700 text-lg mb-4" style="color:var(--fg)">${lang === "en" ? "Pricing" : "Tarifs"}</h3>
          <ul class="space-y-3 mb-6">
            ${p.pricingOptions
              .map(
                (o) => `
            <li class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 p-4" style="border:${o.highlight ? "2px solid var(--primary)" : "1px solid var(--border)"}">
              <span class="text-sm" style="color:var(--fg)">${o.label[lang]}</span>
              <span class="font-display font-700 text-lg" style="color:var(--primary-fg);white-space:nowrap">${optionPrice(o)}</span>
            </li>`,
              )
              .join("")}
          </ul>
          <div class="space-y-3">
            ${link("inscription", "btn-primary", lang === "en" ? "Request enrolment" : "Demander mon inscription")}
            ${link("#programme", "btn-outline", lang === "en" ? "See the full programme" : "Voir le programme complet")}
          </div>
        </div>
      </div>
    </section>`;
}

function renderBootcampBlock(lang) {
  const b = bootcampMern;
  const hours = composedHours(b);
  const facts =
    lang === "en"
      ? [`${hours} hours over ${b.weeks} weeks`, `${b.maxLearners} learners maximum`, `${b.practiceShare}% hands-on`, `${b.projectsCount} portfolio projects`]
      : [`${hours} heures sur ${b.weeks} semaines`, `${b.maxLearners} apprenants maximum`, `${b.practiceShare} % de pratique`, `${b.projectsCount} projets pour votre portfolio`];
  return `
      <section class="card p-6 md:p-8 mb-14 reveal" aria-labelledby="bootcamp-title">
        <p class="mb-4">${comingSoonBadge(lang)}</p>
        <h3 id="bootcamp-title" class="font-display font-700 text-xl mb-2" style="color:var(--fg)">${b.title[lang]}</h3>
        <p class="text-sm mb-4" style="color:var(--muted)">${b.summary[lang]}</p>
        <p class="text-sm" style="color:var(--fg)">${facts.join(" · ")}</p>
      </section>`;
}

function renderCatalogGroups(lang) {
  return formationGroups
    .map((group) => {
      const items = formationsCatalog.filter((f) => f.group === group.id);
      return `
      <section class="mb-14" aria-labelledby="group-${group.id}">
        <h3 id="group-${group.id}" class="font-display font-700 text-xl mb-6" style="color:var(--fg)">${group.title[lang]}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${items.map((item) => renderFormationCard(item, lang)).join("")}
        </div>
      </section>`;
    })
    .join("");
}

function renderSubscriptions(lang) {
  return `
    <section class="mb-16" aria-labelledby="subscriptions-title">
      ${sectionHead({
        index: "02",
        label: lang === "en" ? "Subscriptions" : "Abonnements",
        title: lang === "en" ? "Learn at your own pace" : "Apprenez à votre rythme",
        id: "subscriptions-title",
      })}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        ${subscriptionPlans
          .map(
            (plan) => `
        <article class="card p-6 flex flex-col reveal">
          <h3 class="font-display font-700 text-lg mb-2" style="color:var(--fg)">${plan.title[lang]}</h3>
          <p class="text-sm mb-4" style="color:var(--muted)">${plan.summary[lang]}</p>
          <p class="mt-auto">${comingSoonBadge(lang)}</p>
        </article>`,
          )
          .join("")}
      </div>
    </section>`;
}

function renderAcademyFaq(lang) {
  return `
    <section class="mb-16" aria-labelledby="faq-title">
      ${sectionHead({
        index: "03",
        label: "FAQ",
        title: lang === "en" ? "Frequently asked questions" : "Questions fréquentes",
        id: "faq-title",
      })}
      <div class="space-y-3">
        ${academyFaq
          .map(
            (item) => `
        <details class="card p-5">
          <summary class="font-display font-700 cursor-pointer" style="color:var(--fg)">${item.q[lang]}</summary>
          <p class="text-sm mt-3" style="color:var(--muted)">${item.a[lang]}</p>
        </details>`,
          )
          .join("")}
      </div>
    </section>`;
}

function renderFormations() {
  const lang = state.lang;
  return `
  <div class="page pb-16">
    ${renderPageHero({ label: academyUI.label[lang], title: academyUI.title[lang], sub: academyUI.sub[lang], path: "academy", facts: [
      [`${academyProgram.hours} h`, lang === "en" ? "of training" : "de formation"],
      [`${academyProgram.months} ${lang === "en" ? "months" : "mois"}`, lang === "en" ? "to become an app developer" : "pour devenir développeur d'applications"],
      [`${academyProgram.practiceShare} %`, lang === "en" ? "hands-on practice" : "de pratique"],
    ], actions: `<a href="${ACADEMY_PLATFORM_URL}" target="_blank" rel="noopener noreferrer" class="btn-primary">${lang === "en" ? "Go to the platform" : "Accéder à la plateforme"}</a>
          <a href="#catalogue" class="btn-outline">${lang === "en" ? "Upcoming courses" : "Formations à venir"}</a>` })}

    <div class="max-w-6xl mx-auto px-4 md:px-8">
      ${renderAcademyProgramBlock(lang)}

      <div id="catalogue" style="scroll-margin-top:6rem">
        ${sectionHead({
          index: "01",
          label: lang === "en" ? "Coming soon" : "À venir",
          title: lang === "en" ? "Our upcoming\ncourses" : "Nos prochaines\nformations",
          lead: lang === "en" ? "The bootcamp, modules, workshops and in-company training are not open yet." : "Le bootcamp, les modules, les ateliers et les formations en entreprise ne sont pas encore ouverts.",
        })}
        ${renderBootcampBlock(lang)}
        ${renderCatalogGroups(lang)}
      </div>

      ${renderSubscriptions(lang)}
      ${renderAcademyFaq(lang)}
    </div>
  </div>`;
}
