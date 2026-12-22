// Google Sheet als back-up in de cloud, twee kanten op.
// Tabblad "App" bevat de volledige gegevens, daar leest de app uit terug.
// Tabblad "Logboek" is een leesbare lijst van al je sets en wordt elke keer opnieuw geschreven.
import { naarBestand, uitBestand, voegSamen, nieuwId } from './opslag.js';

const LS = { client: 'ft_google_client_id', sheet: 'ft_spreadsheet_id', token: 'ft_access_token', tot: 'ft_token_expires_at', state: 'ft2_oauth_state' };
// Openbaar kenmerk van de app bij Google, geen geheim.
const CLIENT = '113516803135-1flcjf29keeho4he8o66mjp8bsafjbr7.apps.googleusercontent.com';
const SCOPE = 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file';
const TITEL = 'Fitness_Tracker_Vin';
const API = 'https://sheets.googleapis.com/v4/spreadsheets';
const STUK = 40000; // tekens per cel, Google staat er 50.000 toe

const pak = (k) => localStorage.getItem(LS[k]) || '';
export const sheetId = () => pak('sheet');
export const sheetUrl = () => (sheetId() ? 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(sheetId()) + '/edit' : '');
export const verbonden = () => !!pak('token') && Date.now() < Number(pak('tot')) - 60000;
const wisToken = () => { localStorage.removeItem(LS.token); localStorage.removeItem(LS.tot); };

export function verbind() {
  const state = nieuwId();
  localStorage.setItem(LS.state, state);
  location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: pak('client') || CLIENT, redirect_uri: location.origin + location.pathname, response_type: 'token', scope: SCOPE,
    include_granted_scopes: 'true', state, ...(sheetId() ? {} : { prompt: 'consent' }),
  });
}
// Vangt het antwoord van Google op. Geeft 'ok', een foutmelding, of niks als er geen antwoord was.
export function vangAntwoord() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (!p.has('access_token') && !p.has('error')) return '';
  history.replaceState(null, '', location.pathname + location.search);
  const verwacht = pak('state');
  localStorage.removeItem(LS.state);
  if (p.has('error')) return 'Google gaf geen toegang.';
  if (!verwacht || p.get('state') !== verwacht) return 'De koppeling is afgebroken. Probeer het opnieuw.';
  localStorage.setItem(LS.token, p.get('access_token'));
  localStorage.setItem(LS.tot, String(Date.now() + (parseInt(p.get('expires_in'), 10) || 3600) * 1000));
  return 'ok';
}
export async function verbreek() {
  const t = pak('token');
  wisToken();
  if (t) { try { await fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(t), { method: 'POST' }); } catch (e) { /* al verlopen of offline */ } }
}

async function vraag(url, body, methode) {
  const res = await fetch(url, { method: methode || (body ? 'POST' : 'GET'), headers: { Authorization: 'Bearer ' + pak('token'), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (res.status === 401) { wisToken(); throw new Error('Je verbinding met Google is verlopen. Verbind opnieuw.'); }
  if (!res.ok) { const f = new Error('Google gaf fout ' + res.status + '.'); f.status = res.status; throw f; }
  return res.json();
}
async function zoekOfMaak() {
  const q = encodeURIComponent(`name='${TITEL}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`);
  const r = await vraag('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id)');
  const id = r.files && r.files.length ? r.files[0].id : (await vraag(API, { properties: { title: TITEL }, sheets: [{ properties: { title: 'Logboek' } }] })).spreadsheetId;
  localStorage.setItem(LS.sheet, id);
  return id;
}
async function tabbladen(id) {
  const r = await vraag(`${API}/${id}?fields=sheets.properties.title`);
  return r.sheets.map((s) => s.properties.title);
}

// Leest, voegt samen en schrijft terug. Geeft de nieuwe staat.
export async function synchroniseer(staat, regels) {
  let id = sheetId() || (await zoekOfMaak()), tabs;
  try { tabs = await tabbladen(id); } catch (e) {
    if (e.status !== 404 && e.status !== 403) throw e;
    id = await zoekOfMaak(); tabs = await tabbladen(id); // de sheet was weggegooid
  }
  const nieuw = ['App', 'Logboek'].filter((t) => !tabs.includes(t));
  if (nieuw.length) await vraag(`${API}/${id}:batchUpdate`, { requests: nieuw.map((title) => ({ addSheet: { properties: { title } } })) });

  let samen = { staat, erbij: 0 };
  if (tabs.includes('App')) {
    const rijen = (await vraag(`${API}/${id}/values/App!A1:A500?majorDimension=COLUMNS`)).values;
    const cel = rijen && rijen[0] ? rijen[0] : [], n = Number(cel[0]);
    if (cel.length) {
      if (!Number.isInteger(n) || cel.length < n + 1) throw new Error('Het tabblad App in je sheet is beschadigd. Er is niks overschreven.');
      samen = voegSamen(staat, uitBestand(cel.slice(1, n + 1).join('')));
    }
  }
  const data = naarBestand(samen.staat), stukken = [];
  for (let i = 0; i < data.length; i += STUK) stukken.push([data.slice(i, i + STUK)]);
  await vraag(`${API}/${id}/values/App!A1:A${stukken.length + 1}?valueInputOption=RAW`, { values: [[String(stukken.length)], ...stukken] }, 'PUT');
  await vraag(`${API}/${id}/values/Logboek!A1:Z:clear`, {});
  await vraag(`${API}/${id}/values/Logboek!A1:I1:append?valueInputOption=RAW&insertDataOption=OVERWRITE`, { values: regels(samen.staat) });
  return samen;
}
