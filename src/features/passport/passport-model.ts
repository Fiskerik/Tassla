import type { OwnedDog } from '../../data/app-data';
import type { HealthHistoryRecord, HealthWeightRecord } from '../../data/workspace-data';
import { formatDogAge } from '../onboarding/dog';

export const PASSPORT_HEALTH_ROW_LIMIT = 50;

export interface PassportSelection {
  readonly profile: boolean;
  readonly latestWeight: boolean;
  readonly healthHistory: boolean;
}

export interface PassportSnapshot {
  readonly createdOn: string;
  readonly selected: PassportSelection;
  readonly dog: Readonly<{ name: string; breed: string; birthDate: string; ageLabel: string }> | null;
  /** Local Tassla artwork used as a labelled fallback; never a user/dog photo. */
  readonly showIllustration: boolean;
  readonly latestWeight: Readonly<{ occurredOn: string; weightKg: number }> | null;
  readonly healthHistory: readonly Readonly<{
    type: 'Vaccination' | 'Veterinärbesök';
    occurredOn: string;
    note: string | null;
  }>[];
  readonly healthHistoryCapped: boolean;
}

export function createPassportSnapshot(input: {
  dog: OwnedDog;
  breedName: string | null;
  weights: readonly HealthWeightRecord[];
  performedHistory: readonly HealthHistoryRecord[];
  selection: PassportSelection;
  createdOn: string;
}): PassportSnapshot {
  const selected = Object.freeze({ ...input.selection });
  const dog = input.selection.profile && input.breedName
    ? Object.freeze({
      name: input.dog.name,
      breed: input.breedName,
      birthDate: input.dog.birth_date,
      ageLabel: formatPassportDogAge(input.dog.birth_date, input.createdOn, input.dog.age_display_unit ?? 'weeks'),
    })
    : null;
  const latestWeight = input.selection.latestWeight
    ? [...input.weights]
      .sort((a, b) => b.occurred_on.localeCompare(a.occurred_on) || b.id.localeCompare(a.id))
      .slice(0, 1)
      .map(({ occurred_on, weight_kg }) => Object.freeze({ occurredOn: occurred_on, weightKg: weight_kg }))[0] ?? null
    : null;
  const sortedHistory = [...input.performedHistory]
    .filter((row) => row.event_type === 'vaccination' || row.event_type === 'vet_visit')
    .sort((a, b) => b.occurred_on.localeCompare(a.occurred_on) || b.id.localeCompare(a.id));
  const limitedHistory = input.selection.healthHistory ? sortedHistory.slice(0, PASSPORT_HEALTH_ROW_LIMIT) : [];
  const healthHistory = Object.freeze(limitedHistory.map((row) => Object.freeze({
    type: row.event_type === 'vaccination' ? 'Vaccination' as const : 'Veterinärbesök' as const,
    occurredOn: row.occurred_on,
    note: row.description,
  })));

  return Object.freeze({
    createdOn: input.createdOn,
    selected,
    dog,
    showIllustration: Boolean(input.selection.profile && dog),
    latestWeight,
    healthHistory,
    healthHistoryCapped: input.selection.healthHistory && sortedHistory.length > PASSPORT_HEALTH_ROW_LIMIT,
  });
}

function formatPassportDogAge(birthDate: string, createdOn: string, unit: OwnedDog['age_display_unit']): string {
  try {
    return formatDogAge(birthDate, createdOn, unit);
  } catch {
    return 'Kan inte beräknas';
  }
}

const TASSLA_ILLUSTRATION = `<svg class="tassla-illustration" viewBox="0 0 120 120" role="img" aria-label="Tassla-illustration">
  <circle cx="60" cy="60" r="54" fill="#E8F1EB"/>
  <g fill="#186A4D">
    <ellipse cx="33" cy="55" rx="8" ry="11" transform="rotate(-25 33 55)"/>
    <ellipse cx="49" cy="40" rx="9" ry="12" transform="rotate(-13 49 40)"/>
    <ellipse cx="71" cy="40" rx="9" ry="12" transform="rotate(13 71 40)"/>
    <ellipse cx="87" cy="55" rx="8" ry="11" transform="rotate(25 87 55)"/>
    <path d="M60 57c10 0 13 9 20 15 8 7 6 20-5 21-6 1-9-4-15-4s-9 5-15 4c-11-1-13-14-5-21 7-6 10-15 20-15Z"/>
  </g>
</svg>`;

export function escapePassportHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      default: return '&#39;';
    }
  });
}

export function renderPassportHtml(snapshot: PassportSnapshot): string {
  const sections: string[] = [];
  if (snapshot.selected.profile) {
    sections.push(`<section class="profile-section"><div class="section-heading"><h2>Hundprofil</h2></div>${snapshot.dog
      ? `<div class="profile-layout">${snapshot.showIllustration ? `<div class="illustration-wrap">${TASSLA_ILLUSTRATION}<span>Tassla-illustration</span></div>` : ''}<dl><div><dt>Namn</dt><dd>${escapePassportHtml(snapshot.dog.name)}</dd></div><div><dt>Ras</dt><dd>${escapePassportHtml(snapshot.dog.breed)}</dd></div><div><dt>Ålder</dt><dd>${escapePassportHtml(snapshot.dog.ageLabel)}</dd></div><div><dt>Född</dt><dd>${escapePassportHtml(snapshot.dog.birthDate)}</dd></div></dl></div>`
      : '<p>Hunduppgifter saknas.</p>'}</section>`);
  }
  if (snapshot.selected.latestWeight) {
    const value = snapshot.latestWeight
      ? `<p class="weight-value"><strong>${escapePassportHtml(snapshot.latestWeight.weightKg.toLocaleString('sv-SE', { maximumFractionDigits: 3 }))} kg</strong><span>Registrerad ${escapePassportHtml(snapshot.latestWeight.occurredOn)}</span></p>`
      : '<p>Ingen vikt har registrerats.</p>';
    sections.push(`<section class="weight-section"><div class="section-heading"><h2>Vikt</h2></div>${value}<p class="note">Senast sparade vikt. Ägarregistrerad uppgift.</p></section>`);
  }
  if (snapshot.selected.healthHistory) {
    const rows = snapshot.healthHistory.length === 0
      ? '<p>Ingen utförd hälsopost finns bland de inlästa uppgifterna.</p>'
      : `<table><thead><tr><th scope="col">Datum</th><th scope="col">Händelse</th><th scope="col">Anteckning</th></tr></thead><tbody>${snapshot.healthHistory.map((row) => `<tr><td>${escapePassportHtml(row.occurredOn)}</td><td>${escapePassportHtml(row.type)}</td><td>${escapePassportHtml(row.note || 'Ingen anteckning har lagts till.')}</td></tr>`).join('')}</tbody></table>`;
    sections.push(`<section class="history-section"><div class="section-heading"><h2>Hälsa</h2></div><p class="section-intro">Utförda vaccinationer och veterinärbesök, med senaste händelsen först.</p>${rows}<p class="note">Ägarregistrerade uppgifter. Högst 50 senast inlästa poster visas; äldre uppgifter kan saknas.</p></section>`);
  }
  if (sections.length === 0) sections.push('<p>Inga avsnitt är valda.</p>');
  const reportTitle = snapshot.selected.profile && snapshot.dog
    ? `Tassla-pass · ${escapePassportHtml(snapshot.dog.name)}`
    : 'Tassla-pass';
  return `<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${reportTitle}</title><style>
@page{size:A4;margin:16mm 17mm 18mm}
*{box-sizing:border-box}
html{background:#f5f0e5}
body{font-family:Arial,Helvetica,sans-serif;color:#20392e;background:#fff;margin:0 auto;max-width:210mm;padding:0 0 22px;line-height:1.5;font-size:10.5pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.masthead{background:#203f32;color:#fff;padding:22px 26px 20px;border-bottom:5px solid #e8bd54}
.brand{display:flex;align-items:center;gap:9px;color:#f5d276;font-size:9pt;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase}
.masthead h1{font-family:Georgia,'Times New Roman',serif;font-size:28pt;line-height:1.1;margin:13px 0 5px;color:#fff;font-weight:600;overflow-wrap:anywhere}
.document-meta{display:flex;justify-content:space-between;gap:20px;padding:10px 26px;border-bottom:1px solid #e5e3db;color:#596b5f;font-size:8.5pt}
.report-body{padding:9px 26px 0}
section{margin:14px 0 16px;break-inside:avoid}
h2{font-family:Georgia,'Times New Roman',serif;font-size:17pt;line-height:1.2;color:#234b39;margin:0}
.section-heading{display:flex;align-items:center;gap:10px;margin-bottom:11px;padding-bottom:8px;border-bottom:1px solid #dfe6dc}
.profile-layout{display:flex;align-items:center;gap:18px}
.illustration-wrap{flex:0 0 105px;display:grid;justify-items:center;gap:4px;padding:8px;border-radius:12px;background:#f1f5ee;color:#526b58;font-size:7pt;text-align:center}
.tassla-illustration{width:78px;height:78px}
.profile-layout dl{display:grid;grid-template-columns:1fr 1fr;gap:12px 24px;flex:1;margin:0}
.profile-layout dt{color:#607166;font-size:8pt}
.profile-layout dd{margin:2px 0 0;color:#20392e;font-weight:bold;font-size:10.5pt;overflow-wrap:anywhere}
.weight-section{padding:15px 17px;border-radius:12px;background:#eef5ef;break-inside:avoid}
.weight-section .section-heading{border-color:#d4e4d7}
.weight-value{display:flex;align-items:baseline;gap:14px;margin:0}
.weight-value strong{color:#216b4b;font-size:23pt;line-height:1.1}
.weight-value>span{color:#435b4c;font-size:9pt}
.note{margin:9px 0 0;color:#68776c;font-size:8pt}
.section-intro{margin:0 0 10px;color:#56685c;font-size:9pt}
table{width:100%;border-collapse:collapse;font-size:8.5pt;table-layout:fixed}
thead{display:table-header-group}
th{text-align:left;padding:8px 7px;background:#eaf1e9;color:#294a37;font-size:8pt}
td{padding:8px 7px;border-bottom:1px solid #e5e9e2;vertical-align:top;overflow-wrap:anywhere;white-space:pre-wrap}
th:first-child,td:first-child{width:25%}
th:nth-child(2),td:nth-child(2){width:27%}
tbody tr{break-inside:avoid;page-break-inside:avoid}
footer{margin:20px 26px 0;padding-top:11px;border-top:1px solid #e1e6df;color:#657369;font-size:8pt}
.footer-title{display:block;color:#385542;font-weight:bold;margin-bottom:3px}
@media print{html,body{background:#fff}
body{max-width:none;padding-bottom:0}
.masthead{break-after:avoid}
.report-body{padding-top:4px}
section{break-inside:auto}
.profile-section,.weight-section{break-inside:avoid}
tr{break-inside:avoid;page-break-inside:avoid}
footer{break-inside:avoid;margin-top:12px}
}
@media screen{body{margin:28px auto;box-shadow:0 8px 30px #1c30271a;min-height:297mm}
}
</style></head><body><header class="masthead"><div class="brand">Tassla · Hundens vardag</div><h1>${reportTitle}</h1></header><div class="document-meta"><span>Skapad ${escapePassportHtml(snapshot.createdOn)}</span><span>Sammanställd från valda avsnitt</span></div><main class="report-body">${sections.join('')}</main><footer><span class="footer-title">Om uppgifterna</span>Uppgifterna är registrerade av hundägaren och återger bara valda, sparade poster. Tassla-pass är ingen officiell journal, legitimation eller vaccinationshandling.</footer></body></html>`;
}
