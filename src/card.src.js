/*
 * Tropical Weather Card for Home Assistant
 * https://github.com/mb26-dev/ha-tropical-weather
 * A weather card built for the tropics: monsoon, heat, cyclones, thunderstorms,
 * tides and what the weather means for your day. MIT License.
 */
const TWC_VERSION = "1.13.0";

/*__I18N__*/
let LANG = "en";
const INTL_LOCALE = { "zh-Hans": "zh-CN", "zh-Hant": "zh-TW" };
function resolveLang(l) {
  l = String(l || "en");
  if (I18N[l]) return l;
  const lo = l.toLowerCase();
  if (lo.startsWith("zh")) return /hant|tw|hk|mo/.test(lo) ? "zh-Hant" : "zh-Hans";
  if (lo === "tl") return "fil";
  const b = lo.split(/[-_]/)[0];
  return I18N[b] ? b : "en";
}
// T("group.key", {var}) - current language, English fallback, {name} placeholders
// values put into a translation are escaped; text that is already markup-safe (another translation) is wrapped in trusted()
class Trusted { constructor(v) { this.v = String(v); } }
const trusted = (v) => new Trusted(v);
function T(key, vars) {
  const get = (d) => key.split(".").reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), d);
  let v = get(I18N[LANG]);
  if (v === undefined) v = get(I18N.en);
  if (v === undefined) return key;
  if (vars) for (const k in vars) v = String(v).split("{" + k + "}").join(vars[k] instanceof Trusted ? vars[k].v : esc(vars[k]));
  return v;
}
const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

// solar elevation in degrees (NOAA low-precision formulas, good to ~0.5 deg)
function sunElevation(t, lat, lon) {
  const rad = Math.PI / 180, d = t / 86400000 - 10957.5;
  const g = (357.529 + 0.98560028 * d) * rad, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = (gmst * 15 + lon) * rad - ra;
  return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha)) / rad;
}
// global horizontal irradiance W/m2: Haurwitz clear sky, reduced by cloud cover (Kasten-Czeplak)
function irradiance(elev, cloudPct) {
  if (elev <= 0) return 0;
  const s = Math.sin(elev * Math.PI / 180);
  return 1098 * s * Math.exp(-0.057 / s) * (1 - 0.75 * Math.pow(clamp((cloudPct ?? 50) / 100, 0, 1), 3.4));
}
// sun-heated asphalt surface: rises with irradiance, cooled by wind
function asphaltTemp(air, g, wind) { return air + (0.033 * g) / (1 + (wind || 0) / 30); }
// Aedes biting activity 0..1 from sun elevation (deg) and, when given, the hour's weather.
// Peak (1.0) from sunrise to about 30 deg in the morning and from 30 deg down to sunset in the
// afternoon, moderate in full daylight (they bite in shade and indoors), low at night.
function mosquitoActivity(elev, rising, r) {
  let a = elev > 30 ? 0.45 : elev >= 0 ? 1 : elev >= -6 ? (rising ? 0.4 : 0.6) : 0.1;
  if (r) {
    if (r.temp != null && r.temp > 33) a *= 0.75;
    if (r.temp != null && r.temp < 20) a *= 0.4;
    if ((r.wind || 0) >= 15) a *= 0.6;
    if ((r.mm || 0) >= 2) a *= 0.4;
  }
  return a;
}

function num(v) { const n = parseFloat(v); return Number.isFinite(n) ? n : null; }
function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]); }
const ALERT_RANK = { minor: 1, moderate: 2, severe: 3, extreme: 4 };
function median(a) { const s = a.filter((x) => x !== null).sort((x, y) => x - y); if (!s.length) return null; const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// NOAA Heat Index (Rothfusz), input/output in °C
function heatIndex(tC, rh) {
  if (tC === null || rh === null) return null;
  const T = tC * 9 / 5 + 32;
  let hi = 0.5 * (T + 61 + (T - 68) * 1.2 + rh * 0.094);
  if (hi >= 80) {
    hi = -42.379 + 2.04901523 * T + 10.14333127 * rh - 0.22475541 * T * rh - 0.00683783 * T * T
      - 0.05481717 * rh * rh + 0.00122874 * T * T * rh + 0.00085282 * T * rh * rh - 0.00000199 * T * T * rh * rh;
    if (rh < 13 && T >= 80 && T <= 112) hi -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
    if (rh > 85 && T >= 80 && T <= 87) hi += ((rh - 85) / 10) * ((87 - T) / 5);
  }
  return (hi - 32) * 5 / 9;
}
// ---------- WBGT (wet bulb globe temperature) in the sun ----------
// Liljegren et al. (2008), "Modeling the wet bulb globe temperature using standard meteorological
// measurements", J. Occup. Environ. Hyg. 5(10):645-655, as implemented in the R package HeatStress
// (Casanueva et al. 2019, function wbgt.Liljegren, github.com/anacv/HeatStress):
//   WBGT = 0.7 Tnwb + 0.2 Tg + 0.1 Ta
//   Tg   (black globe, 50 mm): energy balance of radiation (sky, ground, direct and diffuse sun) and
//         convection around a sphere, solved for the globe temperature
//   Tnwb (natural wet bulb, 7 mm wick): evaporation against convection and radiation on a cylinder
// The balances are solved by bisection (both sides fall monotonically with the temperature).
// Inputs: Ta in °C, rh in %, wind in m/s at 2 m, solar global horizontal irradiance in W/m2,
// elev = sun elevation in degrees, pHpa = air pressure. fdir = direct share of the sunlight; when not
// given, the sunlight is limited and split as in Liljegren's code (clearness index s, exp(3 - 1.34 s - 1.65 / s)).
const WB_SIGMA = 5.6696e-8, WB_CP = 1003.5, WB_RAIR = 8314.34 / 28.97, WB_RATIO = WB_CP * 28.97 / 18.015, WB_PR = WB_CP / (WB_CP + 1.25 * WB_RAIR);
const wbEsat = (tk) => 1.004 * 6.1121 * Math.exp(17.502 * (tk - 273.15) / (tk - 32.18));
const wbVisc = (tk) => 0.0000026693 * Math.sqrt(28.97 * tk) / (3.617 * 3.617 * ((tk / 97 - 2.9) / 0.4 * -0.034 + 1.048));
const wbCond = (tk) => (WB_CP + 1.25 * WB_RAIR) * wbVisc(tk);
const wbDiff = (tk, p) => 0.000364 * Math.pow(tk / Math.sqrt(132 * 647.3), 2.334) * Math.pow(36.4 * 218, 1 / 3) * Math.pow(132 * 647.3, 5 / 12) * Math.sqrt(1 / 28.97 + 1 / 18.015) / (p / 1013.25) * 0.0001;
function wbRoot(f, lo, hi) {
  // root of f(x) = x with f falling: g(x) = f(x) - x changes sign once
  let glo = f(lo) - lo, ghi = f(hi) - hi;
  if (!Number.isFinite(glo) || !Number.isFinite(ghi)) return null;
  if (glo <= 0) return lo;
  if (ghi >= 0) return hi;
  for (let i = 0; i < 60 && hi - lo > 1e-5; i++) { const m = (lo + hi) / 2, g = f(m) - m; if (g > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function wbgtSun(ta, rh, wind, solar, elev, pHpa, fdir) {
  if (![ta, rh].every(Number.isFinite)) return null;
  const P = Number.isFinite(pHpa) && pHpa > 500 && pHpa < 1100 ? pHpa : 1010;
  const RH = clamp(rh, 1, 100) / 100, Tair = ta + 273.15;
  const u = Math.max(Number.isFinite(wind) ? wind : 0, 0.1);
  let S = Math.max(Number.isFinite(solar) ? solar : 0, 0);
  const e0 = Number.isFinite(elev) ? elev : -90;
  if (!Number.isFinite(fdir)) {
    // Liljegren: sunlight limited to 85 % of the top-of-atmosphere value (none with the sun below the
    // horizon, e.g. an hourly mean that still carries the last sun), direct share from the clearness index
    const toa = 1367 * Math.max(0, Math.sin(e0 * Math.PI / 180));
    const s = toa > 0 ? Math.min(S / toa, 0.85) : 0;
    S = s * toa;
    fdir = s > 0 ? clamp(Math.exp(3 - 1.34 * s - 1.65 / s), 0, 0.9) : 0;
  }
  let z = (90 - e0) * Math.PI / 180;
  if (z <= 0) z = 1e-10;
  if (S > 0 && z > 1.57) z = 1.57;
  if (S > 15 && z > 1.54) z = 1.54;
  if (S > 900 && z > 1.52) z = 1.52;
  if (S < 10 && z >= 1.57) S = 0;
  const cza = Math.cos(z);
  const eair = RH * wbEsat(Tair), emisAtm = 0.575 * Math.pow(eair, 0.143), Tsfc = Tair, ALB_SFC = 0.4;
  const rho = (tk) => P * 100 / (WB_RAIR * tk);
  // globe: emissivity 0.95, albedo 0.05, diameter 0.05 m
  const fg = (tg) => {
    const tr = 0.5 * (tg + Tair), Re = u * rho(tr) * 0.05 / wbVisc(tr);
    const h = (2 + 0.6 * Math.sqrt(Re) * Math.pow(WB_PR, 0.3333)) * wbCond(tr) / 0.05;
    const v = 0.5 * (emisAtm * Tair ** 4 + 0.999 * Tsfc ** 4) - h / (0.95 * WB_SIGMA) * (tg - Tair) + S / (2 * 0.95 * WB_SIGMA) * (1 - 0.05) * (fdir * (1 / (2 * cza) - 1) + 1 + ALB_SFC);
    return v > 0 ? Math.pow(v, 0.25) : 0;
  };
  // wick: emissivity 0.95, albedo 0.4, diameter 7 mm, length 25.4 mm
  const dw = 0.007, lw = 0.0254, Sc0 = wbVisc(Tair);
  const fw = (tw) => {
    const tr = 0.5 * (tw + Tair);
    const Fatm = WB_SIGMA * 0.95 * (0.5 * (emisAtm * Tair ** 4 + 0.999 * Tsfc ** 4) - tw ** 4) + (1 - 0.4) * S * ((1 - fdir) * (1 + 0.25 * dw / lw) + (Math.tan(z) / 3.1416 + 0.25 * dw / lw) * fdir + ALB_SFC);
    const Sc = Sc0 / (rho(Tair) * wbDiff(tr, P));
    const Re = u * rho(tw) * dw / wbVisc(tw);
    const h = 0.281 * Math.pow(Re, 0.6) * Math.pow(WB_PR, 0.44) * wbCond(tw) / dw;
    const ew = wbEsat(tw), evap = (313.15 - tw) / 30 * -71100 + 2407300;
    return Tair - evap / WB_RATIO * (ew - eair) / (P - ew) * Math.pow(WB_PR / Sc, 0.56) + Fatm / h;
  };
  const tg = wbRoot(fg, Tair - 10, Tair + 60);
  const td = Tair - 40;
  const tw = wbRoot(fw, td, Tair + 10);
  if (tg === null || tw === null) return null;
  const Tg = tg - 273.15, Tnwb = tw - 273.15;
  return { wbgt: 0.7 * Tnwb + 0.2 * Tg + 0.1 * ta, tg: Tg, tnwb: Tnwb };
}
// forecast wind is given for 10 m, the WBGT model wants 2 m: power law with the neutral exponent 0.15 (Liljegren)
const wind2m = (u10) => (Number.isFinite(u10) ? u10 * Math.pow(0.2, 0.15) : null);
// WBGT risk bands (°C) for training and work in the sun, after ACSM (Armstrong et al. 2007, Med Sci Sports Exerc
// 39(3):556-572) and ISO 7243 (reference value 28 °C for acclimatised people at moderate work)
const WBGT_BANDS = [[26, "wb_low", "#4caf50"], [28, "wb_caution", "#ffc107"], [30, "wb_high", "#ff9800"], [Infinity, "wb_extreme", "#f44336"]];
function wbgtBand(v) { return v === null || !Number.isFinite(v) ? null : WBGT_BANDS.find((b) => v < b[0]); }

// ---------- air quality ----------
// US EPA AQI categories [highest AQI of the band, text, colour]
const AQI_BANDS = [[50, "aq_good", "#4caf50"], [100, "aq_moderate", "#fdd835"], [150, "aq_usg", "#ff9800"], [200, "aq_unhealthy", "#f44336"], [300, "aq_very", "#ab47bc"], [Infinity, "aq_hazardous", "#c62855"]];
// PM2.5 breakpoints of the US EPA 2024 revision (ug/m3 -> AQI): [C low, C high, I low, I high]
const PM25_BP = [[0, 9.0, 0, 50], [9.1, 35.4, 51, 100], [35.5, 55.4, 101, 150], [55.5, 125.4, 151, 200], [125.5, 225.4, 201, 300], [225.5, 325.4, 301, 500]];
function pm25Aqi(c) {
  if (c === null || c === undefined || !Number.isFinite(c) || c < 0) return null;
  const x = Math.floor(c * 10 + 1e-9) / 10; // EPA truncates the concentration to one decimal
  for (const [cl, ch, il, ih] of PM25_BP) if (x <= ch) return Math.round(((ih - il) / (ch - cl)) * (Math.max(x, cl) - cl) + il);
  return 500; // beyond the index
}
// index into AQI_BANDS, null when there is no usable value
function aqiLevel(v) { return v === null || v === undefined || !Number.isFinite(v) || v < 0 ? null : AQI_BANDS.findIndex((b) => v <= b[0]); }

// ---------- sun protection ----------
// Minimal erythema dose per Fitzpatrick skin type I-VI in J/m2 (erythemally weighted; 100 J/m2 = 1 SED).
// Values from the lower part of the published ranges (I 150-300, II 250-400, III 300-500, IV 400-600, V 600-900,
// VI 900-1500 J/m2), type II = 250 J/m2 as given by the German Federal Office for Radiation Protection (BfS).
const SKIN_MED = [200, 250, 350, 450, 600, 1000];
const SKIN_ROMAN = ["I", "II", "III", "IV", "V", "VI"];
// UV index = 40 m2/W x erythemal irradiance (WHO), so 1 UVI = 0.025 W/m2. Minutes until the skin type's MED
// is reached on unprotected skin; null when there is no usable UV value or no real sunburn risk (UV below 0.5).
function burnMinutes(uvi, skin) {
  const med = SKIN_MED[(skin | 0) - 1];
  if (!med || uvi === null || uvi === undefined || !Number.isFinite(uvi) || uvi < 0.5) return null;
  return med / (uvi * 0.025 * 60);
}
// UV of the hourly forecast against the protection threshold (UV 3): rows [{t, uv}] from now on.
// Returns null without UV values, else {day: "today" | "tomorrow", from, until, nowIn, low}
// from / until = start of the first and end of the last hour at or above the threshold on that day.
function uvSafeTimes(rows, now, dayKey, limit = 3) {
  const withUv = rows.filter((r) => r.uv !== null && r.uv !== undefined && Number.isFinite(r.uv));
  if (!withUv.length) return null;
  const today = dayKey(now);
  const pick = (day) => withUv.filter((r) => (day === "today" ? dayKey(r.t) === today : dayKey(r.t) !== today) && r.uv >= limit);
  for (const day of ["today", "tomorrow"]) {
    const hi = pick(day);
    if (day === "tomorrow" && !withUv.some((r) => dayKey(r.t) !== today)) break;
    if (hi.length) {
      const nx = hi.filter((r, i) => i === 0 || dayKey(r.t) === dayKey(hi[0].t));
      return { day, from: nx[0].t, until: nx[nx.length - 1].t + 3600000, nowIn: nx[0].t <= now, low: false };
    }
  }
  return { day: "today", from: null, until: null, nowIn: false, low: true };
}
// ---------- units ----------
// Everything the card computes with is metric: °C, km/h, hPa, mm (rain rates mm/h), km, m.
// Values are converted on the way in from the unit the entity reports (unit_of_measurement, or the
// temperature_unit / wind_speed_unit / pressure_unit / precipitation_unit of a weather entity) and on
// the way out into the units the user picked (option units, default: the units of the weather entity).
const unitKey = (u) => String(u == null ? "" : u).trim().toLowerCase().replace(/\s+/g, "").replace("℉", "°f").replace("℃", "°c");
const UNIT_IN = {
  temp: (v, u) => (/f$/.test(u) ? (v - 32) * 5 / 9 : u === "k" ? v - 273.15 : v),
  speed: (v, u) => v * ({ "m/s": 3.6, mph: 1.609344, kn: 1.852, kt: 1.852, knots: 1.852, "ft/s": 1.09728, "km/h": 1, kmh: 1, kph: 1 }[u] ?? 1),
  press: (v, u) => v * ({ inhg: 33.8639, mmhg: 1.333224, psi: 68.94757, kpa: 10, pa: 0.01, cbar: 10, mbar: 1, hpa: 1 }[u] ?? 1),
  // rain amounts and rain rates: in, in/h, in/d, cm ... -> mm, mm/h
  rain: (v, u) => v * (/^in/.test(u) ? 25.4 : /^cm/.test(u) ? 10 : 1),
  dist: (v, u) => v * ({ mi: 1.609344, nmi: 1.852, m: 0.001, ft: 0.0003048, yd: 0.0009144, km: 1 }[u] ?? 1),
  height: (v, u) => v * ({ ft: 0.3048, in: 0.0254, cm: 0.01, mm: 0.001, yd: 0.9144, m: 1 }[u] ?? 1),
};
// value in the given unit -> metric; unknown units are taken as metric
function toMetric(kind, v, unit) {
  const n = typeof v === "number" ? v : num(v);
  if (n === null || !Number.isFinite(n)) return null;
  return UNIT_IN[kind] ? UNIT_IN[kind](n, unitKey(unit)) : n;
}
// metric -> display unit
const UNIT_OUT = {
  temp: { "°F": (v) => v * 9 / 5 + 32 },
  speed: { mph: (v) => v / 1.609344, "m/s": (v) => v / 3.6, kn: (v) => v / 1.852 },
  press: { inHg: (v) => v / 33.8639, mmHg: (v) => v / 1.333224 },
  rain: { in: (v) => v / 25.4 },
  dist: { mi: (v) => v / 1.609344 },
  height: { ft: (v) => v / 0.3048 },
};
// decimals per display unit: [plain value, rain rate / small difference]
const UNIT_DEC = { "°C": 0, "°F": 0, "km/h": 0, mph: 0, "m/s": 1, kn: 0, hPa: 0, mbar: 0, inHg: 2, mmHg: 0, mm: 1, in: 2, km: 0, mi: 0, m: 1, ft: 1 };
// weather entity attributes and forecast fields with the unit attribute they follow
const WX_FIELDS = { temperature: ["temp", "temperature_unit"], templow: ["temp", "temperature_unit"], apparent_temperature: ["temp", "temperature_unit"], dew_point: ["temp", "temperature_unit"],
  wind_speed: ["speed", "wind_speed_unit"], wind_gust_speed: ["speed", "wind_speed_unit"], pressure: ["press", "pressure_unit"], precipitation: ["rain", "precipitation_unit"], visibility: ["dist", "visibility_unit"] };
// a copy of a weather entity's attributes or of a forecast entry in metric units (units = the entity's attributes)
function wxMetric(obj, units) {
  if (!obj || typeof obj !== "object") return obj;
  const out = Object.assign({}, obj);
  for (const k in WX_FIELDS) {
    if (out[k] === undefined || out[k] === null) continue;
    const [kind, ua] = WX_FIELDS[k];
    const u = units && units[ua];
    out[k] = u ? toMetric(kind, out[k], u) : num(out[k]);
  }
  return out;
}
// localized unit words in the translations, replaced when the user wants other units
const UNIT_WORDS = {
  rain: "mm|มม\\.|ມມ\\.|មម|မမ|毫米|मिमी|মিমি|मिमि|මි\\.මී\\.|மி\\.மீ\\.",
  height: "m|ม\\.|ມ|ម|မီ|米|公尺|मी|মি|मि|මී|மீ",
  dist: "km|กม\\.|គម|ກມ\\.|ကီလိုမီတာ|公里|किमी|কিমি|කි\\.මී\\.|கிமீ",
};
const toMs = (kmh) => (Number.isFinite(kmh) ? kmh / 3.6 : null);
// dew point (Magnus formula, same constants as rhFromDew), °C from °C and %
function dewPoint(ta, rh) {
  if (!Number.isFinite(ta) || !Number.isFinite(rh) || rh <= 0 || rh > 100) return null;
  const g = Math.log(rh / 100) + 17.625 * ta / (243.04 + ta);
  return 243.04 * g / (17.625 - g);
}
// option indoor: list of rooms {name, temperature, humidity}; entity ids only, names as plain text
function twcIndoorRooms(v) {
  if (v === null || v === undefined || v === false || (Array.isArray(v) && !v.length)) return null;
  if (!Array.isArray(v)) throw new Error("indoor: use a list of rooms, each with name, temperature and humidity");
  const eid = (x) => typeof x === "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(x.trim());
  return v.slice(0, 8).map((r, i) => {
    if (!r || typeof r !== "object" || Array.isArray(r)) throw new Error(`indoor[${i}]: use name, temperature and humidity`);
    if (!eid(r.temperature)) throw new Error(`indoor[${i}].temperature: set a temperature sensor`);
    if (!eid(r.humidity)) throw new Error(`indoor[${i}].humidity: set a humidity sensor`);
    const name = r.name === null || r.name === undefined || String(r.name).trim() === "" ? null : String(r.name).slice(0, 40);
    return { name, temperature: r.temperature.trim(), humidity: r.humidity.trim() };
  });
}
// mould risk of a room from the hours above the limit in the last 24 h (and 10 points above it)
// high: 6 h or more above limit + 10, or 18 h or more above the limit; moderate: 6 h or more above the limit
// or right now above limit + 10. Without history only the current value counts.
function moldLevel(hAbove, hHigh, rhNow, lim) {
  if (hAbove === null) return rhNow === null ? null : rhNow >= lim + 10 ? 1 : 0;
  if (hHigh >= 6 || hAbove >= 18) return 2;
  if (hAbove >= 6 || (rhNow !== null && rhNow >= lim + 10)) return 1;
  return 0;
}
const MOLD_BANDS = [["uv.low", "#4caf50"], ["uv.moderate", "#ffc107"], ["uv.high", "#f44336"]];
function rhFromDew(ta, td) { return Number.isFinite(ta) && Number.isFinite(td) ? clamp(100 * Math.exp(17.625 * td / (243.04 + td) - 17.625 * ta / (243.04 + ta)), 1, 100) : null; }

// Heat stress bands adapted to the local climate: what is "extreme caution" in Europe is a normal day in the tropics.
// zone: "tropical" (|lat| < 23.5), "subtropical" (< 35), "temperate"; overridable with climate: in the card config
const HEAT_BANDS = {
  tropical:    [[32, "comfortable", "#4caf50"], [38, "normal", "#8bc34a"], [42, "hot", "#ffa000"], [48, "danger", "#f4511e"], [Infinity, "extreme_danger", "#d50000"]],
  subtropical: [[29, "comfortable", "#4caf50"], [34, "normal", "#8bc34a"], [40, "hot", "#ffa000"], [50, "danger", "#f4511e"], [Infinity, "extreme_danger", "#d50000"]],
  temperate:   [[27, "comfortable", "#4caf50"], [32, "caution", "#c0ca33"], [41, "extreme_caution", "#ffa000"], [54, "danger", "#f4511e"], [Infinity, "extreme_danger", "#d50000"]],
};
function climateZone(lat) {
  const a = Math.abs(num(lat) ?? 0);
  return a < 23.5 ? "tropical" : a < 35 ? "subtropical" : "temperate";
}
function heatLevel(hi, zone = "temperate") {
  if (hi === null) return { t: "–", c: "#888", hot: false };
  const bands = HEAT_BANDS[zone] || HEAT_BANDS.temperate;
  const i = bands.findIndex((b) => hi < b[0]);
  return { t: T("heat." + bands[i][1]), c: bands[i][2], hot: i >= 2 };
}
function dewLevel(dp) {
  if (dp === null) return "–";
  if (dp < 16) return T("dew.dry");
  if (dp < 19) return T("dew.comfortable");
  if (dp < 21) return T("dew.slightly_humid");
  if (dp < 24) return T("dew.humid");
  return T("dew.oppressive");
}
function uvLevel(uv) {
  if (uv === null) return { t: "–", c: "#888" };
  if (uv < 3) return { t: T("uv.low"), c: "#4caf50" };
  if (uv < 6) return { t: T("uv.moderate"), c: "#fdd835" };
  if (uv < 8) return { t: T("uv.high"), c: "#fb8c00" };
  if (uv < 11) return { t: T("uv.very_high"), c: "#e53935" };
  return { t: T("uv.extreme"), c: "#8e24aa" };
}

// Weather icon pack (animated SVG), rendered as data: URIs so ids and SMIL animations stay isolated
const WX_ICONS = {
  "clear-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Clear Night\"><defs><radialGradient id=\"wx-night-halo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#60a5fa\" stop-opacity=\"0.35\"/><stop offset=\"65%\" stop-color=\"#3b82f6\" stop-opacity=\"0.1\"/><stop offset=\"100%\" stop-color=\"#1e3a8a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wx-moon-grad\" x1=\"15%\" y1=\"10%\" x2=\"85%\" y2=\"90%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"55%\" stop-color=\"#fde047\"/><stop offset=\"100%\" stop-color=\"#eab308\"/></linearGradient></defs><circle cx=\"32\" cy=\"32\" r=\"27\" fill=\"url(#wx-night-halo)\"/><g fill=\"#e0f2fe\"><path d=\"M47 13 L48.3 16.7 L52 18 L48.3 19.3 L47 23 L45.7 19.3 L42 18 L45.7 16.7 Z\"><animate attributeName=\"opacity\" values=\"0.3;1;0.3\" dur=\"2.8s\" repeatCount=\"indefinite\"/></path><path d=\"M51 31 L51.9 33.6 L54.5 34.5 L51.9 35.4 L51 38 L50.1 35.4 L47.5 34.5 L50.1 33.6 Z\"><animate attributeName=\"opacity\" values=\"1;0.25;1\" dur=\"3.4s\" repeatCount=\"indefinite\"/></path><circle cx=\"16\" cy=\"18\" r=\"1.3\"><animate attributeName=\"opacity\" values=\"0.2;0.95;0.2\" dur=\"2.2s\" repeatCount=\"indefinite\"/></circle></g><g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-3 32 32;3 32 32;-3 32 32\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M35.5 14.5 A17 17 0 1 0 49.5 39.5 A13.5 13.5 0 1 1 35.5 14.5 Z\" fill=\"url(#wx-moon-grad)\" stroke=\"#fef9c3\" stroke-width=\"0.7\" stroke-linejoin=\"round\"/></g></svg>",
  "cloudy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Cloudy\"><defs><linearGradient id=\"wx-cld-back\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#cbd5e1\"/><stop offset=\"100%\" stop-color=\"#64748b\"/></linearGradient><linearGradient id=\"wx-cld-front\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#f8fafc\"/><stop offset=\"60%\" stop-color=\"#cbd5e1\"/><stop offset=\"100%\" stop-color=\"#94a3b8\"/></linearGradient></defs><g opacity=\"0.85\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1.5 0;-1.5 0;1.5 0\" dur=\"6.5s\" repeatCount=\"indefinite\"/><path d=\"M26 36 H50 A7.5 7.5 0 0 0 49 21.2 A10 10 0 0 0 30 19 A8 8 0 0 0 26 36 Z\" fill=\"url(#wx-cld-back)\"/></g><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-1.8 0;1.8 0;-1.8 0\" dur=\"5.2s\" repeatCount=\"indefinite\"/><path d=\"M16 48 H46 A10 10 0 0 0 44.5 28.2 A13.5 13.5 0 0 0 19 25.5 A11 11 0 0 0 16 48 Z\" fill=\"url(#wx-cld-front)\" stroke=\"#e2e8f0\" stroke-width=\"0.8\"/><path d=\"M21 30 A9.5 9.5 0 0 1 36.5 26\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.5\" stroke-linecap=\"round\" opacity=\"0.85\"/></g></svg>",
  "exceptional": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Severe Weather Alert\"><defs><radialGradient id=\"wx-exc-halo\" cx=\"50%\" cy=\"52%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#ef4444\" stop-opacity=\"0.45\"/><stop offset=\"100%\" stop-color=\"#ef4444\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wx-exc-tri\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#facc15\"/><stop offset=\"50%\" stop-color=\"#f97316\"/><stop offset=\"100%\" stop-color=\"#dc2626\"/></linearGradient></defs><circle cx=\"32\" cy=\"34\" r=\"26\" fill=\"url(#wx-exc-halo)\"><animate attributeName=\"opacity\" values=\"0.4;1;0.4\" dur=\"1.4s\" repeatCount=\"indefinite\"/></circle><path d=\"M32 11 L54 49 A2.5 2.5 0 0 1 51.8 52.8 H12.2 A2.5 2.5 0 0 1 10 49 Z\" fill=\"none\" stroke=\"url(#wx-exc-tri)\" stroke-width=\"3.4\" stroke-linejoin=\"round\"/><rect x=\"30.2\" y=\"24\" width=\"3.6\" height=\"14\" rx=\"1.8\" fill=\"#fef08a\"/><circle cx=\"32\" cy=\"44\" r=\"2.2\" fill=\"#fef08a\"/></svg>",
  "fog": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Fog and Tropical Haze\"><defs><linearGradient id=\"wx-fog-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#e2e8f0\"/><stop offset=\"100%\" stop-color=\"#94a3b8\"/></linearGradient><linearGradient id=\"wx-fog-bar\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.15\"/><stop offset=\"50%\" stop-color=\"#bae6fd\" stop-opacity=\"0.95\"/><stop offset=\"100%\" stop-color=\"#38bdf8\" stop-opacity=\"0.15\"/></linearGradient></defs><path d=\"M17 34 H47 A9 9 0 0 0 45.5 16.2 A12 12 0 0 0 22 14 A10 10 0 0 0 17 34 Z\" fill=\"url(#wx-fog-cld)\" opacity=\"0.9\"/><g stroke=\"url(#wx-fog-bar)\" stroke-width=\"3.2\" stroke-linecap=\"round\"><line x1=\"12\" y1=\"40\" x2=\"52\" y2=\"40\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-2.5 0;2.5 0;-2.5 0\" dur=\"4.2s\" repeatCount=\"indefinite\"/></line><line x1=\"16\" y1=\"46.5\" x2=\"48\" y2=\"46.5\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"2.5 0;-2.5 0;2.5 0\" dur=\"3.6s\" repeatCount=\"indefinite\"/></line><line x1=\"10\" y1=\"53\" x2=\"54\" y2=\"53\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-2 0;2 0;-2 0\" dur=\"4.8s\" repeatCount=\"indefinite\"/></line></g></svg>",
  "hail": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Hail\"><defs><linearGradient id=\"wx-hail-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#64748b\"/><stop offset=\"60%\" stop-color=\"#334155\"/><stop offset=\"100%\" stop-color=\"#0f172a\"/></linearGradient></defs><path d=\"M16 36 H47 A9.5 9.5 0 0 0 45.5 17.2 A13 13 0 0 0 21 14.5 A10.5 10.5 0 0 0 16 36 Z\" fill=\"url(#wx-hail-cld)\" stroke=\"#94a3b8\" stroke-width=\"0.8\"/><g fill=\"#bae6fd\" stroke=\"#ffffff\" stroke-width=\"0.6\"><polygon points=\"22,40 24.5,43 22,46 19.5,43\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-2 11\" dur=\"0.6s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.6s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"32,40 34.5,43 32,46 29.5,43\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-2 11\" dur=\"0.6s\" begin=\"0.2s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.6s\" begin=\"0.2s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"42,40 44.5,43 42,46 39.5,43\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-2 11\" dur=\"0.6s\" begin=\"0.4s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.6s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></polygon></g></svg>",
  "lightning-rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Thunderstorm with Rain\"><defs><linearGradient id=\"wx-lr-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#475569\"/><stop offset=\"55%\" stop-color=\"#1e1b4b\"/><stop offset=\"100%\" stop-color=\"#090514\"/></linearGradient><linearGradient id=\"wx-lr-bolt\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"50%\" stop-color=\"#facc15\"/><stop offset=\"100%\" stop-color=\"#f97316\"/></linearGradient></defs><path d=\"M15 35 H48 A9.5 9.5 0 0 0 46.5 16.2 A13 13 0 0 0 21 13.5 A10.5 10.5 0 0 0 15 35 Z\" fill=\"url(#wx-lr-cld)\" stroke=\"#6366f1\" stroke-width=\"0.7\"/><g stroke=\"#38bdf8\" stroke-width=\"2.2\" stroke-linecap=\"round\"><line x1=\"21\" y1=\"39\" x2=\"18\" y2=\"48\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 9\" dur=\"0.65s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.65s\" repeatCount=\"indefinite\"/></line><line x1=\"43\" y1=\"39\" x2=\"40\" y2=\"48\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 9\" dur=\"0.65s\" begin=\"0.32s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.65s\" begin=\"0.32s\" repeatCount=\"indefinite\"/></line></g><g><animate attributeName=\"opacity\" values=\"1;0.15;1;0.2;1\" dur=\"1.9s\" repeatCount=\"indefinite\"/><polygon points=\"34,26 25,40 31.5,40 28,55 40,37.5 33,37.5\" fill=\"url(#wx-lr-bolt)\" stroke=\"#fef08a\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/></g></svg>",
  "lightning": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Lightning\"><defs><linearGradient id=\"wx-lgt-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#475569\"/><stop offset=\"50%\" stop-color=\"#1e1b4b\"/><stop offset=\"100%\" stop-color=\"#090514\"/></linearGradient><linearGradient id=\"wx-lgt-bolt\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"50%\" stop-color=\"#facc15\"/><stop offset=\"100%\" stop-color=\"#f97316\"/></linearGradient></defs><path d=\"M15 36 H48 A9.5 9.5 0 0 0 46.5 17.2 A13 13 0 0 0 21 14.5 A10.5 10.5 0 0 0 15 36 Z\" fill=\"url(#wx-lgt-cld)\" stroke=\"#6366f1\" stroke-width=\"0.7\"/><g><animate attributeName=\"opacity\" values=\"1;0.2;1;0.15;0.95;1\" dur=\"2.1s\" repeatCount=\"indefinite\"/><polygon points=\"34,26 24,41 31,41 27,56 41,38 33,38\" fill=\"url(#wx-lgt-bolt)\" stroke=\"#fef08a\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/></g></svg>",
  "partlycloudy-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Partly Cloudy Night\"><defs><linearGradient id=\"wx-pn-moon\" x1=\"15%\" y1=\"10%\" x2=\"85%\" y2=\"90%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"55%\" stop-color=\"#fde047\"/><stop offset=\"100%\" stop-color=\"#eab308\"/></linearGradient><linearGradient id=\"wx-pn-cloud\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#f1f5f9\"/><stop offset=\"65%\" stop-color=\"#cbd5e1\"/><stop offset=\"100%\" stop-color=\"#64748b\"/></linearGradient></defs><g fill=\"#e0f2fe\"><path d=\"M45 9 L46 11.8 L48.8 12.8 L46 13.8 L45 16.6 L44 13.8 L41.2 12.8 L44 11.8 Z\"><animate attributeName=\"opacity\" values=\"0.3;1;0.3\" dur=\"2.8s\" repeatCount=\"indefinite\"/></path><circle cx=\"52\" cy=\"22\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"1;0.25;1\" dur=\"3.4s\" repeatCount=\"indefinite\"/></circle></g><g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-3 23 23;3 23 23;-3 23 23\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M25 8 A14 14 0 1 0 37 29 A11 11 0 1 1 25 8 Z\" fill=\"url(#wx-pn-moon)\" stroke=\"#fef9c3\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/></g><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-1.5 0;1.5 0;-1.5 0\" dur=\"5s\" repeatCount=\"indefinite\"/><path d=\"M20 49 H47 A9.5 9.5 0 0 0 45.5 30.2 A13 13 0 0 0 21 27.5 A10.5 10.5 0 0 0 20 49 Z\" fill=\"url(#wx-pn-cloud)\" stroke=\"#94a3b8\" stroke-width=\"0.8\"/><path d=\"M23 32 A9 9 0 0 1 38 28\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.5\" stroke-linecap=\"round\" opacity=\"0.7\"/></g></svg>",
  "partlycloudy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Partly Cloudy\"><defs><linearGradient id=\"wx-pc-sun\" x1=\"20%\" y1=\"15%\" x2=\"85%\" y2=\"85%\"><stop offset=\"0%\" stop-color=\"#fef08a\"/><stop offset=\"50%\" stop-color=\"#facc15\"/><stop offset=\"100%\" stop-color=\"#ea580c\"/></linearGradient><linearGradient id=\"wx-pc-cloud\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#ffffff\"/><stop offset=\"65%\" stop-color=\"#e2e8f0\"/><stop offset=\"100%\" stop-color=\"#94a3b8\"/></linearGradient></defs><g><g stroke=\"#facc15\" stroke-width=\"2.2\" stroke-linecap=\"round\"><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"0 23 23\" to=\"360 23 23\" dur=\"26s\" repeatCount=\"indefinite\"/><line x1=\"23\" y1=\"6\" x2=\"23\" y2=\"10\"/><line x1=\"23\" y1=\"36\" x2=\"23\" y2=\"40\"/><line x1=\"6\" y1=\"23\" x2=\"10\" y2=\"23\"/><line x1=\"36\" y1=\"23\" x2=\"40\" y2=\"23\"/><line x1=\"11\" y1=\"11\" x2=\"13.8\" y2=\"13.8\"/><line x1=\"32.2\" y1=\"32.2\" x2=\"35\" y2=\"35\"/><line x1=\"35\" y1=\"11\" x2=\"32.2\" y2=\"13.8\"/><line x1=\"13.8\" y1=\"32.2\" x2=\"11\" y2=\"35\"/></g><circle cx=\"23\" cy=\"23\" r=\"9.5\" fill=\"url(#wx-pc-sun)\"/></g><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-1.5 0;1.5 0;-1.5 0\" dur=\"5s\" repeatCount=\"indefinite\"/><path d=\"M20 49 H47 A9.5 9.5 0 0 0 45.5 30.2 A13 13 0 0 0 21 27.5 A10.5 10.5 0 0 0 20 49 Z\" fill=\"url(#wx-pc-cloud)\" stroke=\"#cbd5e1\" stroke-width=\"0.8\"/><path d=\"M23 32 A9 9 0 0 1 38 28\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.5\" stroke-linecap=\"round\" opacity=\"0.8\"/></g></svg>",
  "pouring": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Pouring Rain\"><defs><linearGradient id=\"wx-pour-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#64748b\"/><stop offset=\"50%\" stop-color=\"#334155\"/><stop offset=\"100%\" stop-color=\"#0f172a\"/></linearGradient><linearGradient id=\"wx-pour-drop\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#7dd3fc\"/><stop offset=\"100%\" stop-color=\"#0369a1\"/></linearGradient></defs><path d=\"M15 35 H48 A9.5 9.5 0 0 0 46.5 16.2 A13 13 0 0 0 21 13.5 A10.5 10.5 0 0 0 15 35 Z\" fill=\"url(#wx-pour-cld)\" stroke=\"#475569\" stroke-width=\"0.8\"/><g stroke=\"url(#wx-pour-drop)\" stroke-width=\"2.4\" stroke-linecap=\"round\"><line x1=\"20\" y1=\"39\" x2=\"15\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 -3;-4 11\" dur=\"0.55s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.55s\" repeatCount=\"indefinite\"/></line><line x1=\"28\" y1=\"39\" x2=\"23\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 -3;-4 11\" dur=\"0.55s\" begin=\"0.14s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.55s\" begin=\"0.14s\" repeatCount=\"indefinite\"/></line><line x1=\"36\" y1=\"39\" x2=\"31\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 -3;-4 11\" dur=\"0.55s\" begin=\"0.28s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.55s\" begin=\"0.28s\" repeatCount=\"indefinite\"/></line><line x1=\"44\" y1=\"39\" x2=\"39\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 -3;-4 11\" dur=\"0.55s\" begin=\"0.42s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.55s\" begin=\"0.42s\" repeatCount=\"indefinite\"/></line></g></svg>",
  "rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Rainy\"><defs><linearGradient id=\"wx-rain-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#94a3b8\"/><stop offset=\"55%\" stop-color=\"#475569\"/><stop offset=\"100%\" stop-color=\"#1e293b\"/></linearGradient><linearGradient id=\"wx-rain-drop\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#bae6fd\"/><stop offset=\"100%\" stop-color=\"#0284c7\"/></linearGradient></defs><path d=\"M16 37 H47 A9.5 9.5 0 0 0 45.5 18.2 A13 13 0 0 0 21 15.5 A10.5 10.5 0 0 0 16 37 Z\" fill=\"url(#wx-rain-cld)\" stroke=\"#64748b\" stroke-width=\"0.7\"/><g stroke=\"url(#wx-rain-drop)\" stroke-width=\"2.6\" stroke-linecap=\"round\"><line x1=\"23\" y1=\"41\" x2=\"20\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 10\" dur=\"0.85s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.85s\" repeatCount=\"indefinite\"/></line><line x1=\"32\" y1=\"41\" x2=\"29\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 10\" dur=\"0.85s\" begin=\"0.28s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.85s\" begin=\"0.28s\" repeatCount=\"indefinite\"/></line><line x1=\"41\" y1=\"41\" x2=\"38\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 10\" dur=\"0.85s\" begin=\"0.56s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.85s\" begin=\"0.56s\" repeatCount=\"indefinite\"/></line></g></svg>",
  "snowy-rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Snowy and Rainy\"><defs><linearGradient id=\"wx-sr-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#cbd5e1\"/><stop offset=\"55%\" stop-color=\"#64748b\"/><stop offset=\"100%\" stop-color=\"#334155\"/></linearGradient></defs><path d=\"M16 37 H47 A9.5 9.5 0 0 0 45.5 18.2 A13 13 0 0 0 21 15.5 A10.5 10.5 0 0 0 16 37 Z\" fill=\"url(#wx-sr-cld)\" stroke=\"#94a3b8\" stroke-width=\"0.7\"/><line x1=\"23\" y1=\"41\" x2=\"20\" y2=\"49\" stroke=\"#38bdf8\" stroke-width=\"2.4\" stroke-linecap=\"round\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 10\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.8s\" repeatCount=\"indefinite\"/></line><circle cx=\"32\" cy=\"43\" r=\"2.3\" fill=\"#e0f2fe\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 0;-1.5 11\" dur=\"1.7s\" begin=\"0.3s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"1.7s\" begin=\"0.3s\" repeatCount=\"indefinite\"/></circle><line x1=\"41\" y1=\"41\" x2=\"38\" y2=\"49\" stroke=\"#38bdf8\" stroke-width=\"2.4\" stroke-linecap=\"round\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 10\" dur=\"0.8s\" begin=\"0.4s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.8s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></line></svg>",
  "snowy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Snowy\"><defs><linearGradient id=\"wx-snw-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#f1f5f9\"/><stop offset=\"60%\" stop-color=\"#cbd5e1\"/><stop offset=\"100%\" stop-color=\"#94a3b8\"/></linearGradient></defs><path d=\"M16 37 H47 A9.5 9.5 0 0 0 45.5 18.2 A13 13 0 0 0 21 15.5 A10.5 10.5 0 0 0 16 37 Z\" fill=\"url(#wx-snw-cld)\" stroke=\"#e2e8f0\" stroke-width=\"0.8\"/><g fill=\"#e0f2fe\"><circle cx=\"22\" cy=\"43\" r=\"2.3\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-1 0;1.5 11\" dur=\"1.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"1.8s\" repeatCount=\"indefinite\"/></circle><circle cx=\"32\" cy=\"42\" r=\"2.5\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 0;-1.5 12\" dur=\"2.1s\" begin=\"0.5s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"2.1s\" begin=\"0.5s\" repeatCount=\"indefinite\"/></circle><circle cx=\"42\" cy=\"43\" r=\"2.3\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-1 0;1.5 11\" dur=\"1.9s\" begin=\"1s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"1.9s\" begin=\"1s\" repeatCount=\"indefinite\"/></circle></g></svg>",
  "sunny": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Sunny\"><defs><radialGradient id=\"wx-sun-halo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fde047\" stop-opacity=\"0.55\"/><stop offset=\"60%\" stop-color=\"#f59e0b\" stop-opacity=\"0.18\"/><stop offset=\"100%\" stop-color=\"#f59e0b\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wx-sun-core\" x1=\"20%\" y1=\"15%\" x2=\"80%\" y2=\"85%\"><stop offset=\"0%\" stop-color=\"#fef08a\"/><stop offset=\"45%\" stop-color=\"#facc15\"/><stop offset=\"100%\" stop-color=\"#ea580c\"/></linearGradient></defs><circle cx=\"32\" cy=\"32\" r=\"28\" fill=\"url(#wx-sun-halo)\"><animate attributeName=\"r\" values=\"25;29;25\" dur=\"4s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.75;1;0.75\" dur=\"4s\" repeatCount=\"indefinite\"/></circle><g stroke=\"#facc15\" stroke-width=\"2.8\" stroke-linecap=\"round\"><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"0 32 32\" to=\"360 32 32\" dur=\"28s\" repeatCount=\"indefinite\"/><line x1=\"32\" y1=\"6\" x2=\"32\" y2=\"12\"/><line x1=\"32\" y1=\"52\" x2=\"32\" y2=\"58\"/><line x1=\"6\" y1=\"32\" x2=\"12\" y2=\"32\"/><line x1=\"52\" y1=\"32\" x2=\"58\" y2=\"32\"/><line x1=\"13.6\" y1=\"13.6\" x2=\"17.9\" y2=\"17.9\"/><line x1=\"46.1\" y1=\"46.1\" x2=\"50.4\" y2=\"50.4\"/><line x1=\"50.4\" y1=\"13.6\" x2=\"46.1\" y2=\"17.9\"/><line x1=\"17.9\" y1=\"46.1\" x2=\"13.6\" y2=\"50.4\"/></g><circle cx=\"32\" cy=\"32\" r=\"13.5\" fill=\"url(#wx-sun-core)\" stroke=\"#fef08a\" stroke-width=\"0.8\"/><ellipse cx=\"28\" cy=\"27\" rx=\"5\" ry=\"3\" transform=\"rotate(-25 28 27)\" fill=\"#ffffff\" opacity=\"0.45\"/></svg>",
  "tropical-cyclone": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Tropical Cyclone\"><defs><radialGradient id=\"wx-cyc-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.45\"/><stop offset=\"70%\" stop-color=\"#6366f1\" stop-opacity=\"0.15\"/><stop offset=\"100%\" stop-color=\"#0f172a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wx-cyc-arm\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#e0f2fe\"/><stop offset=\"50%\" stop-color=\"#38bdf8\"/><stop offset=\"100%\" stop-color=\"#6366f1\"/></linearGradient></defs><circle cx=\"32\" cy=\"32\" r=\"27\" fill=\"url(#wx-cyc-glow)\"/><g fill=\"none\" stroke=\"url(#wx-cyc-arm)\" stroke-width=\"3.6\" stroke-linecap=\"round\"><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"360 32 32\" to=\"0 32 32\" dur=\"4.5s\" repeatCount=\"indefinite\"/><path d=\"M32 24 C43 24 51 31 49 42 C47 50 38 54 29 53\"/><path d=\"M32 40 C21 40 13 33 15 22 C17 14 26 10 35 11\"/><path d=\"M24 32 C24 21 31 13 42 15\"/><path d=\"M40 32 C40 43 33 51 22 49\"/></g><circle cx=\"32\" cy=\"32\" r=\"5\" fill=\"#0f172a\" stroke=\"#7dd3fc\" stroke-width=\"2\"/></svg>",
  "tropical-heat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Tropical Heat and High UV\"><defs><radialGradient id=\"wx-heat-halo\" cx=\"50%\" cy=\"42%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fb923c\" stop-opacity=\"0.6\"/><stop offset=\"65%\" stop-color=\"#ef4444\" stop-opacity=\"0.2\"/><stop offset=\"100%\" stop-color=\"#ef4444\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wx-heat-core\" x1=\"20%\" y1=\"10%\" x2=\"80%\" y2=\"90%\"><stop offset=\"0%\" stop-color=\"#fef08a\"/><stop offset=\"45%\" stop-color=\"#f97316\"/><stop offset=\"100%\" stop-color=\"#dc2626\"/></linearGradient></defs><circle cx=\"32\" cy=\"27\" r=\"24\" fill=\"url(#wx-heat-halo)\"><animate attributeName=\"r\" values=\"21;25;21\" dur=\"2.6s\" repeatCount=\"indefinite\"/></circle><circle cx=\"32\" cy=\"27\" r=\"12.5\" fill=\"url(#wx-heat-core)\" stroke=\"#fef08a\" stroke-width=\"0.9\"/><g fill=\"none\" stroke=\"#fb923c\" stroke-width=\"2.4\" stroke-linecap=\"round\"><path d=\"M16 47 Q21 43 26 47 T36 47 T46 47\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 2;0 -2;0 2\" dur=\"2s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.45;1;0.45\" dur=\"2s\" repeatCount=\"indefinite\"/></path><path d=\"M14 54 Q19 50 24 54 T34 54 T44 54 T50 54\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;0 2;0 -2\" dur=\"2.3s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;0.4;1\" dur=\"2.3s\" repeatCount=\"indefinite\"/></path></g></svg>",
  "tropical-monsoon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Tropical Monsoon Downpour\"><defs><linearGradient id=\"wx-mon-cld\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#38bdf8\"/><stop offset=\"35%\" stop-color=\"#1e3a8a\"/><stop offset=\"100%\" stop-color=\"#090514\"/></linearGradient><linearGradient id=\"wx-mon-rain\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#e0f2fe\"/><stop offset=\"50%\" stop-color=\"#38bdf8\"/><stop offset=\"100%\" stop-color=\"#0284c7\"/></linearGradient></defs><path d=\"M14 32 H49 A9 9 0 0 0 47.5 14.2 A13 13 0 0 0 21 11.5 A10 10 0 0 0 14 32 Z\" fill=\"url(#wx-mon-cld)\" stroke=\"#38bdf8\" stroke-width=\"0.8\"/><g stroke=\"url(#wx-mon-rain)\" stroke-width=\"2.3\" stroke-linecap=\"round\"><line x1=\"20\" y1=\"35\" x2=\"13\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"2 -4;-5 10\" dur=\"0.45s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.45s\" repeatCount=\"indefinite\"/></line><line x1=\"28\" y1=\"35\" x2=\"21\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"2 -4;-5 10\" dur=\"0.45s\" begin=\"0.11s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.45s\" begin=\"0.11s\" repeatCount=\"indefinite\"/></line><line x1=\"36\" y1=\"35\" x2=\"29\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"2 -4;-5 10\" dur=\"0.45s\" begin=\"0.22s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.45s\" begin=\"0.22s\" repeatCount=\"indefinite\"/></line><line x1=\"44\" y1=\"35\" x2=\"37\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"2 -4;-5 10\" dur=\"0.45s\" begin=\"0.33s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.45s\" begin=\"0.33s\" repeatCount=\"indefinite\"/></line></g><ellipse cx=\"26\" cy=\"56\" rx=\"8\" ry=\"2.2\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.3\"><animate attributeName=\"rx\" values=\"3;12\" dur=\"0.9s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.9;0\" dur=\"0.9s\" repeatCount=\"indefinite\"/></ellipse><ellipse cx=\"38\" cy=\"56\" rx=\"8\" ry=\"2.2\" fill=\"none\" stroke=\"#7dd3fc\" stroke-width=\"1.3\"><animate attributeName=\"rx\" values=\"3;12\" dur=\"0.9s\" begin=\"0.45s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.9;0\" dur=\"0.9s\" begin=\"0.45s\" repeatCount=\"indefinite\"/></ellipse></svg>",
  "windy-variant": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Windy and Cloudy\"><defs><linearGradient id=\"wx-wv-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#f8fafc\"/><stop offset=\"65%\" stop-color=\"#cbd5e1\"/><stop offset=\"100%\" stop-color=\"#64748b\"/></linearGradient><linearGradient id=\"wx-wv-line\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.25\"/><stop offset=\"100%\" stop-color=\"#7dd3fc\"/></linearGradient></defs><path d=\"M16 33 H45 A8.5 8.5 0 0 0 43.5 16.2 A11.5 11.5 0 0 0 21 14 A9.5 9.5 0 0 0 16 33 Z\" fill=\"url(#wx-wv-cld)\" opacity=\"0.92\"/><g fill=\"none\" stroke=\"url(#wx-wv-line)\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M10 40 H48 A5 5 0 1 1 44 48\" stroke-dasharray=\"38 14\"><animate attributeName=\"stroke-dashoffset\" from=\"52\" to=\"0\" dur=\"1.4s\" repeatCount=\"indefinite\"/></path><path d=\"M14 49 H34 A4 4 0 1 1 30.5 55.5\" stroke-dasharray=\"26 12\"><animate attributeName=\"stroke-dashoffset\" from=\"38\" to=\"0\" dur=\"1.7s\" repeatCount=\"indefinite\"/></path></g></svg>",
  "windy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Windy\"><defs><linearGradient id=\"wx-wind-g1\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.25\"/><stop offset=\"60%\" stop-color=\"#7dd3fc\"/><stop offset=\"100%\" stop-color=\"#e0f2fe\"/></linearGradient><linearGradient id=\"wx-wind-g2\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#818cf8\" stop-opacity=\"0.3\"/><stop offset=\"100%\" stop-color=\"#38bdf8\"/></linearGradient></defs><g fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 24 H43 A5.5 5.5 0 1 0 38.5 15.2\" stroke=\"url(#wx-wind-g1)\" stroke-width=\"3.2\" stroke-dasharray=\"36 14\"><animate attributeName=\"stroke-dashoffset\" from=\"50\" to=\"0\" dur=\"1.6s\" repeatCount=\"indefinite\"/></path><path d=\"M8 33 H50 A6 6 0 1 1 45 42.5\" stroke=\"url(#wx-wind-g2)\" stroke-width=\"3.4\" stroke-dasharray=\"42 16\"><animate attributeName=\"stroke-dashoffset\" from=\"58\" to=\"0\" dur=\"1.3s\" repeatCount=\"indefinite\"/></path><path d=\"M14 43 H33 A4.5 4.5 0 1 1 29.2 50.2\" stroke=\"url(#wx-wind-g1)\" stroke-width=\"2.8\" stroke-dasharray=\"28 12\"><animate attributeName=\"stroke-dashoffset\" from=\"40\" to=\"0\" dur=\"1.9s\" repeatCount=\"indefinite\"/></path></g></svg>"
};
const WX_URL = {};
function iconUrl(name) {
  const k = WX_ICONS[name] ? name : "partlycloudy";
  if (!WX_URL[k]) WX_URL[k] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(WX_ICONS[k]);
  return WX_URL[k];
}

// Tropical icon resolver: monsoon / heat / cyclone override the standard condition
function resolveWeatherIcon(condition, metrics = {}) {
  const { precipitationRate = 0, uvIndex = 0, apparentTemp = 0, windSpeed = 0, tropicalMode = true, heatFrom = 42 } = metrics;
  if (tropicalMode) {
    if (windSpeed >= 63 || condition === "exceptional") return "tropical-cyclone";
    if ((condition === "pouring" || condition === "rainy") && precipitationRate >= 12) return "tropical-monsoon";
    if (condition === "sunny" && (uvIndex >= 9 || apparentTemp >= heatFrom)) return "tropical-heat"; // clear sky only: under clouds the heat stays in "feels like" and the sky stays as observed
  }
  return WX_ICONS[condition] ? condition : "partlycloudy";
}

// At night the sun of a scene or icon is replaced by the moon (or left out under full cloud)
const NIGHT_ICON = { sunny: "clear-night", partlycloudy: "partlycloudy-night", "tropical-heat": "clear-night" };
const NIGHT_BG = { sunny: "clear-night", partlycloudy: "partlycloudy-night", cloudy: "cloudy-night", "tropical-heat": "clear-night" };
// night variants added in 1.5.2: a custom asset pack may not have them, so the day image stays as fallback
const NIGHT_FALLBACK = { "partlycloudy-night": "partlycloudy", "cloudy-night": "cloudy" };
function nightIcon(key, night) { return night && NIGHT_ICON[key] ? NIGHT_ICON[key] : key; }
// Intl formatters are expensive to create (a render formats well over a thousand time stamps): one per locale and options
const DTF = new Map();
function dtf(locale, opts) {
  const k = locale + "|" + JSON.stringify(opts);
  let f = DTF.get(k);
  if (!f) { f = new Intl.DateTimeFormat(locale, opts); DTF.set(k, f); }
  return f;
}

// last forecast per Home Assistant connection, weather entity and type: shown at once when the card is opened
// again, until the new subscription delivers; only from the same local day (the daily list starts with today) and never
// older than FC_KEEP
const FC_CACHE = new WeakMap();
const FC_KEEP = 2 * 3600000;
function fcGet(conn, id, type, day) {
  const m = FC_CACHE.get(conn), e = m && m.get(type + "|" + id);
  return e && e.day === day && Date.now() - e.at < FC_KEEP ? e.f : null;
}
function fcSet(conn, id, type, day, f) {
  let m = FC_CACHE.get(conn);
  if (!m) FC_CACHE.set(conn, (m = new Map()));
  if (f) m.set(type + "|" + id, { at: Date.now(), day, f }); else m.delete(type + "|" + id);
}

function nightBg(key, night) { return night && NIGHT_BG[key] ? NIGHT_BG[key] : key; }

// Hero backgrounds (animated SVG scenes), one per resolved weather key
const WX_BG = {
  "clear-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Clear Night Hero Background\"><defs><linearGradient id=\"bg-ng-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#050816\"/><stop offset=\"55%\" stop-color=\"#0f172a\"/><stop offset=\"100%\" stop-color=\"#1e1b4b\"/></linearGradient><radialGradient id=\"bg-ng-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#93c5fd\" stop-opacity=\"0.38\"/><stop offset=\"55%\" stop-color=\"#3b82f6\" stop-opacity=\"0.12\"/><stop offset=\"100%\" stop-color=\"#1e3a8a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-ng-moon\" x1=\"15%\" y1=\"10%\" x2=\"85%\" y2=\"90%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"60%\" stop-color=\"#fde047\"/><stop offset=\"100%\" stop-color=\"#eab308\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-ng-sky)\"/><g fill=\"#e0f2fe\"><circle cx=\"310\" cy=\"36\" r=\"1.4\"><animate attributeName=\"opacity\" values=\"0.2;1;0.2\" dur=\"2.6s\" repeatCount=\"indefinite\"/></circle><circle cx=\"385\" cy=\"82\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"0.9;0.2;0.9\" dur=\"3.3s\" repeatCount=\"indefinite\"/></circle><circle cx=\"430\" cy=\"28\" r=\"1.6\"><animate attributeName=\"opacity\" values=\"0.3;1;0.3\" dur=\"2.1s\" repeatCount=\"indefinite\"/></circle><circle cx=\"565\" cy=\"42\" r=\"1.5\"><animate attributeName=\"opacity\" values=\"1;0.25;1\" dur=\"3.7s\" repeatCount=\"indefinite\"/></circle><circle cx=\"625\" cy=\"95\" r=\"1.2\"><animate attributeName=\"opacity\" values=\"0.25;0.95;0.25\" dur=\"2.9s\" repeatCount=\"indefinite\"/></circle><circle cx=\"695\" cy=\"48\" r=\"1.4\"><animate attributeName=\"opacity\" values=\"0.85;0.2;0.85\" dur=\"3.1s\" repeatCount=\"indefinite\"/></circle><circle cx=\"745\" cy=\"115\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"0.2;0.9;0.2\" dur=\"2.4s\" repeatCount=\"indefinite\"/></circle></g><circle cx=\"495\" cy=\"68\" r=\"85\" fill=\"url(#bg-ng-glow)\"/><g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-2 495 68;2 495 68;-2 495 68\" dur=\"7s\" repeatCount=\"indefinite\"/><path d=\"M 500 45 A 22 22 0 1 0 518 77 A 17.5 17.5 0 1 1 500 45 Z\" fill=\"url(#bg-ng-moon)\"/></g></svg>",
  "cloudy-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Cloudy Night Hero Background\"><defs><linearGradient id=\"bg-cn-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#070b16\"/><stop offset=\"55%\" stop-color=\"#111a2e\"/><stop offset=\"100%\" stop-color=\"#1e293b\"/></linearGradient><radialGradient id=\"bg-cn-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#bfdbfe\" stop-opacity=\"0.22\"/><stop offset=\"55%\" stop-color=\"#60a5fa\" stop-opacity=\"0.07\"/><stop offset=\"100%\" stop-color=\"#1e3a8a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-cn-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#020617\" stop-opacity=\"0.6\"/><stop offset=\"52%\" stop-color=\"#020617\" stop-opacity=\"0.12\"/><stop offset=\"100%\" stop-color=\"#020617\" stop-opacity=\"0.3\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-cn-sky)\"/><g fill=\"#e0f2fe\"><circle cx=\"330\" cy=\"30\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"0.15;0.7;0.15\" dur=\"3.1s\" repeatCount=\"indefinite\"/></circle><circle cx=\"610\" cy=\"26\" r=\"1.2\"><animate attributeName=\"opacity\" values=\"0.6;0.15;0.6\" dur=\"3.6s\" repeatCount=\"indefinite\"/></circle><circle cx=\"735\" cy=\"40\" r=\"1\"><animate attributeName=\"opacity\" values=\"0.2;0.65;0.2\" dur=\"2.7s\" repeatCount=\"indefinite\"/></circle></g><circle cx=\"470\" cy=\"56\" r=\"80\" fill=\"url(#bg-cn-glow)\"/><g fill=\"#94a3b8\" opacity=\"0.32\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 0;-20 0;20 0\" dur=\"19s\" repeatCount=\"indefinite\"/><path d=\"M 270 104 H 430 A 24 24 0 0 0 425 57 A 34 34 0 0 0 360 50 A 26 26 0 0 0 270 104 Z\"/><path d=\"M 490 112 H 670 A 26 26 0 0 0 665 61 A 38 38 0 0 0 590 53 A 28 28 0 0 0 490 112 Z\"/></g><g fill=\"#cbd5e1\" opacity=\"0.4\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-22 0;22 0;-22 0\" dur=\"15s\" repeatCount=\"indefinite\"/><path d=\"M 225 142 H 415 A 28 28 0 0 0 409 87 A 40 40 0 0 0 330 78 A 30 30 0 0 0 225 142 Z\"/><path d=\"M 380 156 H 560 A 26 26 0 0 0 555 105 A 36 36 0 0 0 485 97 A 28 28 0 0 0 380 156 Z\"/></g><rect width=\"800\" height=\"220\" fill=\"url(#bg-cn-scrim)\"/></svg>",
  "cloudy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Cloudy Hero Background\"><defs><linearGradient id=\"bg-cl-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#334155\"/><stop offset=\"52%\" stop-color=\"#475569\"/><stop offset=\"100%\" stop-color=\"#64748b\"/></linearGradient><radialGradient id=\"bg-cl-sun\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fde047\" stop-opacity=\"0.7\"/><stop offset=\"50%\" stop-color=\"#facc15\" stop-opacity=\"0.2\"/><stop offset=\"100%\" stop-color=\"#facc15\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-cl-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#0f172a\" stop-opacity=\"0.65\"/><stop offset=\"52%\" stop-color=\"#0f172a\" stop-opacity=\"0.18\"/><stop offset=\"100%\" stop-color=\"#0f172a\" stop-opacity=\"0.32\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-cl-sky)\"/><circle cx=\"465\" cy=\"58\" r=\"78\" fill=\"url(#bg-cl-sun)\"/><circle cx=\"465\" cy=\"58\" r=\"17\" fill=\"#fde047\" opacity=\"0.85\"/><g fill=\"#f1f5f9\" opacity=\"0.35\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 0;-20 0;20 0\" dur=\"19s\" repeatCount=\"indefinite\"/><path d=\"M 270 104 H 430 A 24 24 0 0 0 425 57 A 34 34 0 0 0 360 50 A 26 26 0 0 0 270 104 Z\"/><path d=\"M 490 112 H 670 A 26 26 0 0 0 665 61 A 38 38 0 0 0 590 53 A 28 28 0 0 0 490 112 Z\"/></g><g fill=\"#ffffff\" opacity=\"0.62\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-22 0;22 0;-22 0\" dur=\"15s\" repeatCount=\"indefinite\"/><path d=\"M 225 142 H 415 A 28 28 0 0 0 409 87 A 40 40 0 0 0 330 78 A 30 30 0 0 0 225 142 Z\"/><path d=\"M 380 156 H 560 A 26 26 0 0 0 555 105 A 36 36 0 0 0 485 97 A 28 28 0 0 0 380 156 Z\"/></g><rect width=\"800\" height=\"220\" fill=\"url(#bg-cl-scrim)\"/></svg>",
  "exceptional": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Severe Weather Alert Hero Background\"><defs><linearGradient id=\"bg-ex-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1c0a0d\"/><stop offset=\"55%\" stop-color=\"#450a0a\"/><stop offset=\"100%\" stop-color=\"#7f1d1d\"/></linearGradient><radialGradient id=\"bg-ex-pulse\" cx=\"72%\" cy=\"48%\" r=\"48%\"><stop offset=\"0%\" stop-color=\"#f97316\" stop-opacity=\"0.45\"/><stop offset=\"55%\" stop-color=\"#ef4444\" stop-opacity=\"0.18\"/><stop offset=\"100%\" stop-color=\"#7f1d1d\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-ex-sky)\"/><circle cx=\"585\" cy=\"105\" r=\"145\" fill=\"url(#bg-ex-pulse)\"><animate attributeName=\"opacity\" values=\"0.35;1;0.35\" dur=\"1.8s\" repeatCount=\"indefinite\"/></circle><g fill=\"none\" stroke=\"#f97316\" stroke-width=\"1.6\" opacity=\"0.45\"><circle cx=\"585\" cy=\"105\" r=\"45\"><animate attributeName=\"r\" values=\"35;135\" dur=\"2.4s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.7;0\" dur=\"2.4s\" repeatCount=\"indefinite\"/></circle><circle cx=\"585\" cy=\"105\" r=\"45\"><animate attributeName=\"r\" values=\"35;135\" dur=\"2.4s\" begin=\"1.2s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.7;0\" dur=\"2.4s\" begin=\"1.2s\" repeatCount=\"indefinite\"/></circle></g></svg>",
  "fog": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Fog Hero Background\"><defs><linearGradient id=\"bg-fg-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1e293b\"/><stop offset=\"55%\" stop-color=\"#334155\"/><stop offset=\"100%\" stop-color=\"#475569\"/></linearGradient><linearGradient id=\"bg-fg-mist\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#cbd5e1\" stop-opacity=\"0\"/><stop offset=\"30%\" stop-color=\"#e2e8f0\" stop-opacity=\"0.35\"/><stop offset=\"70%\" stop-color=\"#bae6fd\" stop-opacity=\"0.4\"/><stop offset=\"100%\" stop-color=\"#cbd5e1\" stop-opacity=\"0\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-fg-sky)\"/><g fill=\"url(#bg-fg-mist)\"><rect x=\"-60\" y=\"38\" width=\"920\" height=\"24\" rx=\"12\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-30 0;30 0;-30 0\" dur=\"12s\" repeatCount=\"indefinite\"/></rect><rect x=\"-60\" y=\"84\" width=\"920\" height=\"30\" rx=\"15\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"35 0;-35 0;35 0\" dur=\"15s\" repeatCount=\"indefinite\"/></rect><rect x=\"-60\" y=\"136\" width=\"920\" height=\"28\" rx=\"14\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-25 0;25 0;-25 0\" dur=\"11s\" repeatCount=\"indefinite\"/></rect><rect x=\"-60\" y=\"178\" width=\"920\" height=\"26\" rx=\"13\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"28 0;-28 0;28 0\" dur=\"14s\" repeatCount=\"indefinite\"/></rect></g></svg>",
  "hail": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Hail Hero Background\"><defs><linearGradient id=\"bg-hl-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#0f172a\"/><stop offset=\"55%\" stop-color=\"#1e293b\"/><stop offset=\"100%\" stop-color=\"#334155\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-hl-sky)\"/><g fill=\"#bae6fd\" stroke=\"#ffffff\" stroke-width=\"0.8\"><polygon points=\"320,18 325,24 320,30 315,24\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-30 200\" dur=\"0.75s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"415,28 420,34 415,40 410,34\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-30 200\" dur=\"0.75s\" begin=\"0.2s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"510,14 515,20 510,26 505,20\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-30 200\" dur=\"0.75s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"605,24 610,30 605,36 600,30\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-30 200\" dur=\"0.75s\" begin=\"0.1s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"700,16 705,22 700,28 695,22\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-30 200\" dur=\"0.75s\" begin=\"0.5s\" repeatCount=\"indefinite\"/></polygon></g></svg>",
  "lightning-rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Thunderstorm Rain Hero Background\"><defs><linearGradient id=\"bg-lr-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#070913\"/><stop offset=\"55%\" stop-color=\"#171936\"/><stop offset=\"100%\" stop-color=\"#1e293b\"/></linearGradient><radialGradient id=\"bg-lr-flash\" cx=\"65%\" cy=\"35%\" r=\"45%\"><stop offset=\"0%\" stop-color=\"#fef08a\" stop-opacity=\"0.4\"/><stop offset=\"55%\" stop-color=\"#38bdf8\" stop-opacity=\"0.15\"/><stop offset=\"100%\" stop-color=\"#0f172a\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-lr-sky)\"/><rect width=\"800\" height=\"220\" fill=\"url(#bg-lr-flash)\"><animate attributeName=\"opacity\" values=\"0;1;0.1;0.85;0;0\" keyTimes=\"0;0.05;0.11;0.17;0.26;1\" dur=\"3.1s\" repeatCount=\"indefinite\"/></rect><g stroke=\"#38bdf8\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\"0.75\"><line x1=\"310\" y1=\"15\" x2=\"290\" y2=\"62\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" repeatCount=\"indefinite\"/></line><line x1=\"395\" y1=\"30\" x2=\"375\" y2=\"77\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" begin=\"0.2s\" repeatCount=\"indefinite\"/></line><line x1=\"480\" y1=\"10\" x2=\"460\" y2=\"57\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></line><line x1=\"565\" y1=\"25\" x2=\"545\" y2=\"72\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" begin=\"0.6s\" repeatCount=\"indefinite\"/></line><line x1=\"650\" y1=\"18\" x2=\"630\" y2=\"65\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" begin=\"0.3s\" repeatCount=\"indefinite\"/></line><line x1=\"735\" y1=\"32\" x2=\"715\" y2=\"79\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" begin=\"0.5s\" repeatCount=\"indefinite\"/></line></g><g><animate attributeName=\"opacity\" values=\"0;1;0.15;0.95;0;0\" keyTimes=\"0;0.05;0.11;0.17;0.26;1\" dur=\"3.1s\" repeatCount=\"indefinite\"/><polyline points=\"585,12 558,72 582,72 550,148\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"4.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polyline points=\"585,12 558,72 582,72 550,148\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
  "lightning": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Lightning Hero Background\"><defs><linearGradient id=\"bg-lg-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#090514\"/><stop offset=\"55%\" stop-color=\"#1e1b4b\"/><stop offset=\"100%\" stop-color=\"#311042\"/></linearGradient><radialGradient id=\"bg-lg-flash\" cx=\"68%\" cy=\"35%\" r=\"45%\"><stop offset=\"0%\" stop-color=\"#fef08a\" stop-opacity=\"0.45\"/><stop offset=\"50%\" stop-color=\"#818cf8\" stop-opacity=\"0.18\"/><stop offset=\"100%\" stop-color=\"#1e1b4b\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-lg-sky)\"/><rect width=\"800\" height=\"220\" fill=\"url(#bg-lg-flash)\"><animate attributeName=\"opacity\" values=\"0;0.95;0.1;0.8;0;0\" keyTimes=\"0;0.06;0.12;0.18;0.28;1\" dur=\"3.4s\" repeatCount=\"indefinite\"/></rect><g><animate attributeName=\"opacity\" values=\"0;1;0.15;0.9;0;0\" keyTimes=\"0;0.06;0.12;0.18;0.28;1\" dur=\"3.4s\" repeatCount=\"indefinite\"/><polyline points=\"555,14 528,74 552,74 522,146\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polyline points=\"555,14 528,74 552,74 522,146\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><g><animate attributeName=\"opacity\" values=\"0;0;1;0.2;0.85;0\" keyTimes=\"0;0.52;0.57;0.62;0.67;0.76\" dur=\"4.2s\" repeatCount=\"indefinite\"/><polyline points=\"670,22 648,68 666,68 644,126\" fill=\"none\" stroke=\"#fde047\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
  "partlycloudy-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Partly Cloudy Night Hero Background\"><defs><linearGradient id=\"bg-pn-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#050816\"/><stop offset=\"55%\" stop-color=\"#0f172a\"/><stop offset=\"100%\" stop-color=\"#1e1b4b\"/></linearGradient><radialGradient id=\"bg-pn-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#93c5fd\" stop-opacity=\"0.34\"/><stop offset=\"55%\" stop-color=\"#3b82f6\" stop-opacity=\"0.1\"/><stop offset=\"100%\" stop-color=\"#1e3a8a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-pn-moon\" x1=\"15%\" y1=\"10%\" x2=\"85%\" y2=\"90%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"60%\" stop-color=\"#fde047\"/><stop offset=\"100%\" stop-color=\"#eab308\"/></linearGradient><linearGradient id=\"bg-pn-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#020617\" stop-opacity=\"0.6\"/><stop offset=\"50%\" stop-color=\"#020617\" stop-opacity=\"0.1\"/><stop offset=\"100%\" stop-color=\"#020617\" stop-opacity=\"0.26\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-pn-sky)\"/><g fill=\"#e0f2fe\"><circle cx=\"310\" cy=\"36\" r=\"1.4\"><animate attributeName=\"opacity\" values=\"0.2;1;0.2\" dur=\"2.6s\" repeatCount=\"indefinite\"/></circle><circle cx=\"400\" cy=\"24\" r=\"1.2\"><animate attributeName=\"opacity\" values=\"0.9;0.2;0.9\" dur=\"3.3s\" repeatCount=\"indefinite\"/></circle><circle cx=\"575\" cy=\"38\" r=\"1.5\"><animate attributeName=\"opacity\" values=\"1;0.25;1\" dur=\"3.7s\" repeatCount=\"indefinite\"/></circle><circle cx=\"640\" cy=\"88\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"0.25;0.95;0.25\" dur=\"2.9s\" repeatCount=\"indefinite\"/></circle><circle cx=\"705\" cy=\"44\" r=\"1.4\"><animate attributeName=\"opacity\" values=\"0.85;0.2;0.85\" dur=\"3.1s\" repeatCount=\"indefinite\"/></circle><circle cx=\"750\" cy=\"110\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"0.2;0.9;0.2\" dur=\"2.4s\" repeatCount=\"indefinite\"/></circle></g><circle cx=\"475\" cy=\"64\" r=\"85\" fill=\"url(#bg-pn-glow)\"/><g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-2 475 64;2 475 64;-2 475 64\" dur=\"7s\" repeatCount=\"indefinite\"/><path d=\"M 480 41 A 22 22 0 1 0 498 73 A 17.5 17.5 0 1 1 480 41 Z\" fill=\"url(#bg-pn-moon)\"/></g><g fill=\"#cbd5e1\" opacity=\"0.42\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-18 0;18 0;-18 0\" dur=\"14s\" repeatCount=\"indefinite\"/><path d=\"M 340 122 H 485 A 26 26 0 0 0 480 71 A 36 36 0 0 0 412 64 A 28 28 0 0 0 340 122 Z\"/></g><g fill=\"#94a3b8\" opacity=\"0.32\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 0;-16 0;16 0\" dur=\"18s\" repeatCount=\"indefinite\"/><path d=\"M 520 148 H 695 A 28 28 0 0 0 689 93 A 40 40 0 0 0 612 85 A 30 30 0 0 0 520 148 Z\"/></g><rect width=\"800\" height=\"220\" fill=\"url(#bg-pn-scrim)\"/></svg>",
  "partlycloudy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Partly Cloudy Hero Background\"><defs><linearGradient id=\"bg-pc-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1e3a5f\"/><stop offset=\"55%\" stop-color=\"#335c81\"/><stop offset=\"100%\" stop-color=\"#476c8a\"/></linearGradient><radialGradient id=\"bg-pc-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fde047\" stop-opacity=\"0.75\"/><stop offset=\"45%\" stop-color=\"#facc15\" stop-opacity=\"0.22\"/><stop offset=\"100%\" stop-color=\"#facc15\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-pc-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#0f172a\" stop-opacity=\"0.62\"/><stop offset=\"50%\" stop-color=\"#0f172a\" stop-opacity=\"0.15\"/><stop offset=\"100%\" stop-color=\"#0f172a\" stop-opacity=\"0.28\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-pc-sky)\"/><circle cx=\"475\" cy=\"64\" r=\"95\" fill=\"url(#bg-pc-glow)\"><animate attributeName=\"r\" values=\"88;102;88\" dur=\"5s\" repeatCount=\"indefinite\"/></circle><circle cx=\"475\" cy=\"64\" r=\"19\" fill=\"#fde047\"/><g fill=\"#f8fafc\" opacity=\"0.55\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-18 0;18 0;-18 0\" dur=\"14s\" repeatCount=\"indefinite\"/><path d=\"M 340 122 H 485 A 26 26 0 0 0 480 71 A 36 36 0 0 0 412 64 A 28 28 0 0 0 340 122 Z\"/></g><g fill=\"#e2e8f0\" opacity=\"0.38\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 0;-16 0;16 0\" dur=\"18s\" repeatCount=\"indefinite\"/><path d=\"M 520 148 H 695 A 28 28 0 0 0 689 93 A 40 40 0 0 0 612 85 A 30 30 0 0 0 520 148 Z\"/></g><rect width=\"800\" height=\"220\" fill=\"url(#bg-pc-scrim)\"/></svg>",
  "pouring": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Pouring Hero Background\"><defs><linearGradient id=\"bg-pr-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#090d16\"/><stop offset=\"55%\" stop-color=\"#172033\"/><stop offset=\"100%\" stop-color=\"#1e3a5f\"/></linearGradient><linearGradient id=\"bg-pr-drop\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/><stop offset=\"50%\" stop-color=\"#38bdf8\" stop-opacity=\"0.85\"/><stop offset=\"100%\" stop-color=\"#e0f2fe\" stop-opacity=\"0.95\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-pr-sky)\"/><g fill=\"#334155\" opacity=\"0.55\"><path d=\"M 220 58 H 540 A 26 26 0 0 0 535 7 A 38 38 0 0 0 450 -2 A 28 28 0 0 0 220 58 Z\"/><path d=\"M 450 66 H 770 A 26 26 0 0 0 765 15 A 38 38 0 0 0 680 6 A 28 28 0 0 0 450 66 Z\"/></g><g stroke=\"url(#bg-pr-drop)\" stroke-width=\"2.2\" stroke-linecap=\"round\"><line x1=\"280\" y1=\"10\" x2=\"256\" y2=\"62\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" repeatCount=\"indefinite\"/></line><line x1=\"340\" y1=\"30\" x2=\"316\" y2=\"82\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.18s\" repeatCount=\"indefinite\"/></line><line x1=\"400\" y1=\"5\" x2=\"376\" y2=\"57\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.36s\" repeatCount=\"indefinite\"/></line><line x1=\"460\" y1=\"25\" x2=\"436\" y2=\"77\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.54s\" repeatCount=\"indefinite\"/></line><line x1=\"520\" y1=\"12\" x2=\"496\" y2=\"64\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.12s\" repeatCount=\"indefinite\"/></line><line x1=\"580\" y1=\"32\" x2=\"556\" y2=\"84\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.30s\" repeatCount=\"indefinite\"/></line><line x1=\"640\" y1=\"8\" x2=\"616\" y2=\"60\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.48s\" repeatCount=\"indefinite\"/></line><line x1=\"700\" y1=\"28\" x2=\"676\" y2=\"80\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.62s\" repeatCount=\"indefinite\"/></line><line x1=\"760\" y1=\"15\" x2=\"736\" y2=\"67\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.24s\" repeatCount=\"indefinite\"/></line></g></svg>",
  "rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Rainy Hero Background\"><defs><linearGradient id=\"bg-rn-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#0f172a\"/><stop offset=\"55%\" stop-color=\"#1e293b\"/><stop offset=\"100%\" stop-color=\"#1e3a5f\"/></linearGradient><linearGradient id=\"bg-rn-drop\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/><stop offset=\"65%\" stop-color=\"#7dd3fc\" stop-opacity=\"0.75\"/><stop offset=\"100%\" stop-color=\"#bae6fd\" stop-opacity=\"0.9\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-rn-sky)\"/><g fill=\"#475569\" opacity=\"0.45\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-14 0;14 0;-14 0\" dur=\"16s\" repeatCount=\"indefinite\"/><path d=\"M 260 66 H 520 A 26 26 0 0 0 515 15 A 38 38 0 0 0 435 6 A 28 28 0 0 0 260 66 Z\"/><path d=\"M 480 74 H 740 A 26 26 0 0 0 735 23 A 38 38 0 0 0 655 14 A 28 28 0 0 0 480 74 Z\"/></g><g stroke=\"url(#bg-rn-drop)\" stroke-width=\"2\" stroke-linecap=\"round\"><line x1=\"310\" y1=\"30\" x2=\"294\" y2=\"66\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" repeatCount=\"indefinite\"/></line><line x1=\"385\" y1=\"10\" x2=\"369\" y2=\"46\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.3s\" repeatCount=\"indefinite\"/></line><line x1=\"460\" y1=\"40\" x2=\"444\" y2=\"76\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.6s\" repeatCount=\"indefinite\"/></line><line x1=\"535\" y1=\"15\" x2=\"519\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.2s\" repeatCount=\"indefinite\"/></line><line x1=\"610\" y1=\"35\" x2=\"594\" y2=\"71\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.5s\" repeatCount=\"indefinite\"/></line><line x1=\"685\" y1=\"20\" x2=\"669\" y2=\"56\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.8s\" repeatCount=\"indefinite\"/></line><line x1=\"745\" y1=\"45\" x2=\"729\" y2=\"81\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></line></g></svg>",
  "snowy-rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Snowy Rainy Hero Background\"><defs><linearGradient id=\"bg-sr-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#172033\"/><stop offset=\"55%\" stop-color=\"#293548\"/><stop offset=\"100%\" stop-color=\"#334155\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-sr-sky)\"/><g stroke=\"#7dd3fc\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\"0.75\"><line x1=\"330\" y1=\"20\" x2=\"314\" y2=\"56\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -30;-24 190\" dur=\"1.1s\" repeatCount=\"indefinite\"/></line><line x1=\"490\" y1=\"15\" x2=\"474\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -30;-24 190\" dur=\"1.1s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></line><line x1=\"650\" y1=\"25\" x2=\"634\" y2=\"61\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -30;-24 190\" dur=\"1.1s\" begin=\"0.7s\" repeatCount=\"indefinite\"/></line></g><g fill=\"#e0f2fe\"><circle cx=\"410\" cy=\"25\" r=\"3.2\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-8 -20;10 205\" dur=\"3.6s\" repeatCount=\"indefinite\"/></circle><circle cx=\"570\" cy=\"20\" r=\"3.4\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"8 -20;-10 205\" dur=\"3.9s\" begin=\"1.2s\" repeatCount=\"indefinite\"/></circle><circle cx=\"725\" cy=\"30\" r=\"3.0\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-6 -20;12 205\" dur=\"3.4s\" begin=\"0.6s\" repeatCount=\"indefinite\"/></circle></g></svg>",
  "snowy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Snowy Hero Background\"><defs><linearGradient id=\"bg-sn-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1e293b\"/><stop offset=\"55%\" stop-color=\"#334155\"/><stop offset=\"100%\" stop-color=\"#475569\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-sn-sky)\"/><g fill=\"#f1f5f9\"><circle cx=\"310\" cy=\"20\" r=\"3.2\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-8 -20;12 210\" dur=\"4.2s\" repeatCount=\"indefinite\"/></circle><circle cx=\"390\" cy=\"40\" r=\"2.6\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-10 200\" dur=\"5.1s\" begin=\"0.8s\" repeatCount=\"indefinite\"/></circle><circle cx=\"470\" cy=\"15\" r=\"3.6\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-12 -15;14 215\" dur=\"4.6s\" begin=\"1.5s\" repeatCount=\"indefinite\"/></circle><circle cx=\"550\" cy=\"35\" r=\"2.8\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"8 -25;-12 205\" dur=\"4.9s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></circle><circle cx=\"630\" cy=\"22\" r=\"3.4\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-10 -20;10 210\" dur=\"4.4s\" begin=\"2.1s\" repeatCount=\"indefinite\"/></circle><circle cx=\"710\" cy=\"30\" r=\"2.7\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -25;-8 205\" dur=\"5.3s\" begin=\"1.1s\" repeatCount=\"indefinite\"/></circle></g></svg>",
  "sunny": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Sunny Hero Background\"><defs><linearGradient id=\"bg-sun-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#0c4a6e\"/><stop offset=\"50%\" stop-color=\"#0369a1\"/><stop offset=\"100%\" stop-color=\"#0284c7\"/></linearGradient><radialGradient id=\"bg-sun-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fef08a\" stop-opacity=\"0.85\"/><stop offset=\"35%\" stop-color=\"#facc15\" stop-opacity=\"0.35\"/><stop offset=\"70%\" stop-color=\"#f59e0b\" stop-opacity=\"0.1\"/><stop offset=\"100%\" stop-color=\"#f59e0b\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-sun-disc\" x1=\"20%\" y1=\"15%\" x2=\"85%\" y2=\"85%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"55%\" stop-color=\"#facc15\"/><stop offset=\"100%\" stop-color=\"#ea580c\"/></linearGradient><linearGradient id=\"bg-sun-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#082f49\" stop-opacity=\"0.68\"/><stop offset=\"48%\" stop-color=\"#082f49\" stop-opacity=\"0.18\"/><stop offset=\"100%\" stop-color=\"#082f49\" stop-opacity=\"0.22\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-sun-sky)\"/><circle cx=\"485\" cy=\"68\" r=\"115\" fill=\"url(#bg-sun-glow)\"><animate attributeName=\"r\" values=\"105;124;105\" dur=\"5s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.8;1;0.8\" dur=\"5s\" repeatCount=\"indefinite\"/></circle><g stroke=\"#fde047\" stroke-width=\"2.2\" stroke-linecap=\"round\" opacity=\"0.65\"><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"0 485 68\" to=\"360 485 68\" dur=\"42s\" repeatCount=\"indefinite\"/><line x1=\"485\" y1=\"24\" x2=\"485\" y2=\"35\"/><line x1=\"485\" y1=\"101\" x2=\"485\" y2=\"112\"/><line x1=\"441\" y1=\"68\" x2=\"452\" y2=\"68\"/><line x1=\"518\" y1=\"68\" x2=\"529\" y2=\"68\"/><line x1=\"454\" y1=\"37\" x2=\"462\" y2=\"45\"/><line x1=\"508\" y1=\"91\" x2=\"516\" y2=\"99\"/><line x1=\"516\" y1=\"37\" x2=\"508\" y2=\"45\"/><line x1=\"462\" y1=\"91\" x2=\"454\" y2=\"99\"/></g><circle cx=\"485\" cy=\"68\" r=\"22\" fill=\"url(#bg-sun-disc)\"/><rect width=\"800\" height=\"220\" fill=\"url(#bg-sun-scrim)\"/></svg>",
  "tropical-cyclone": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Tropical Cyclone Hero Background\"><defs><linearGradient id=\"bg-tc-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#060b19\"/><stop offset=\"55%\" stop-color=\"#172554\"/><stop offset=\"100%\" stop-color=\"#312e81\"/></linearGradient><radialGradient id=\"bg-tc-eye\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.45\"/><stop offset=\"60%\" stop-color=\"#6366f1\" stop-opacity=\"0.15\"/><stop offset=\"100%\" stop-color=\"#0f172a\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-tc-sky)\"/><circle cx=\"585\" cy=\"105\" r=\"130\" fill=\"url(#bg-tc-eye)\"/><g fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\"0.55\"><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"360 585 105\" to=\"0 585 105\" dur=\"7s\" repeatCount=\"indefinite\"/><path d=\"M 585 75 C 625 75 655 102 648 140 C 640 170 605 184 570 180\"/><path d=\"M 585 135 C 545 135 515 108 522 70 C 530 40 565 26 600 30\"/><path d=\"M 555 105 C 555 65 582 35 620 42\"/><path d=\"M 615 105 C 615 145 588 175 550 168\"/></g><circle cx=\"585\" cy=\"105\" r=\"14\" fill=\"#090d16\" stroke=\"#7dd3fc\" stroke-width=\"2\" opacity=\"0.75\"/></svg>",
  "tropical-heat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Tropical Heat Hero Background\"><defs><linearGradient id=\"bg-th-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#27130c\"/><stop offset=\"50%\" stop-color=\"#7c2d12\"/><stop offset=\"100%\" stop-color=\"#c2410c\"/></linearGradient><radialGradient id=\"bg-th-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fef08a\" stop-opacity=\"0.8\"/><stop offset=\"40%\" stop-color=\"#fb923c\" stop-opacity=\"0.35\"/><stop offset=\"100%\" stop-color=\"#ef4444\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-th-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#1c0a06\" stop-opacity=\"0.65\"/><stop offset=\"52%\" stop-color=\"#1c0a06\" stop-opacity=\"0.15\"/><stop offset=\"100%\" stop-color=\"#1c0a06\" stop-opacity=\"0.28\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-th-sky)\"/><circle cx=\"485\" cy=\"64\" r=\"115\" fill=\"url(#bg-th-glow)\"><animate attributeName=\"r\" values=\"105;125;105\" dur=\"3.4s\" repeatCount=\"indefinite\"/></circle><circle cx=\"485\" cy=\"64\" r=\"22\" fill=\"#fde047\"/><g fill=\"none\" stroke=\"#fdba74\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\"0.42\"><path d=\"M 330 148 Q 365 136 400 148 T 470 148 T 540 148 T 610 148\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 4;0 -4;0 4\" dur=\"2.6s\" repeatCount=\"indefinite\"/></path><path d=\"M 360 174 Q 395 162 430 174 T 500 174 T 570 174 T 640 174\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -4;0 4;0 -4\" dur=\"3.1s\" repeatCount=\"indefinite\"/></path></g><rect width=\"800\" height=\"220\" fill=\"url(#bg-th-scrim)\"/></svg>",
  "tropical-monsoon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Tropical Monsoon Hero Background\"><defs><linearGradient id=\"bg-tm-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#041322\"/><stop offset=\"52%\" stop-color=\"#0c2d48\"/><stop offset=\"100%\" stop-color=\"#164e63\"/></linearGradient><linearGradient id=\"bg-tm-rain\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/><stop offset=\"50%\" stop-color=\"#38bdf8\" stop-opacity=\"0.85\"/><stop offset=\"100%\" stop-color=\"#e0f2fe\" stop-opacity=\"0.95\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-tm-sky)\"/><g stroke=\"url(#bg-tm-rain)\" stroke-width=\"2.3\" stroke-linecap=\"round\"><line x1=\"270\" y1=\"8\" x2=\"242\" y2=\"68\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" repeatCount=\"indefinite\"/></line><line x1=\"330\" y1=\"24\" x2=\"302\" y2=\"84\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.14s\" repeatCount=\"indefinite\"/></line><line x1=\"390\" y1=\"10\" x2=\"362\" y2=\"70\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.28s\" repeatCount=\"indefinite\"/></line><line x1=\"450\" y1=\"28\" x2=\"422\" y2=\"88\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.42s\" repeatCount=\"indefinite\"/></line><line x1=\"510\" y1=\"12\" x2=\"482\" y2=\"72\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.08s\" repeatCount=\"indefinite\"/></line><line x1=\"570\" y1=\"22\" x2=\"542\" y2=\"82\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.22s\" repeatCount=\"indefinite\"/></line><line x1=\"630\" y1=\"14\" x2=\"602\" y2=\"74\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.36s\" repeatCount=\"indefinite\"/></line><line x1=\"690\" y1=\"26\" x2=\"662\" y2=\"86\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.50s\" repeatCount=\"indefinite\"/></line><line x1=\"750\" y1=\"16\" x2=\"722\" y2=\"76\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.18s\" repeatCount=\"indefinite\"/></line></g><g fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.4\"><ellipse cx=\"420\" cy=\"204\" rx=\"18\" ry=\"4\"><animate attributeName=\"rx\" values=\"6;28\" dur=\"1.1s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.85;0\" dur=\"1.1s\" repeatCount=\"indefinite\"/></ellipse><ellipse cx=\"590\" cy=\"206\" rx=\"18\" ry=\"4\"><animate attributeName=\"rx\" values=\"6;28\" dur=\"1.1s\" begin=\"0.55s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.85;0\" dur=\"1.1s\" begin=\"0.55s\" repeatCount=\"indefinite\"/></ellipse></g></svg>",
  "windy-variant": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Windy Cloudy Hero Background\"><defs><linearGradient id=\"bg-wv-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1e293b\"/><stop offset=\"55%\" stop-color=\"#334155\"/><stop offset=\"100%\" stop-color=\"#1e3a5f\"/></linearGradient><linearGradient id=\"bg-wv-stream\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/><stop offset=\"50%\" stop-color=\"#bae6fd\" stop-opacity=\"0.65\"/><stop offset=\"100%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-wv-sky)\"/><g fill=\"#cbd5e1\" opacity=\"0.28\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-26 0;26 0;-26 0\" dur=\"9s\" repeatCount=\"indefinite\"/><path d=\"M 320 96 H 510 A 24 24 0 0 0 505 49 A 34 34 0 0 0 438 42 A 26 26 0 0 0 320 96 Z\"/></g><g fill=\"none\" stroke=\"url(#bg-wv-stream)\" stroke-linecap=\"round\"><path d=\"M 200 124 H 660 A 18 18 0 1 1 645 154\" stroke-width=\"3.5\" stroke-dasharray=\"170 260\"><animate attributeName=\"stroke-dashoffset\" from=\"430\" to=\"0\" dur=\"1.8s\" repeatCount=\"indefinite\"/></path><path d=\"M 260 168 H 580\" stroke-width=\"2.6\" stroke-dasharray=\"120 200\"><animate attributeName=\"stroke-dashoffset\" from=\"320\" to=\"0\" dur=\"2.2s\" repeatCount=\"indefinite\"/></path></g></svg>",
  "windy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Windy Hero Background\"><defs><linearGradient id=\"bg-wd-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#0f172a\"/><stop offset=\"55%\" stop-color=\"#1e3a5f\"/><stop offset=\"100%\" stop-color=\"#0c4a6e\"/></linearGradient><linearGradient id=\"bg-wd-stream\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/><stop offset=\"50%\" stop-color=\"#7dd3fc\" stop-opacity=\"0.7\"/><stop offset=\"100%\" stop-color=\"#e0f2fe\" stop-opacity=\"0\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-wd-sky)\"/><g fill=\"none\" stroke=\"url(#bg-wd-stream)\" stroke-linecap=\"round\"><path d=\"M 180 56 H 560 A 18 18 0 1 0 545 27\" stroke-width=\"3.2\" stroke-dasharray=\"140 240\"><animate attributeName=\"stroke-dashoffset\" from=\"380\" to=\"0\" dur=\"2.4s\" repeatCount=\"indefinite\"/></path><path d=\"M 220 108 H 680 A 20 20 0 1 1 664 140\" stroke-width=\"3.8\" stroke-dasharray=\"180 280\"><animate attributeName=\"stroke-dashoffset\" from=\"460\" to=\"0\" dur=\"1.9s\" repeatCount=\"indefinite\"/></path><path d=\"M 140 158 H 490 A 15 15 0 1 1 478 182\" stroke-width=\"2.8\" stroke-dasharray=\"120 220\"><animate attributeName=\"stroke-dashoffset\" from=\"340\" to=\"0\" dur=\"2.7s\" repeatCount=\"indefinite\"/></path></g></svg>"
};
const WX_BG_URL = {};
function bgUrl(name) {
  const k = WX_BG[name] ? name : "partlycloudy";
  if (!WX_BG_URL[k]) WX_BG_URL[k] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(WX_BG[k]);
  return WX_BG_URL[k];
}

function icon(name, size = 28) {
  return `<img class="wxi" src="${iconUrl(name)}" width="${size}" height="${size}" alt="">`;
}

// option defaults (also shown by the visual editor)
const TWC_DEFAULTS = {
  name: null,
  temperature: null,
  humidity: null,
  tide: null,
  sun: "sun.sun",
  show_hours: 24,
  show_hours_compact: 3,
  tropical_mode: true,
  climate: "auto",
  show_week: true,
  sea_temperature: null,
  pressure: null,
  pressure_offset: 0,
  elevation: null,
  pressure_trend: null,
  lightning_distance: null,
  lightning_counter: null,
  lightning_azimuth: null,
  lightning_alert_km: 15,
  cyclone: null,
  cyclone_alert_km: 400,
  radar_card: null,
  asset_path: null,
  wind_gust: null,
  language: "auto",
  solar_radiation: null,
  insights: true,
  alerts: null,
  alert_areas: null,
  alert_min_severity: "minor",
  alert_max_age: 24,
  rain_consensus: true,
  observed_condition: null,
  rain_rate: null,
  illuminance: null,
  illuminance_factor: 120,
  illuminance_max: null,
  dengue: null,
  breeding: null,
  beach: false,
  waves: null,
  beach_max_wave: 1.0,
  beach_max_uv: 8,
  best_max_feels: null,
  best_max_uv: 3,
  glow: true,
  nowcast: null,
  flood: false,
  flood_heavy_mm: 35,
  flood_very_heavy_mm: 90,
  activity: false,
  activity_max_wbgt: 28,
  units: "auto",
  indoor: null,
  indoor_mold_rh: 70,
  air_quality: null,
  pm25: null,
  sun_protection: false,
  skin_type: 2,
};

class TropicalWeatherCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    // night icons missing from a custom asset pack fall back to the day icon (error events do not bubble, so capture)
    this.shadowRoot.addEventListener("error", (e) => {
      const el = e.target;
      if (el && el.tagName === "IMG" && el.dataset && el.dataset.fb) { const fb = el.dataset.fb; delete el.dataset.fb; el.src = fb; }
    }, true);
    this._tab = "hourly";
    this._hourly = null;
    this._daily = null;
    this._subs = [];
    this._lastKey = "";
    this._u = { temp: "°C", speed: "km/h", press: "hPa", rain: "mm", dist: "km", height: "m" };
  }

  static getStubConfig(hass) {
    const states = (hass && hass.states) || {};
    const all = Object.keys(states).filter((e) => e.startsWith("weather.")).sort();
    const ok = all.filter((e) => !["unavailable", "unknown"].includes(states[e].state));
    const w = ok.find((e) => e === "weather.forecast_home") || ok[0] || all[0] || "weather.home";
    const cfg = { weather: w };
    const more = ok.filter((e) => e !== w).slice(0, 3);
    if (more.length) cfg.sources = [w, ...more];
    return cfg;
  }

  static async getConfigElement() {
    await twcLoadEditorParts();
    return document.createElement("tropical-weather-card-editor");
  }

  setConfig(config) {
    if (!config.weather) throw new Error("weather: set a weather entity (e.g. weather.home)");
    this._config = Object.assign({}, TWC_DEFAULTS, { sources: [config.weather] }, config);
    if (typeof this._config.alerts === "string") this._config.alerts = [this._config.alerts];
    if (typeof this._config.alert_areas === "string") this._config.alert_areas = [this._config.alert_areas];
    this._config.sources = Array.isArray(this._config.sources) ? [...this._config.sources] : [this._config.weather];
    if (!this._config.sources.includes(this._config.weather)) this._config.sources.unshift(this._config.weather);
    const ap = this._config.asset_path;
    if (ap != null && !/^[A-Za-z0-9_\-./~%]+$/.test(String(ap))) throw new Error("asset_path: use a plain path such as /local/tropical-weather/photoreal");
    if (ap) this._config.asset_path = String(ap).replace(/\/+$/, "");
    this.toggleAttribute("noglow", this._config.glow === false);
    if (this._config.best_max_feels != null) { const v = num(this._config.best_max_feels); if (v === null) throw new Error("best_max_feels: use a number"); this._config.best_max_feels = v; }
    for (const k of ["beach_max_wave", "beach_max_uv", "best_max_uv", "flood_heavy_mm", "flood_very_heavy_mm", "activity_max_wbgt"]) { const v = num(this._config[k]); if (v === null || v <= 0) throw new Error(`${k}: use a positive number`); this._config[k] = v; }
    if (this._config.flood_very_heavy_mm <= this._config.flood_heavy_mm) throw new Error("flood_very_heavy_mm: must be above flood_heavy_mm");
    this._config.indoor = twcIndoorRooms(this._config.indoor);
    const mrh = num(this._config.indoor_mold_rh);
    if (mrh === null || mrh < 50 || mrh > 95) throw new Error("indoor_mold_rh: use a humidity between 50 and 95 (%)");
    this._config.indoor_mold_rh = mrh;
    const um = String(this._config.units == null ? "auto" : this._config.units).toLowerCase();
    if (!["auto", "metric", "imperial"].includes(um)) throw new Error("units: use auto, metric or imperial");
    this._config.units = um;
    const sk = num(this._config.skin_type);
    if (sk === null || sk < 1 || sk > 6 || sk !== Math.round(sk)) throw new Error("skin_type: use a Fitzpatrick skin type from 1 to 6");
    this._config.skin_type = sk;
    this._lastKey = "";
  }

  getCardSize() { return 9; }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first || this._subscribedTo !== this._subKey()) this._subscribe();
    const c = this._config;
    const ids = [...c.sources, c.temperature, c.humidity, c.tide, c.sun, c.sea_temperature, c.pressure, c.pressure_trend, c.lightning_distance, c.lightning_counter, c.lightning_azimuth, c.cyclone, c.wind_gust, c.observed_condition, c.rain_rate, c.illuminance, c.dengue, c.breeding, c.waves, c.nowcast, c.air_quality, c.pm25, ...this._alertIds(), ...(c.indoor || []).flatMap((r) => [r.temperature, r.humidity])].filter(Boolean);
    if (this._radarEl) this._radarEl.hass = hass;
    this._trackLightning(first);
    const key = ids.map((id) => { const s = hass.states[id]; return s ? s.last_updated + s.state : "x"; }).join("|");
    if (key !== this._lastKey) { this._lastKey = key; this._queueRender(); }
  }

  // several forecasts, sensors and histories arrive within a few milliseconds: one render per frame for all of
  // them, and none while the view is closed (connectedCallback catches up)
  _queueRender() {
    if (this._raf || !this.isConnected) return;
    this._raf = requestAnimationFrame(() => { this._raf = 0; this._render(); });
  }

  connectedCallback() {
    if (this._hass && !this._subs.length) this._subscribe();
    this._queueRender();
    this._tick = setInterval(() => this._render(), 60000);
  }
  disconnectedCallback() {
    clearInterval(this._tick);
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
    this._unsubscribe();
  }

  async _unsubscribe() {
    this._subGen = (this._subGen || 0) + 1;
    const subs = this._subs; this._subs = [];
    for (const p of subs) { try { const u = await p; if (u) u(); } catch (e) { /* ignore */ } }
  }

  _subKey() { return [this._activeWeather(), ...(this._config.rain_consensus !== false ? this._config.sources : [])].join("|"); }

  _subscribe() {
    if (!this._hass || !this._hass.connection) return;
    this._unsubscribe();
    const wid = this._activeWeather();
    this._subscribedTo = this._subKey();
    const conn = this._hass.connection, gen = this._subGen;
    const last = (id, type) => (["unavailable", "unknown"].includes((this._state(id) || {}).state) ? null : fcGet(conn, id, type, this._dayKey(new Date(Date.now()))));
    this._hourly = last(wid, "hourly"); this._daily = last(wid, "daily"); this._srcHourly = {};
    // forecasts arrive in the units of their weather entity: converted to metric right away
    const sub = (id, type, cb) => {
      this._subs.push(conn.subscribeMessage((ev) => {
        if (gen !== this._subGen) return; // late answer of a subscription that was replaced
        const st = this._hass.states[id], units = st && st.attributes;
        const f = (Array.isArray(ev.forecast) ? ev.forecast : []).map((x) => wxMetric(x, units));
        fcSet(conn, id, type, this._dayKey(new Date(Date.now())), f);
        cb(f);
        this._queueRender();
      }, { type: "weather/subscribe_forecast", forecast_type: type, entity_id: id }).catch(() => { fcSet(conn, id, type, "", null); if (gen === this._subGen) { cb(null); this._queueRender(); } return null; }));
    };
    sub(wid, "hourly", (f) => { this._hourly = f; });
    sub(wid, "daily", (f) => { this._daily = f; });
    // hourly forecasts of the other sources: the rain outlook asks all models, not only the main one
    if (this._config.rain_consensus !== false) {
      for (const id of this._config.sources) {
        if (id === wid || !this._hass.states[id]) continue;
        const old = last(id, "hourly");
        if (old) this._srcHourly[id] = old;
        sub(id, "hourly", (f) => { if (f) this._srcHourly[id] = f; else delete this._srcHourly[id]; });
      }
    }
  }

  // observed weather right now (e.g. a camera check written into an input_select / sensor with
  // weather condition states); null when not set, unknown or (with a timestamp or observed_max_age) too old
  _observed() {
    const rate = this._gaugeRate();
    if (rate !== null && rate >= 0.2) return { cond: rate >= 10 ? "pouring" : "rainy", wet: true, src: "gauge", val: rate };
    const cam = this._cameraObs();
    const lux = this._luxSky();
    // without a rain gauge the camera is the only rain observer, so its rain beats the light sensor
    if (cam && cam.wet && rate === null) return { ...cam, src: "camera" };
    if (lux) return { cond: lux.cond, wet: false, src: "light", val: lux.lux };
    // a rain gauge reading 0 overrules rain the camera thinks it sees (dew, mist, drops on the lens)
    if (cam) return cam.wet ? { cond: "cloudy", wet: false, src: "camera" } : { ...cam, src: "camera" };
    return null;
  }

  // true when a rain gauge is set and reads no rain: the current hour is dry whatever the models say
  _gaugeDry() { const r = this._gaugeRate(); return r !== null && r < 0.2; }

  // rain rate in mm/h from the rain_rate option: a rate sensor (mm/h) is used as it is; an
  // accumulating sensor (mm, e.g. rain today) gives its increase over the last 15 minutes x 4
  _gaugeRate() {
    const id = this._config.rain_rate;
    const st = id && this._state(id);
    const v = st ? num(st.state) : null;
    if (v === null) return null;
    const unit = String(st.attributes.unit_of_measurement || "");
    // gauges reporting in inches (in, in/h) or cm are converted to mm
    const k = UNIT_IN.rain(1, unitKey(unit));
    if (/\/\s*h$|\/h$|per hour/i.test(unit) || st.attributes.device_class === "precipitation_intensity") return Math.max(v * k, 0);
    const pts = this._history(id, 15);
    if (!pts) return null;
    const first = pts.length ? pts[0].v : v;
    const rise = v >= first ? v - first : v; // a daily total that reset in between
    return Math.max(rise, 0) * 4 * k;
  }

  // sky from an outdoor light sensor: the 10-minute mean against the clear-sky illuminance for the
  // current sun elevation (Haurwitz irradiance x illuminance_factor lux per W/m2). Only by day
  // (sun above 10 deg); a sensor at its maximum (illuminance_max) counts as full sun.
  _luxSky() {
    const c = this._config;
    const id = c.illuminance;
    const st = id && this._state(id);
    const now = st ? num(st.state) : null;
    if (now === null) return null;
    const { lat, lon } = this._geo();
    const elev = sunElevation(Date.now(), lat, lon);
    if (elev < 10) return null;
    const pts = this._history(id, 10);
    const vals = (pts || []).map((p) => p.v).concat([now]);
    const lux = vals.reduce((a, b) => a + b, 0) / vals.length;
    if (!(lux >= 200)) return null; // even a dark monsoon sky gives a few thousand lux by day: less is a covered or faulty sensor
    const max = num(c.illuminance_max);
    const clear = irradiance(elev, 0) * (num(c.illuminance_factor) || 120);
    const ratio = max && lux >= 0.97 * max ? 1 : lux / clear;
    return { lux, ratio, cond: ratio >= 0.65 ? "sunny" : ratio >= 0.35 ? "partlycloudy" : "cloudy" };
  }

  // numeric history of an entity over the last minutes, cached for a minute; null until loaded
  _history(id, minutes) {
    this._hist = this._hist || {};
    const key = id + "|" + minutes;
    const h = this._hist[key];
    if (!h || (Date.now() - h.at > 60000 && !h.busy)) {
      const start = new Date(Date.now() - minutes * 60000).toISOString();
      const entry = { at: Date.now(), busy: true, pts: h ? h.pts : null };
      this._hist[key] = entry;
      this._hass.callApi("GET", `history/period/${encodeURIComponent(start)}?filter_entity_id=${encodeURIComponent(id)}&minimal_response&no_attributes`)
        .then((res) => {
          const rows = Array.isArray(res) && Array.isArray(res[0]) ? res[0] : [];
          entry.pts = rows.map((r) => ({ t: Date.parse(r.last_changed || r.last_updated), v: num(r.state) })).filter((p) => p.v !== null);
          entry.busy = false;
          this._queueRender();
        })
        .catch(() => { entry.busy = false; entry.pts = entry.pts || []; });
    }
    return this._hist[key].pts;
  }

  // the camera / observation entity (observed_condition)
  _cameraObs() {
    const id = this._config.observed_condition;
    const st = id && this._state(id);
    if (!st) return null;
    const cond = String(st.state);
    if (!["sunny", "clear-night", "partlycloudy", "cloudy", "fog", "windy", "rainy", "pouring", "lightning", "lightning-rainy", "snowy", "hail"].includes(cond)) return null;
    // The browser only gets last_changed/last_updated, and a source that keeps reporting the same
    // value (e.g. "sunny" all morning) never updates them - so they say nothing about freshness.
    // An age limit is applied only when the source carries its own timestamp attribute or when
    // observed_max_age is set explicitly; otherwise the source must switch to unknown when it stops.
    const a = st.attributes || {};
    const stamp = a.checked_at || a.last_check || a.observed_at || a.timestamp;
    const explicit = num(this._config.observed_max_age);
    if (stamp || explicit != null) {
      const seen = Date.parse(stamp || st.last_updated || st.last_changed);
      const maxAge = (explicit ?? 45) * 60000;
      if (!Number.isFinite(seen) || Date.now() - seen > maxAge) return null;
    }
    return { cond, wet: ["rainy", "pouring", "lightning-rainy", "hail"].includes(cond) };
  }

  // true when a forecast entry covers the current moment
  // where the condition shown in the hero comes from
  _srcLine(obs) {
    if (!obs) return esc(T("src_model"));
    if (obs.src === "gauge") return `<span class="gold">●</span> ${esc(T("src_gauge"))} · ${this._fv("rain", obs.val, this._u.rain === "in" ? 2 : 1)}&nbsp;${this._u.rain}/h`;
    if (obs.src === "light") return `<span class="gold">●</span> ${esc(T("src_light"))} · ${obs.val >= 1000 ? Math.round(obs.val / 1000) + "&nbsp;klx" : Math.round(obs.val) + "&nbsp;lx"}`;
    return `<span class="gold">●</span> ${esc(T("src_camera"))}`;
  }

  _isNowHour(x) { const t = Date.parse(x.datetime); return t <= Date.now() && Date.now() < t + 3600000; }

  // rain votes of all models for the hour of a main-forecast entry: a model votes "rain" with a
  // probability of 50 % or more, or - if it gives no probability (Met.no, TMD) - 0.3 mm or more
  _rainVote(x) {
    const t = Date.parse(x.datetime);
    const wet = (e) => { const pp = num(e.precipitation_probability); return pp !== null ? pp >= 50 : (num(e.precipitation) || 0) >= 0.3; };
    const entries = [x];
    for (const list of Object.values(this._srcHourly || {})) {
      const e = (list || []).find((y) => Math.abs(Date.parse(y.datetime) - t) < 1800000);
      if (e) entries.push(e);
    }
    const votes = entries.filter(wet).length;
    const mms = entries.map((e) => num(e.precipitation) || 0).sort((a, b) => a - b);
    const mid = mms.length % 2 ? mms[(mms.length - 1) / 2] : (mms[mms.length / 2 - 1] + mms[mms.length / 2]) / 2;
    const res = { votes, n: entries.length, frac: votes / entries.length, mm: mid, thunder: entries.some((e) => String(e.condition).startsWith("lightning")) };
    // what is seen outside beats every model for the current hour
    const obs = this._isNowHour(x) && this._observed();
    if (!obs && this._isNowHour(x) && this._gaugeDry()) return { ...res, votes: 0, frac: 0, mm: 0, thunder: false, observed: true };
    if (obs) return { ...res, votes: obs.wet ? res.n : 0, frac: obs.wet ? 1 : 0, mm: obs.wet ? (obs.src === "gauge" ? obs.val : Math.max(res.mm, obs.cond === "pouring" ? 5 : 1)) : 0, thunder: obs.wet && res.thunder, observed: true };
    return res;
  }

  // dengue situation from a Mosquito Watch level sensor (any country or the world source) (or any sensor with low/normal/elevated/high)
  _dengueLine() {
    const st = this._state(this._config.dengue);
    if (!st || !["low", "normal", "elevated", "high"].includes(st.state)) return "";
    const col = { low: "#4fc3f7", normal: "#4caf50", elevated: "#ffc107", high: "#f44336" }[st.state];
    const a = st.attributes;
    // weekly sources report the last 4 weeks; the world source (monthly) reports the last month
    const weekly = a.cases_last_4_weeks != null;
    const n = num(weekly ? a.cases_last_4_weeks : a.cases_last_month);
    const exp = num(weekly ? a.expected_last_4_weeks : a.expected_last_month);
    const tip = n !== null && exp !== null ? ` title="${n} / ${exp}"` : "";
    const prov = (LANG === "th" && (a.province_th || a.region_local)) || a.region_name || a.province || "";
    let text = T("dengue", { p: prov, l: trusted(T("dg_" + st.state)), n: n ?? "–" }).replace(/ +([:：])/, "$1");
    if (!weekly) text = text.split(" · ")[0];
    return `<span class="ts dgl" style="color:${col}"${tip}>${text}</span>`;
  }

  // breeding pressure from the Mosquito Watch breeding outlook sensor (state low / moderate / high, attribute score 0-100)
  _breeding() {
    const st = this._state(this._config.breeding);
    if (!st || !["low", "moderate", "high"].includes(st.state)) return null;
    const score = num(st.attributes.score);
    const sc = score !== null ? Math.max(0, Math.min(5, score / 20)) : { low: 1, moderate: 3, high: 5 }[st.state];
    const col = { low: "#4caf50", moderate: "#ffc107", high: "#f44336" }[st.state];
    const r7 = num(st.attributes.rain_last_7_days), r14 = num(st.attributes.rain_8_to_14_days_ago);
    const tip = r7 !== null && r14 !== null ? ` title="${esc(this._fu("rain", r7 + r14))} / 14 d${score !== null ? " · " + esc(Math.round(score)) : ""}"` : "";
    return { sc, html: `<span class="ts dgl" style="color:${col}"${tip}>${T("breeding", { l: trusted(T("uv." + st.state)) })}</span>` };
  }

  // wave height in m: a plain sensor (state in m) or a Sea State sensor with a wave_height_m attribute;
  // an hourly list in the forecast attribute ({time|datetime, wave_height|wave_height_m}) is used when present
  _waves() {
    const st = this._state(this._config.waves);
    if (!st) return null;
    const a = st.attributes || {};
    const now = toMetric("height", st.state, a.unit_of_measurement) ?? num(a.wave_height_m) ?? num(a.wave_height);
    const fc = Array.isArray(a.forecast) ? a.forecast.map((x) => {
      if (!x || typeof x !== "object") return null;
      const t = typeof x.time === "number" ? x.time * (x.time < 1e12 ? 1000 : 1) : Date.parse(x.time ?? x.datetime);
      const h = num(x.wave_height) ?? num(x.wave_height_m);
      return Number.isFinite(t) && h !== null ? { t, h } : null;
    }).filter(Boolean).sort((p, q) => p.t - q.t) : [];
    if (now === null && !fc.length) return null;
    const at = (t) => { if (fc.length) { let best = null; for (const x of fc) if (Math.abs(x.t - t) <= 3 * 3600000 && (!best || Math.abs(x.t - t) < Math.abs(best.t - t))) best = x; if (best) return best.h; } return now; };
    return { now, at };
  }

  _beachTile(rows, dayKey, today, cap) {
    const c = this._config, { lat, lon } = this._geo();
    const tide = this._tideNow(), wv = this._waves();
    if (!tide && !wv) return "";
    // share of the local tidal range: 0 = low water, 1 = high water
    const tideFrac = (t) => {
      if (!tide) return 1;
      const h = tide.heightAt(t);
      const near = tide.p.filter((x) => Math.abs(x.t - t) <= 13 * 3600000).map((x) => x.h);
      if (h === null || near.length < 2) return 1;
      const lo = Math.min(...near), hi = Math.max(...near);
      return hi - lo < 0.05 ? 1 : (h - lo) / (hi - lo);
    };
    const ok = (r) => {
      const lh = this._localHour(r.t), mid = r.t + 1800000;
      if (lh < 6 || lh > 18 || sunElevation(mid, lat, lon) < 5) return false;
      if (r.pp >= 30 || r.storm || (r.uv ?? 0) >= c.beach_max_uv) return false;
      const w = wv ? wv.at(mid) : null;
      if (w !== null && w >= c.beach_max_wave) return false;
      return tideFrac(mid) >= 0.3;
    };
    const now = Date.now();
    const good = rows.filter((r) => r.t + 3600000 > now && ok(r));
    const wins = [];
    for (const r of good) { const w = wins[wins.length - 1]; if (w && r.t - w.end <= 3600000) w.end = r.t; else wins.push({ start: r.t, end: r.t }); }
    const span = (w) => `${w.start <= now ? T("now") : this._hh(w.start)}–${this._hh(w.end + 3600000)}`;
    const dayOf = (w) => cap(dayKey(w.start) === today ? T("today") : T("tomorrow"));
    const w1 = wins[0], w2 = wins[1];
    const wNow = wv && wv.now !== null ? this._ut("waves", { w: wv.now }, { w: "height" }) : "";
    const tNow = tide ? (tide.rising ? "▲ " + T("rising") : "▼ " + T("falling")) : "";
    const extra = [wNow, tNow].filter(Boolean).join(" · ");
    const sub = w1 ? dayOf(w1) + (w2 && dayOf(w2) === dayOf(w1) ? ` · + ${span(w2)}` : "") : T("none_today");
    return `<div class="tile ins"><span class="tl">${T("beach")}</span><img class="tic" src="${TILE_ICONS.beach}" alt=""><b class="sm">${w1 ? span(w1) : "–"}</b><span class="ts">${sub}</span>${extra ? `<span class="ts dgl">${extra}</span>` : ""}</div>`;
  }

  // minute-by-minute rain (e.g. Pirate Weather minutely): attribute data or minutely, a list of
  // {time (unix s or ISO), precipIntensity mm/h, precipProbability 0-1}; only fresh lists are used
  _nowcast() {
    const st = this._state(this._config.nowcast);
    if (!st) return null;
    let list = st.attributes.data ?? st.attributes.minutely;
    if (list && !Array.isArray(list) && Array.isArray(list.data)) list = list.data;
    if (!Array.isArray(list)) return null;
    const now = Date.now();
    // a list fetched more than 15 minutes ago is outdated (the sensor is refreshed on demand)
    const t0 = list.length && list[0] && typeof list[0] === "object" ? (typeof list[0].time === "number" ? list[0].time * (list[0].time < 1e12 ? 1000 : 1) : Date.parse(list[0].time ?? list[0].timeISO ?? list[0].datetime)) : NaN;
    if (!Number.isFinite(t0) || t0 < now - 15 * 60000) return null;
    const m = list.slice(0, 180).map((x) => {
      if (!x || typeof x !== "object") return null;
      const t = typeof x.time === "number" ? x.time * (x.time < 1e12 ? 1000 : 1) : Date.parse(x.time ?? x.timeISO ?? x.datetime);
      const i = num(x.precipIntensity) ?? num(x.precip_intensity) ?? num(x.precipitation) ?? num(x.intensity) ?? 0;
      let p = num(x.precipProbability) ?? num(x.precip_probability) ?? num(x.probability) ?? 1;
      if (p > 1) p /= 100;
      return Number.isFinite(t) ? { t, wet: i >= 0.1 && p >= 0.5 } : null;
    }).filter((x) => x && x.t + 60000 > now && x.t < now + 3 * 3600000).sort((a, b) => a.t - b.t);
    if (m.length < 10 || m[0].t > now + 20 * 60000) return null;
    const obs = this._observed();
    // a camera, gauge or light sensor reporting dry right now beats "rain now" of the minute forecast
    let k = 0;
    if (obs && !obs.wet) while (k < m.length && m[k].t < now + 5 * 60000) k++;
    const s = m.findIndex((x, i) => i >= k && x.wet);
    if (s < 0 || m[s].t > now + 60 * 60000) return null;
    let e = s; while (e + 1 < m.length && m[e + 1].wet) e++;
    const open = e === m.length - 1;
    const mins = Math.round((m[e].t + 60000 - Math.max(now, m[s].t)) / 60000);
    const ends = open ? "60+" : String(mins);
    if (m[s].t <= now + 60000) return T(open ? "nc_hour" : "nc_now", { t: this._fmtTime(new Date(m[e].t + 60000)) });
    return T("nc_from", { t: this._fmtTime(new Date(m[s].t)), m: ends });
  }

  // probability used by the day insights: share of models expecting rain when several models are there
  _ppAt(x) {
    const v = this._rainVote(x);
    return v.n >= 2 || v.observed ? Math.round(v.frac * 100) : (num(x.precipitation_probability) || 0);
  }

  // ---------- helpers ----------
  // asset_path: folder under /local with icons/<key>.svg and backgrounds/bg-<key>.svg (e.g. a photorealistic pack); built-in vector pack otherwise
  _iconUrl(name) { const p = this._config.asset_path; return p ? `${p}/icons/${WX_ICONS[name] ? name : "partlycloudy"}.svg?v=${TWC_VERSION}` : iconUrl(name); }
  _bgUrl(name) { const p = this._config.asset_path; return p ? `${p}/backgrounds/bg-${WX_BG[name] ? name : "partlycloudy"}.svg?v=${TWC_VERSION}` : bgUrl(name); }
  _icon(name, size = 28) {
    const fb = NIGHT_FALLBACK[name] && this._config.asset_path ? ` data-fb="${esc(this._iconUrl(NIGHT_FALLBACK[name]))}"` : "";
    return `<img class="wxi" src="${esc(this._iconUrl(name))}" width="${size}" height="${size}" alt=""${fb}>`;
  }
  _tz() { return (this._hass && this._hass.config && this._hass.config.time_zone) || undefined; }
  _fmtTime(d) { return dtf("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: this._tz() }).format(d); }
  _fmtHour(d) { return dtf("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: this._tz() }).format(d).replace(/\D/g, "") + ":00"; }
  _dayName(d) {
    const loc = (INTL_LOCALE[LANG] || LANG) + "-u-nu-latn";
    try { return dtf(loc, { weekday: "short", timeZone: this._tz() }).format(d).replace(/\.$/, ""); }
    catch (e) { return dtf("en-US", { weekday: "short", timeZone: this._tz() }).format(d); }
  }
  _lang() {
    const c = this._config.language;
    const want = c && c !== "auto" ? c : ((this._hass.locale && this._hass.locale.language) || this._hass.language || "en");
    return resolveLang(want);
  }
  _state(id) { return id && this._hass.states[id] ? this._hass.states[id] : null; }
  // attribute of an entity; temperature, wind, pressure and rain of a weather entity in metric units
  _attr(id, a) { const s = this._state(id); return s ? num(this._wx(id)[a]) : null; }
  _wx(id) {
    const s = this._state(id);
    if (!s) return {};
    this._wxc = this._wxc || new WeakMap();
    let r = this._wxc.get(s);
    if (!r) { r = wxMetric(s.attributes || {}, s.attributes || {}); this._wxc.set(s, r); }
    return r;
  }
  // display units: option units (auto = the units of the main weather entity, else Home Assistant's unit system)
  _unitSet() {
    const mode = this._config.units || "auto";
    if (mode === "metric") return { temp: "°C", speed: "km/h", press: "hPa", rain: "mm", dist: "km", height: "m" };
    if (mode === "imperial") return { temp: "°F", speed: "mph", press: "inHg", rain: "in", dist: "mi", height: "ft" };
    const st = this._hass && this._state(this._activeWeather()), a = (st && st.attributes) || {};
    const us = (this._hass && this._hass.config && this._hass.config.unit_system) || {};
    const t = unitKey(a.temperature_unit || us.temperature);
    const sp = { "km/h": "km/h", mph: "mph", "m/s": "m/s", kn: "kn", kt: "kn", knots: "kn", "ft/s": "mph" }[unitKey(a.wind_speed_unit)];
    const pr = { hpa: "hPa", mbar: "mbar", inhg: "inHg", mmhg: "mmHg", psi: "inHg", kpa: "hPa", pa: "hPa", cbar: "hPa" }[unitKey(a.pressure_unit)];
    const imp = /f$/.test(t);
    const mi = unitKey(us.length) === "mi" || unitKey(a.visibility_unit) === "mi";
    return { temp: imp ? "°F" : "°C", speed: sp || (imp ? "mph" : "km/h"), press: pr || (imp ? "inHg" : "hPa"),
      rain: /^in/.test(unitKey(a.precipitation_unit)) || (!a.precipitation_unit && imp) ? "in" : "mm", dist: mi ? "mi" : "km", height: mi ? "ft" : "m" };
  }
  // metric value -> display unit (number); a temperature difference with delta = true
  _cv(kind, v, delta) {
    if (v === null || v === undefined || !Number.isFinite(v)) return null;
    const u = this._u[kind];
    if (kind === "temp" && delta) return u === "°F" ? v * 1.8 : v;
    const f = UNIT_OUT[kind][u];
    return f ? f(v) : v;
  }
  // formatted value in the display unit (no unit); dec overrides the decimals of the unit
  _fv(kind, v, dec, delta) {
    const x = this._cv(kind, v, delta);
    if (x === null) return "–";
    const d = dec ?? UNIT_DEC[this._u[kind]] ?? 0;
    const r = x.toFixed(d);
    return /^-0(\.0+)?$/.test(r) ? r.slice(1) : r;
  }
  // value with its unit: "12 km/h", "0.12 in", "29.92 inHg"
  _fu(kind, v, dec) { return `${this._fv(kind, v, dec)} ${this._u[kind]}`; }
  // degrees without the letter, as everywhere in the card: "31°"
  _deg(v, dec) { return v === null || v === undefined || !Number.isFinite(v) ? "–" : this._fv("temp", v, dec) + "°"; }
  // translation with metric values in vars: values of `kinds` ({var: "rain" | "height" | "dist"}) are shown in the
  // display unit; when that is not metric, the metric unit word of the translation is replaced by the new unit
  _ut(key, vars, kinds, fmt = {}) {
    const out = Object.assign({}, vars), marks = [];
    for (const k in kinds) {
      const kind = kinds[k], u = this._u[kind], conv = UNIT_OUT[kind][u];
      const val = conv ? conv(vars[k]) : vars[k];
      const txt = fmt[k] ? fmt[k](val, u) : (Number.isFinite(val) ? val.toFixed(UNIT_DEC[u] ?? 0) : "–");
      if (!conv) { out[k] = txt; continue; }
      out[k] = trusted("\u0001" + marks.length + "\u0002");
      marks.push({ kind, html: `${esc(txt)} ${esc(u)}` });
    }
    let s = T(key, out);
    marks.forEach((m, i) => {
      const mk = "\u0001" + i + "\u0002", w = UNIT_WORDS[m.kind];
      const after = new RegExp(mk + "\\s*(?:" + w + ")(?![A-Za-z])"), before = new RegExp("(?:" + w + ")\\s*" + mk);
      s = after.test(s) ? s.replace(after, m.html) : before.test(s) ? s.replace(before, m.html) : s.split(mk).join(m.html);
    });
    return s;
  }

  _zone() {
    const z = this._config.climate;
    if (z && z !== "auto" && HEAT_BANDS[z]) return z;
    return climateZone(this._hass && this._hass.config && this._hass.config.latitude);
  }
  _heatFrom() { return HEAT_BANDS[this._zone()][1][0]; }

  // main weather entity, or the first working one from sources when it is unavailable
  _activeWeather() {
    const ok = (id) => { const st = this._hass && this._hass.states[id]; return st && !["unavailable", "unknown"].includes(st.state); };
    const c = this._config;
    if (ok(c.weather)) return c.weather;
    return (c.sources || []).find(ok) || c.weather;
  }

  // numeric state; with a kind ("temp", "speed", "press", "rain", "dist", "height") converted from its unit to metric
  _num(id, kind) {
    const s = this._state(id);
    const v = s ? num(s.state) : null;
    if (v === null || !kind) return v;
    return toMetric(kind, v, s.attributes && s.attributes.unit_of_measurement);
  }

  _localPressure() {
    // station pressure -> sea-level pressure (barometric formula), so it compares with the models
    const p = this._num(this._config.pressure, "press");
    if (p === null) return null;
    const h = num(this._config.elevation) ?? num(this._hass.config && this._hass.config.elevation) ?? 0;
    const t = this._num(this._config.temperature, "temp") ?? this._attr(this._activeWeather(), "temperature") ?? 15;
    const msl = h > 0 ? p * Math.pow(1 - (0.0065 * h) / (t + 0.0065 * h + 273.15), -5.257) : p;
    return msl + (num(this._config.pressure_offset) || 0);
  }

  // ---------- thunderstorm tracking (Blitzortung: distance = nearest strike, updates per strike) ----------
  _trackLightning(first) {
    const id = this._config.lightning_distance;
    if (!id) return;
    this._lhist = this._lhist || [];
    if (first && this._hass.callWS) {
      this._hass.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - 3600000).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false })
        .then((r) => {
          const lu = this._hass.states[id] && this._hass.states[id].attributes.unit_of_measurement;
          const pts = (r[id] || []).map((x) => ({ t: (x.lu || x.lc) * 1000, d: toMetric("dist", x.s, lu) })).filter((x) => x.d !== null);
          const seen = new Set(this._lhist.map((x) => x.t));
          this._lhist = [...pts.filter((x) => !seen.has(x.t)), ...this._lhist].sort((a, b) => a.t - b.t);
          this._queueRender();
        }).catch(() => null);
    }
    const s = this._hass.states[id];
    const d = s ? toMetric("dist", s.state, s.attributes && s.attributes.unit_of_measurement) : null;
    if (d !== null) {
      const t = Date.parse(s.last_changed);
      if (!this._lhist.length || this._lhist[this._lhist.length - 1].t !== t) this._lhist.push({ t, d });
    }
    const cut = Date.now() - 2 * 3600000;
    this._lhist = this._lhist.filter((x) => x.t > cut);
  }

  _stormTrack() {
    const now = Date.now(), pts = (this._lhist || []).filter((x) => x.t > now - 40 * 60000);
    const res = { trend: null, eta: null, until: null };
    // 30/30 rule: indoors until 30 min after the last strike within 10 km
    const near = (this._lhist || []).filter((x) => x.d <= 10 && x.t > now - 30 * 60000);
    if (near.length) res.until = near[near.length - 1].t + 30 * 60000;
    if (pts.length < 3 || pts[pts.length - 1].t - pts[0].t < 6 * 60000) return res;
    const n = pts.length, mx = pts.reduce((a, p) => a + p.t, 0) / n, my = pts.reduce((a, p) => a + p.d, 0) / n;
    const slope = pts.reduce((a, p) => a + (p.t - mx) * (p.d - my), 0) / pts.reduce((a, p) => a + (p.t - mx) ** 2, 0) * 60000; // km per min
    const last = pts[n - 1].d;
    if (slope < -0.15) { res.trend = "approach"; res.eta = Math.min(180, Math.round(last / -slope)); }
    else if (slope > 0.15) res.trend = "away";
    else res.trend = "steady";
    return res;
  }

  // ---------- tropical day insights ----------
  _ahead(hours) {
    const now = Date.now();
    return (this._hourly || []).filter((x) => Date.parse(x.datetime) + 3600000 > now).slice(0, hours);
  }
  _geo() { const c = this._hass.config || {}; return { lat: num(c.latitude) ?? 0, lon: num(c.longitude) ?? 0 }; }
  _hh(t) { return dtf("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: this._tz() }).format(new Date(t)).replace(/\D/g, ""); }
  _localHour(t) { return parseInt(this._hh(t), 10); }

  _insights(temp, ws) {
    const h = this._ahead(30);
    if (h.length < 6) return "";
    const { lat, lon } = this._geo();
    const a = this._wx(this._activeWeather());
    const hot = this._heatFrom();
    const rows = h.map((x) => {
      const t = Date.parse(x.datetime), elev = sunElevation(t + 1800000, lat, lon);
      const g = irradiance(elev, num(x.cloud_coverage));
      return { t, elev, g, pp: this._ppAt(x), mm: num(x.precipitation) || 0, rh: num(x.humidity), app: num(x.apparent_temperature) ?? num(x.temperature),
        temp: num(x.temperature), wind: num(x.wind_speed) || 0, uv: num(x.uv_index), storm: String(x.condition).startsWith("lightning"),
        asph: asphaltTemp(num(x.temperature) ?? 28, g, num(x.wind_speed) || 0) };
    });
    const tiles = [];

    // 1) paws / asphalt
    const measured = this._num(this._config.solar_radiation);
    const gNow = measured ?? irradiance(sunElevation(Date.now(), lat, lon), num(a.cloud_coverage));
    const asNow = asphaltTemp(temp ?? num(a.temperature) ?? 28, gNow, ws || 0);
    const pl = asNow < 40 ? ["paws_ok", "#4caf50"] : asNow < 52 ? ["paws_hot", "#ff9800"] : ["paws_danger", "#f44336"];
    let pawSub = T(pl[0]);
    if (asNow >= 40) { const ok = rows.find((r) => r.t > Date.now() && r.asph < 40 && r.pp < 50); if (ok) pawSub += ` · ${T("walk_from", { t: this._fmtTime(new Date(ok.t)) })}`; }
    tiles.push(`<div class="tile ins"><span class="tl">${T("paws")}</span><img class="tic" src="${TILE_ICONS.paws}" alt=""><b style="color:${pl[1]}">${this._deg(asNow)}</b><span class="ts">${pawSub}</span></div>`);

    // 2) best time outside: dry, below the hot band, no thunder, 05-22 h local
    // from civil dawn (sun above -6 deg) until 22 h local
    // comfortable outside: after dawn, until 22 h, dry, no thunder, UV below "high" and feels-like a step below the hot band
    // mornings from civil dawn; evenings count after dark too (until 22 h), when the tropics are most comfortable
    // default: feels-like within the "comfortable" band of the climate zone (tropical < 32 deg) and UV below 3 (no sun protection needed)
    const comfy = this._config.best_max_feels ?? HEAT_BANDS[this._zone()][0][0];
    const maxUv = this._config.best_max_uv;
    const good = rows.slice(0, 30).filter((r) => { const lh = this._localHour(r.t); return (lh >= 12 || sunElevation(r.t, lat, lon) > -6) && lh <= 21 && lh >= 4 && r.pp < 30 && !r.storm && (r.app ?? 99) < comfy && (r.uv ?? 0) < maxUv; });
    const wins = [];
    for (const r of good) {
      const w = wins[wins.length - 1];
      if (w && r.t - w.end <= 3600000) w.end = r.t; else wins.push({ start: r.t, end: r.t });
    }
    const dayKey = (t) => dtf("en-CA", { timeZone: this._tz() }).format(new Date(t));
    const today = dayKey(Date.now());
    const cap = (x) => String(x).charAt(0).toUpperCase() + String(x).slice(1);
    const dayOf = (w) => cap(dayKey(w.start) === today ? T("today") : T("tomorrow"));
    const span = (w) => `${w.start <= Date.now() ? T("now") : this._hh(w.start)}–${this._hh(w.end + 3600000)}`;
    // air quality (optional sensors): from "Unhealthy" on there is no good window, "Unhealthy for sensitive groups" adds a note
    const air = this._air();
    const airBad = !!air && air.lvl !== null && air.lvl >= 3, airSens = !!air && air.lvl === 2;
    const w1 = airBad ? null : wins[0], w2 = airBad ? null : wins[1];
    const bestSub = airBad ? T("aq_bad") : w1 ? dayOf(w1) + (w2 ? ` · + ${dayOf(w2) !== dayOf(w1) ? dayOf(w2) + " " : ""}${span(w2)}` : "") : T("none_today");
    tiles.push(`<div class="tile ins"><span class="tl">${T("best_time")}</span><img class="tic" src="${TILE_ICONS.best}" alt=""><b class="sm">${w1 ? span(w1) : "–"}</b><span class="ts">${bestSub}</span>${airSens ? `<span class="ts dgl aqn">${T("aq_sensitive")}</span>` : ""}</div>`);

    // 3) laundry: daylight hours (sun > 12 deg) without rain from now, or tomorrow when it is dark
    const isDay = (r) => r.elev > 12;
    let day = rows.filter((r) => r.t + 3600000 > Date.now());
    let prefix = "";
    if (!day.length || !isDay(day[0])) { const nx = day.findIndex(isDay); day = nx >= 0 ? day.slice(nx) : []; if (nx > 0 && day.length && this._localHour(day[0].t) < 12 && new Date(day[0].t).getDate() !== new Date().getDate()) prefix = T("tomorrow") + " · "; }
    // the current hour uses your own humidity sensor when there is one; rain = more than half of the models expect it (a tie is not rain)
    const rhNow = this._num(this._config.humidity) ?? num(a.humidity);
    const rhOf = (r, i) => (i === 0 && rhNow !== null && r.t <= Date.now() ? rhNow : (r.rh ?? 80));
    let n = 0;
    while (n < day.length && isDay(day[n]) && day[n].pp <= 50 && rhOf(day[n], n) < 92) n++;
    const dayLen = day.findIndex((r) => !isDay(r));
    // drying time: about 1.5 h in sun below 65 % humidity, 2.5 h below 80 %, otherwise 4 h
    const rhRef = n ? rhOf(day[0], 0) : 99;
    const need = rhRef < 65 ? 1.5 : rhRef < 80 ? 2.5 : 4;
    const from = Math.max(Date.now(), day.length ? day[0].t : Date.now());
    const until = n < day.length ? day[n].t : (day.length ? day[day.length - 1].t + 3600000 : from);
    const avail = n ? Math.max(0, (until - from) / 3600000) : 0;
    let lSub, lCol, lMark = "✓";
    if (n && avail >= need && (dayLen === -1 ? n === day.length : n >= dayLen)) { lSub = prefix + T("dries_all_day"); lCol = "#4caf50"; }
    else if (n && avail >= need) { lSub = prefix + T("dries_until", { t: this._fmtTime(new Date(until)) }); lCol = "#ffc107"; }
    else if (n && avail >= 0.5) { lSub = prefix + T("dries_until", { t: this._fmtTime(new Date(until)) }); lCol = "#ff9800"; lMark = "≈"; }
    else if (n && n < day.length) { lSub = prefix + T("rain_from", { t: this._fmtTime(new Date(until)) }); lCol = "#ff9800"; lMark = "≈"; }
    else { lSub = prefix + T("laundry_bad"); lCol = "#f44336"; lMark = "✗"; }
    tiles.push(`<div class="tile ins"><span class="tl">${T("laundry")}</span><img class="tic" src="${TILE_ICONS.laundry}" alt=""><b class="sm" style="color:${lCol}">${lMark}</b><span class="ts">${lSub}</span></div>`);

    // 4) mosquitoes (Aedes). Two parts:
    //    breeding pressure (how many there are): warm 26-32 deg, humid, recent / coming rain = breeding water
    //    biting activity (whether they bite right now): Aedes are day biters with peaks in the hours after
    //    sunrise and before sunset, little activity at night; heat, wind and rain keep them grounded.
    //    The tile shows pressure x activity, so it follows the day instead of staying "high" for 24 h.
    const nx24 = rows.slice(0, 24);
    const tm = nx24.reduce((s2, r) => s2 + (r.temp ?? 28), 0) / nx24.length, rh = nx24.reduce((s2, r) => s2 + (r.rh ?? 75), 0) / nx24.length;
    const rain48 = rows.reduce((s2, r) => s2 + r.mm, 0) + (num((this._daily || [])[0]?.precipitation) || 0);
    let sc = tm >= 26 && tm <= 32 ? 2 : tm >= 22 && tm <= 35 ? 1 : 0;
    sc += rh >= 70 ? 1 : 0; sc += rain48 >= 20 ? 2 : rain48 >= 5 ? 1 : 0;
    // measured breeding pressure (Mosquito Watch: rain of the last 14 days, temperature, humidity) replaces the forecast estimate
    const br = this._breeding();
    if (br) sc = br.sc;
    const now = Date.now();
    const cur = rows.find((r) => r.t <= now && now < r.t + 3600000) || rows[0];
    const eNow = sunElevation(now, lat, lon);
    const actNow = mosquitoActivity(eNow, sunElevation(now + 1800000, lat, lon) > eNow, cur);
    const risk = (sc / 5) * actNow;
    const ml = risk >= 0.6 ? ["uv.high", "#f44336"] : risk >= 0.3 ? ["uv.moderate", "#ffc107"] : ["uv.low", "#4caf50"];
    tiles.push(`<div class="tile ins"><span class="tl">${T("mosquitoes")}</span><img class="tic" src="${TILE_ICONS.mosq}" alt=""><b class="sm" style="color:${ml[1]}">${T(ml[0])}</b><span class="ts">${sc >= 2 ? this._biteText(rows, actNow) : "&nbsp;"}</span>${br ? br.html : ""}${this._dengueLine()}</div>`);

    // 5) beach time (opt-in): daylight, dry, no thunder, UV and waves below the limits, not near low tide
    if (this._config.beach) { const b = this._beachTile(rows, dayKey, today, cap); if (b) tiles.push(b); }

    // 6) flood risk (opt-in): measured rain of the last 24 / 72 h plus the forecast for the next 6 h
    if (this._config.flood) tiles.push(this._floodTile());

    // 7) run / work outside (opt-in): WBGT in the sun now and the next window below the limit
    if (this._config.activity) tiles.push(this._activityTile(h, rows, dayKey, today, cap, air));

    // 8) air quality (opt-in): AQI and / or PM2.5 sensor, US EPA category, 3 h trend, haze note
    if (air) tiles.push(this._airTile(air));

    // 9) sun protection (opt-in): minutes to sunburn for the skin type, UV-safe times, reapply note
    if (this._config.sun_protection) tiles.push(this._sunTile(rows, a, dayKey));

    const cls = ["", "", "", "", "", " five", " six", " seven", " eight", " nine"][tiles.length] || "";
    return `<div class="tiles ins-row${cls}">${tiles.join("")}</div>`;
  }

  // ---------- indoor: mould risk and "open the windows or run the AC?" ----------
  // humidity history of the indoor rooms (last 24 h) as {id: [{t, v}]}; loaded in the background,
  // refreshed every 10 minutes
  _indoorHist() {
    const ids = [...new Set((this._config.indoor || []).map((r) => r.humidity))];
    if (!ids.length || !this._hass.callWS) return null;
    const key = ids.join(","), c = this._ih;
    if (c && c.key === key && (c.busy || Date.now() - c.at < 600000)) return c.res;
    const entry = { key, at: Date.now(), busy: true, res: c && c.key === key ? c.res : null };
    this._ih = entry;
    const start = Date.now() - 24 * 3600000;
    Promise.resolve()
      .then(() => this._hass.callWS({ type: "history/history_during_period", start_time: new Date(start).toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false }))
      .then((h) => {
        const res = {};
        for (const id of ids) {
          const rows = h && typeof h === "object" && Array.isArray(h[id]) ? h[id] : [];
          res[id] = rows.map((x) => ({ t: Math.max((num(x && (x.lu ?? x.lc)) ?? 0) * 1000, start), v: num(x && x.s) })).filter((x) => Number.isFinite(x.t)).sort((a, b) => a.t - b.t);
        }
        entry.res = res;
      })
      .catch(() => { entry.res = entry.res || {}; })
      .finally(() => { entry.busy = false; entry.at = Date.now(); if (this._ih === entry) this._queueRender(); });
    return entry.res;
  }

  // hours at or above `lim` and `lim + 10` in the last 24 h from the history (each reading holds until the next)
  _moldHours(pts, lim) {
    if (!pts || !pts.length) return null;
    const now = Date.now();
    let above = 0, high = 0, seen = false;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], end = i + 1 < pts.length ? pts[i + 1].t : now, dur = Math.max(0, end - p.t) / 3600000;
      if (p.v === null || p.v < 0 || p.v > 100) continue;
      seen = true;
      if (p.v >= lim) above += dur;
      if (p.v >= lim + 10) high += dur;
    }
    return seen ? { above, high } : null;
  }

  // tOut / rhOut: the outside values shown in the header (own sensors or the model), dpModel: dew point of the model
  _indoorTile(tOut, rhOut, dpModel, measured) {
    const rooms = this._config.indoor;
    if (!rooms || !rooms.length) return "";
    const lim = this._config.indoor_mold_rh, hist = this._indoorHist();
    const data = rooms.map((r) => {
      const t = this._num(r.temperature, "temp");
      let rh = this._num(r.humidity);
      if (rh !== null && (rh < 0 || rh > 100)) rh = null;
      const st = this._state(r.humidity);
      const name = r.name || (st && st.attributes && st.attributes.friendly_name) || r.humidity;
      const mh = hist ? this._moldHours(hist[r.humidity], lim) : null;
      const lvl = moldLevel(mh ? mh.above : null, mh ? mh.high : 0, rh, lim);
      return { name, t, rh, td: dewPoint(t, rh), hi: heatIndex(t, rh), mh, lvl };
    });
    const ok = data.filter((d) => d.td !== null);
    const mean = (k) => (ok.length ? ok.reduce((s, d) => s + d[k], 0) / ok.length : null);
    const tdIn = mean("td"), hiIn = mean("hi");
    const tdOut = measured && tOut !== null && rhOut !== null ? dewPoint(tOut, rhOut) : dpModel ?? dewPoint(tOut, rhOut);
    const hiOut = heatIndex(tOut, rhOut);
    // airing helps when the outside air is clearly drier (dew point 2 K or more below the inside) and does not
    // feel hotter than inside; not in rain or thunder (fewer than half of the models expect rain)
    const MARGIN = 2;
    const opens = (td, hi, r) => tdIn !== null && td !== null && hi !== null && td <= tdIn - MARGIN && hi <= hiIn + 0.5 && (!r || (r.pp < 50 && !r.storm));
    const now = Date.now();
    const hrs = this._ahead(25).map((x) => {
      const ta = num(x.temperature), rh = num(x.humidity) ?? rhFromDew(ta, num(x.dew_point));
      return { t: Date.parse(x.datetime), td: num(x.dew_point) ?? dewPoint(ta, rh), hi: heatIndex(ta, rh), pp: this._ppAt(x), storm: String(x.condition).startsWith("lightning") };
    });
    const cur = hrs.find((r) => r.t <= now && now < r.t + 3600000);
    const later = hrs.filter((r) => r.t > now);
    let head, col, sub;
    // smoke or haze outside (air sensors): windows stay closed, whatever the dew point says
    const air = this._air(), airPoor = !!air && (air.haze || (air.lvl !== null && air.lvl >= 2));
    if (tdIn === null || tdOut === null) { head = "–"; col = "#888"; sub = "&nbsp;"; }
    else if (airPoor) { head = T("in_closed"); col = "#ff9800"; sub = air.haze ? T("aq_haze") : T("in_air"); }
    else if (opens(tdOut, hiOut, cur)) {
      head = T("in_open"); col = "#4caf50";
      const stop = later.find((r) => !opens(r.td, r.hi, r));
      sub = stop ? T("in_until", { t: this._fmtTime(new Date(stop.t)) }) : later.length >= 12 ? T("in_long") : "&nbsp;";
    } else {
      const humid = tdOut > tdIn, hotter = hiOut !== null && hiOut > hiIn + 0.5;
      const reason = humid ? T("in_humid") : hotter ? T("in_hotter") : null;
      head = humid || hotter ? T("in_closed") : T("in_same");
      col = humid || hotter ? "#ff9800" : "#9e9e9e";
      const parts = [];
      if (reason) parts.push(reason);
      if (humid && data.some((d) => d.rh !== null && d.rh >= 60)) parts.push(T("in_ac"));
      const wins = [];
      for (const r of later) {
        if (!opens(r.td, r.hi, r)) continue;
        const w = wins[wins.length - 1];
        if (w && r.t - w.end <= 3600000) w.end = r.t; else wins.push({ start: r.t, end: r.t });
      }
      if (wins[0]) parts.push(T("in_window", { t: `${this._hh(wins[0].start)}–${this._hh(wins[0].end + 3600000)}` }));
      sub = parts.length ? parts.join(" · ") : "&nbsp;";
    }
    const dew = tdIn !== null && tdOut !== null ? `<span class="ts dgl">${T("in_dew", { o: this._deg(tdOut, 1), i: this._deg(tdIn, 1) })}</span>` : "";
    const roomHtml = data.map((d) => {
      const band = d.lvl === null ? null : MOLD_BANDS[d.lvl];
      const hrsTxt = d.mh ? T("mold_hours", { h: Math.round(d.mh.above), p: Math.round(lim) }) : "";
      return `<div class="room"><span class="rn">${esc(d.name)}</span><span class="rv">${this._deg(d.t, 1)} · ${d.rh === null ? "–" : Math.round(d.rh)} %</span><span class="rv">${T("in_dp", { d: this._deg(d.td, 1) })}</span>`
        + `<span class="rm"><i style="background:${band ? band[1] : "#888"}"></i>${T("mold")}: <b style="color:${band ? band[1] : "#888"}">${band ? T(band[0]) : "–"}</b></span>${hrsTxt ? `<span class="rh">${hrsTxt}</span>` : ""}</div>`;
    }).join("");
    return `<div class="tiles indoor-row"><div class="tile ins indoor"><span class="tl">${T("indoor")}</span><img class="tic" src="${TILE_ICONS.indoor || TILE_ICONS.best}" alt="">`
      + `<b class="sm" style="color:${col}">${head}</b><span class="ts">${sub}</span>${dew}<div class="rooms">${roomHtml}</div></div></div>`;
  }

  // ---------- run / work outside: WBGT ----------
  // WBGT for every forecast hour (Liljegren, see wbgtSun): air temperature, humidity (or dew point), wind
  // (10 m -> 2 m) and the modelled sunlight of the hour (clear-sky irradiance reduced by the cloud cover).
  // The current hour uses your own sensors where they are set (temperature, humidity, solar_radiation).
  _wbgtHours(h) {
    const a = this._wx(this._activeWeather()), { lat, lon } = this._geo();
    const p = num(a.pressure);
    const now = Date.now();
    const tSens = this._num(this._config.temperature, "temp");
    const rhSens = this._num(this._config.humidity);
    const gSens = this._num(this._config.solar_radiation);
    return h.map((x) => {
      const t = Date.parse(x.datetime), cur = t <= now && now < t + 3600000;
      const mid = cur ? now : t + 1800000, elev = sunElevation(mid, lat, lon);
      let ta = num(x.temperature);
      let rh = num(x.humidity) ?? rhFromDew(ta, num(x.dew_point));
      let g = irradiance(elev, num(x.cloud_coverage));
      if (cur) { if (tSens !== null) ta = tSens; if (rhSens !== null && rhSens > 0 && rhSens <= 100) rh = rhSens; if (gSens !== null && gSens >= 0 && gSens < 1500) g = gSens; }
      if (rh === null && ta !== null) rh = rhFromDew(ta, num(a.dew_point));
      const r = ta === null || rh === null ? null : wbgtSun(ta, rh, wind2m(toMs(num(x.wind_speed) ?? 0)), g, elev, p);
      return { t, cur, wbgt: r ? r.wbgt : null };
    });
  }

  _activityTile(h, rows, dayKey, today, cap, air) {
    const lim = this._config.activity_max_wbgt, now = Date.now();
    const wb = this._wbgtHours(h);
    const cur = wb.find((r) => r.cur) || wb[0];
    const v = cur ? cur.wbgt : null;
    const band = wbgtBand(v);
    const fUnit = this._u.temp === "°F";
    const show = (c) => this._deg(c, fUnit ? 0 : 1);
    const limTxt = fUnit ? this._fv("temp", lim) + "°F" : lim + "°C";
    // window: WBGT below the limit, dry (fewer than 30 % of the models expect rain), no thunder, 05-21 h local
    const good = rows.filter((r, i) => {
      const w = wb[i] && wb[i].wbgt, lh = this._localHour(r.t);
      return r.t + 3600000 > now && w !== null && w < lim && r.pp < 30 && !r.storm && lh >= 5 && lh <= 21;
    });
    const wins = [];
    for (const r of good) { const w = wins[wins.length - 1]; if (w && r.t - w.end <= 3600000) w.end = r.t; else wins.push({ start: r.t, end: r.t }); }
    const airBad = !!air && air.lvl !== null && air.lvl >= 3, airSens = !!air && air.lvl === 2;
    const w1 = airBad ? null : wins[0];
    const span = (w) => `${w.start <= now ? T("now") : this._hh(w.start)}–${this._hh(w.end + 3600000)}`;
    const win = w1 ? `${cap(dayKey(w1.start) === today ? T("today") : T("tomorrow"))} ${span(w1)}` : T("none_today");
    const airNote = airBad ? T("aq_bad") : airSens ? T("aq_sensitive") : "";
    const sub = band ? T(band[1]) : "&nbsp;";
    const tip = ` title="${esc(T("wb_under", { w: limTxt }))}"`;
    return `<div class="tile ins act"${tip}><span class="tl">${T("activity")}</span><img class="tic" src="${TILE_ICONS.activity || TILE_ICONS.best}" alt=""><b class="sm" style="color:${band ? band[2] : "#888"}">${v === null ? "–" : show(v)}</b><span class="ts">${sub}</span><span class="ts dgl">${T("wb_under", { w: limTxt })}: ${win}</span>${airNote ? `<span class="ts dgl aqn">${airNote}</span>` : ""}</div>`;
  }

  // ---------- air quality / haze ----------
  // current air from the optional sensors: aqi (any AQI sensor, read as US EPA scale), pm (PM2.5 in ug/m3),
  // lvl = worst US EPA category of both, trend over the last 3 h, haze = particles high and the view hazy
  _air() {
    const c = this._config;
    if (!c.air_quality && !c.pm25) return null;
    const rd = (id, max) => { const v = this._num(id); return v !== null && v >= 0 && v <= max ? v : null; };
    const aqi = rd(c.air_quality, 1000);
    let pm = rd(c.pm25, 5000);
    if (pm !== null) { const st = this._state(c.pm25); if (/^mg\s*\/\s*m/i.test(String(st && st.attributes && st.attributes.unit_of_measurement || ""))) pm *= 1000; }
    const pmAqi = pm25Aqi(pm);
    const lv = [aqiLevel(aqi), aqiLevel(pmAqi)].filter((x) => x !== null);
    const lvl = lv.length ? Math.max(...lv) : null;
    // trend: the main value (AQI sensor, else PM2.5 as AQI) now against 3 h ago; 10 AQI points count as a change
    const byAqi = aqi !== null, id = byAqi ? c.air_quality : c.pm25, now = byAqi ? aqi : pmAqi;
    let trend = null;
    if (now !== null && this._hass.callApi) {
      const pts = this._history(id, 180);
      const first = pts && pts.length ? pts[0].v : null;
      const unitK = !byAqi && /^mg/i.test(String((this._state(id) || { attributes: {} }).attributes.unit_of_measurement || "")) ? 1000 : 1;
      const then = first === null ? null : byAqi ? (first >= 0 && first <= 1000 ? first : null) : pm25Aqi(first * unitK);
      if (then !== null) trend = now - then >= 10 ? "rising" : then - now >= 10 ? "falling" : "steady";
    }
    // haze: PM2.5 in "Unhealthy for sensitive groups" or worse (or the AQI there when only an AQI is set)
    // and the weather reports fog / haze or visibility of 5 km or less
    const wid = this._activeWeather(), wst = this._state(wid);
    const cond = String(wst ? wst.state : "").toLowerCase();
    const vis = num(this._wx(wid).visibility);
    const dirty = pmAqi !== null ? pmAqi >= 101 : aqi !== null && aqi >= 101;
    const haze = dirty && (/^(fog|hazy|haze|smoke|smoky|dust)$/.test(cond) || (vis !== null && vis >= 0 && vis <= 5));
    return { aqi, pm, pmAqi, lvl, trend, haze };
  }

  _airTile(a) {
    const band = a.lvl === null ? null : AQI_BANDS[a.lvl];
    const col = band ? band[2] : "#888";
    const head = a.aqi !== null ? `AQI ${Math.round(a.aqi)}` : a.pm !== null ? `${a.pm < 100 ? a.pm.toFixed(1) : Math.round(a.pm)}&nbsp;µg/m³` : "–";
    const lines = [];
    if (a.aqi !== null && a.pm !== null) lines.push(`PM2.5 ${a.pm < 100 ? a.pm.toFixed(1) : Math.round(a.pm)}&nbsp;µg/m³`);
    else if (a.aqi === null && a.pmAqi !== null) lines.push(`AQI ${a.pmAqi}`);
    if (a.trend) lines.push(`${{ rising: "↑", falling: "↓", steady: "→" }[a.trend]} ${T("trend." + a.trend)} · 3 h`);
    const tip = band ? ` title="${esc(T(band[1]))}"` : "";
    return `<div class="tile ins air"${tip}><span class="tl">${T("air")}</span><img class="tic" src="${TILE_ICONS.air || TILE_ICONS.best}" alt=""><b class="sm" style="color:${col}">${head}</b><span class="ts">${band ? T(band[1]) : "&nbsp;"}</span>`
      + `${lines.length ? `<span class="ts dgl">${lines.join(" · ")}</span>` : ""}${a.haze ? `<span class="ts dgl aqh">${T("aq_haze")}</span>` : ""}</div>`;
  }

  // ---------- sun protection ----------
  // UV now: the weather entity's uv_index, else the current forecast hour; null when neither reports UV
  _sunTile(rows, a, dayKey) {
    const now = Date.now(), skin = this._config.skin_type;
    const cur = rows.find((r) => r.t <= now && now < r.t + 3600000);
    const ua = num(a.uv_index);
    const uvNow = ua !== null && ua >= 0 && ua <= 25 ? ua : cur && cur.uv !== null && cur.uv >= 0 && cur.uv <= 25 ? cur.uv : null;
    const fc = uvSafeTimes(rows.filter((r) => r.uv === null || (r.uv >= 0 && r.uv <= 25)), now, dayKey);
    const st = { s: SKIN_ROMAN[skin - 1] };
    const tip = ` title="${esc(T("sp_tip", st))}"`;
    const ic = `<img class="tic" src="${TILE_ICONS.sun || TILE_ICONS.best}" alt="">`;
    if (uvNow === null && !fc) return `<div class="tile ins sun"${tip}><span class="tl">${T("sp_title")}</span>${ic}<b class="sm" style="color:#888">–</b><span class="ts">${T("sp_no_uv")}</span></div>`;
    const m = burnMinutes(uvNow, skin);
    const lvl = uvLevel(uvNow);
    let head, sub;
    if (uvNow === null) { head = "–"; sub = T("sp_no_now"); }
    else if (m === null) { head = T("sp_none"); sub = T("sp_uvskin", { u: uvNow.toFixed(1), s: st.s }); }
    else {
      const d = m > 300 ? "> " + T("sp_hrs", { h: 5 }) : m >= 90 ? "≈ " + T("sp_hrs", { h: (Math.round(m / 30) / 2).toFixed(1) }) : "≈ " + T("sp_min", { m: Math.max(1, Math.round(m)) });
      head = d; sub = `${T("sp_burn", st)} · UV ${uvNow.toFixed(1)}`;
    }
    let safe;
    if (!fc) safe = T("sp_no_fc");
    else if (fc.low) safe = T("sp_low");
    else {
      const pre = fc.day === "tomorrow" ? `${String(T("tomorrow")).charAt(0).toUpperCase() + String(T("tomorrow")).slice(1)}: ` : "";
      const b = this._fmtTime(new Date(fc.until));
      safe = pre + (fc.nowIn ? T("sp_after", { b }) : T("sp_safe", { a: this._fmtTime(new Date(fc.from)), b }));
    }
    const needs = (uvNow !== null && uvNow >= 3) || (fc && !fc.low && fc.day === "today");
    return `<div class="tile ins sun"${tip}><span class="tl">${T("sp_title")}</span>${ic}<b class="sm" style="color:${uvNow === null ? "#888" : m === null ? "#4caf50" : lvl.c}">${head}</b><span class="ts">${sub}</span>`
      + `<span class="ts dgl">${safe}</span>${needs ? `<span class="ts dgl spr">${T("sp_reapply")}</span>` : ""}</div>`;
  }

  // ---------- heavy rain / flood risk ----------
  // measured rain of the last 72 h from the rain gauge (rain_rate) as pieces {t, mm, dur}: recorder long-term
  // statistics (hourly mean of a rate sensor in mm/h, hourly change of an accumulating sensor in mm), the time
  // after the last statistic from the state history. Loaded in the background, refreshed every 10 minutes.
  _rainHist() {
    const id = this._config.rain_rate;
    if (!id || !this._hass.callWS) return null;
    const c = this._rh;
    if (c && c.id === id && (c.busy || Date.now() - c.at < 600000)) return c.res;
    const entry = { id, at: Date.now(), busy: true, res: c && c.id === id ? c.res : null };
    this._rh = entry;
    this._loadRain(id)
      .then((res) => { entry.res = res; })
      .catch(() => { entry.res = entry.res || { pieces: [] }; })
      .finally(() => { entry.busy = false; entry.at = Date.now(); if (this._rh === entry) this._queueRender(); });
    return entry.res;
  }

  async _loadRain(id) {
    const now = Date.now(), start = now - 72 * 3600000;
    const ws = (msg) => Promise.resolve().then(() => this._hass.callWS(msg)).catch(() => null);
    const meta = await ws({ type: "recorder/get_statistics_metadata", statistic_ids: [id] });
    const m = Array.isArray(meta) ? meta.find((x) => x && x.statistic_id === id) : null;
    const st = this._hass.states[id], a = (st && st.attributes) || {};
    const unit = String((m && m.statistics_unit_of_measurement) || a.unit_of_measurement || "mm");
    const rate = /\/\s*h$|per hour/i.test(unit) || a.device_class === "precipitation_intensity";
    const k = UNIT_IN.rain(1, unitKey(unit)); // inches or cm -> mm
    const pieces = [];
    let statEnd = start;
    if (m && (rate ? m.has_mean !== false : m.has_sum !== false)) {
      const r = await ws({ type: "recorder/statistics_during_period", start_time: new Date(start).toISOString(), statistic_ids: [id], period: "hour", types: [rate ? "mean" : "change"] });
      const rows = r && Array.isArray(r[id]) ? r[id] : [];
      for (const row of rows) {
        if (!row || typeof row !== "object") continue;
        const t = typeof row.start === "number" ? row.start : Date.parse(row.start);
        const v = num(rate ? row.mean : row.change);
        if (!Number.isFinite(t) || t < start - 3600000 || t > now || v === null) continue;
        pieces.push({ t, mm: Math.max(0, v) * k, dur: 3600000 });
        statEnd = Math.max(statEnd, t + 3600000);
      }
    }
    // the rest (the running hour, or everything without long-term statistics) from the state history
    if (statEnd < now - 60000) {
      const h = await ws({ type: "history/history_during_period", start_time: new Date(statEnd).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false });
      const pts = (h && Array.isArray(h[id]) ? h[id] : []).map((x) => ({ t: Math.max(num(x && (x.lu ?? x.lc)) * 1000, statEnd), v: num(x && x.s) })).filter((x) => Number.isFinite(x.t));
      pts.push({ t: now, v: null, end: true });
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1], dur = q.t - p.t;
        if (dur <= 0 || p.v === null) continue;
        if (rate) pieces.push({ t: p.t, mm: Math.max(0, p.v) * k * dur / 3600000, dur });
        else if (!q.end && q.v !== null) pieces.push({ t: p.t, mm: (q.v >= p.v ? q.v - p.v : Math.max(q.v, 0)) * k, dur }); // a total that was reset in between
        else pieces.push({ t: p.t, mm: 0, dur }); // the time since the last reading of a total: no rise seen
      }
    }
    return { pieces };
  }

  // measured rain and covered hours since `hours` ago
  _rainSince(pieces, hours) {
    const from = Date.now() - hours * 3600000;
    let mm = 0, cov = 0;
    for (const p of pieces) {
      if (p.t + p.dur <= from) continue;
      const part = p.t >= from ? 1 : (p.t + p.dur - from) / p.dur;
      mm += p.mm * part; cov += p.dur * part;
    }
    return { mm, h: Math.min(hours, Math.round(cov / 3600000)) };
  }

  _floodTile() {
    const c = this._config, heavy = c.flood_heavy_mm, very = c.flood_very_heavy_mm, now = Date.now();
    // forecast: rain of the next 6 h (per hour the median of all sources with rain_consensus), the running hour pro rata
    let f6 = 0;
    for (const x of this._ahead(7)) {
      const t = Date.parse(x.datetime), from = Math.max(t, now), to = Math.min(t + 3600000, now + 6 * 3600000);
      if (!(to > from)) continue;
      const mm = num(this._rainVote(x).mm);
      if (mm !== null && mm > 0) f6 += mm * (to - from) / 3600000;
    }
    // measured: only while the gauge is online (an offline gauge has gaps that look like dry hours)
    const id = c.rain_rate, st = this._state(id);
    const live = !!st && num(st.state) !== null;
    let d24 = null, d72 = null, note = "";
    if (live) {
      const rh = this._rainHist();
      if (rh && Array.isArray(rh.pieces)) {
        const a = this._rainSince(rh.pieces, 24), b = this._rainSince(rh.pieces, 72);
        if (a.h >= 1) { d24 = a; d72 = b; } else note = T("fl_fc_only");
      }
    } else note = id && st ? T("fl_offline") : T("fl_fc_only");
    const m24 = d24 ? d24.mm : 0, load = m24 + f6;
    const sat = !!d72 && d72.mm >= very;
    const lvl = load >= very || (sat && load >= heavy) ? 3 : load >= heavy || (sat && f6 >= 0.3 * heavy) ? 2 : sat || load >= heavy / 2 ? 1 : 0;
    const look = [["uv.low", "#4caf50"], ["uv.moderate", "#ffc107"], ["uv.high", "#ff9800"], ["uv.very_high", "#f44336"]][lvl];
    // amounts: mm with one decimal below 10, whole mm above; inches with two decimals
    const amt = (v, u) => (u === "in" ? (v < 0.005 ? "0" : v.toFixed(2)) : v < 0.05 ? "0" : v < 9.95 ? v.toFixed(1) : String(Math.round(v)));
    const R = { m: "rain" }, F = { m: amt };
    const status = sat ? T("fl_saturated") : load >= very ? T("fl_very_heavy") : load >= heavy ? T("fl_heavy") : "";
    const sub = [status, d24 ? this._ut("fl_past", { m: d24.mm, h: d24.h }, R, F) : "", this._ut("fl_next", { m: f6 }, R, F)].filter(Boolean).join(" · ");
    const line2 = d72 && d72.h > d24.h ? this._ut("fl_past", { m: d72.mm, h: d72.h }, R, F) : note;
    const thr = (v, u) => (u === "in" ? v.toFixed(1) : String(Math.round(v * 10) / 10));
    const tip = ` title="${esc(this._ut("fl_thresholds", { a: heavy, b: very }, { a: "rain", b: "rain" }, { a: thr, b: thr }))}"`;
    return `<div class="tile ins fld"${tip}><span class="tl">${T("flood")}</span><img class="tic" src="${TILE_ICONS.flood}" alt=""><b class="sm" style="color:${look[1]}">${T(look[0])}</b><span class="ts">${sub}</span>${line2 ? `<span class="ts dgl">${line2}</span>` : ""}</div>`;
  }

  // Aedes biting peaks from the forecast hours: the sun-based peak window now, or the next one
  _biteText(rows, actNow) {
    if (actNow >= 0.9) return T("bites_now");
    const now = Date.now(), { lat, lon } = this._geo();
    const act = rows.map((r) => mosquitoActivity(r.elev, sunElevation(r.t + 3600000, lat, lon) > r.elev, null));
    const i = rows.findIndex((r, k) => r.t > now && act[k] >= 0.9);
    if (i < 0) return "&nbsp;";
    let j = i;
    while (j + 1 < rows.length && act[j + 1] >= 0.9) j++;
    const ymd = (t) => dtf("en-CA", { timeZone: this._tz() }).format(new Date(t));
    const day = ymd(rows[i].t) !== ymd(now) ? `${T("tomorrow")} ` : "";
    return T("next_peak", { t: trusted(`${day}${this._hh(rows[i].t)}–${this._hh(rows[j].t + 3600000)}`) });
  }

  _lightning() {
    const c = this._config;
    if (!c.lightning_distance && !c.lightning_counter) return null;
    const d = this._num(c.lightning_distance, "dist"), n = this._num(c.lightning_counter), az = this._num(c.lightning_azimuth);
    const active = d !== null && (n === null || n > 0);
    return { active, d, n: n || 0, az, near: active && d <= (num(c.lightning_alert_km) || 15) };
  }

  // ---- official weather warnings -------------------------------------------------
  // alerts: list of entity ids; the word "auto" adds every CAP alert sensor
  // (an entity with "severity" plus "geocodes" or "identifier", e.g. the CAP Alerts integration)
  // looking through all entities is slow and hass changes several times a second: a new look every 10 s is enough
  _autoAlertIds() {
    const c = this._aids, now = Date.now();
    if (c && now - c.at >= 0 && now - c.at < 10000) return c.ids;
    const ids = Object.entries(this._hass.states).filter(([, st]) => { const at = st.attributes; return at && at.severity !== undefined && (at.geocodes !== undefined || at.identifier !== undefined); }).map(([id]) => id);
    this._aids = { at: now, ids };
    return ids;
  }
  _alertIds() {
    const c = this._config;
    if (!c.alerts || !c.alerts.length || !this._hass) return [];
    const out = [];
    for (const a of c.alerts) {
      if (a === "auto") {
        for (const id of this._autoAlertIds()) if (!out.includes(id)) out.push(id);
      } else if (!out.includes(a)) out.push(a);
    }
    return out;
  }

  _alerts() {
    const c = this._config;
    const now = Date.now();
    const minRank = ALERT_RANK[String(c.alert_min_severity || "minor").toLowerCase()] || 1;
    const areas = (c.alert_areas || []).map((x) => String(x).toLowerCase());
    const pick = (at, ...keys) => { for (const k of keys) if (at[k] !== undefined && at[k] !== null && at[k] !== "") return at[k]; return null; };
    const time = (v) => { const t = Date.parse(v); return Number.isFinite(t) ? t : null; };
    const list = [];
    for (const id of this._alertIds()) {
      const st = this._state(id);
      if (!st) continue;
      const at = st.attributes || {};
      const domain = id.split(".")[0];
      const state = String(st.state).toLowerCase();
      if (["unavailable", "unknown", "off", "none", "no", "0", "", "inactive", "expired", "cancel"].includes(state) && domain !== "event") continue;
      if (domain === "event") {
        // feed / event entities: the state is the time of the last event
        const t = time(st.state);
        if (t === null || now - t > (num(c.alert_max_age) || 24) * 3600000) continue;
      }
      if (String(pick(at, "status") || "actual").toLowerCase() !== "actual") continue;
      if (String(pick(at, "msg_type", "msgType", "phase") || "").toLowerCase() === "cancel") continue;
      const expires = time(pick(at, "expires", "expires_at", "ends", "end", "end_time"));
      if (expires !== null && expires < now) continue;
      const onset = time(pick(at, "onset", "effective", "start", "start_time"));
      // area filter only for entities that say where they apply
      const geo = at.geocodes ? JSON.stringify(at.geocodes).toLowerCase() : "";
      const areaTxt = String(pick(at, "areaDesc", "area_desc", "area", "areas") || "").toLowerCase();
      if (areas.length && (geo || areaTxt) && !areas.some((a) => geo.includes(a) || areaTxt.includes(a))) continue;
      let sev = String(pick(at, "severity", "awareness_level") || "").toLowerCase();
      if (/4|red|extreme/.test(sev)) sev = "extreme"; else if (/3|orange|severe/.test(sev)) sev = "severe"; else if (/2|yellow|moderate/.test(sev)) sev = "moderate"; else sev = "minor";
      if (ALERT_RANK[sev] < minRank) continue;
      const title = pick(at, "headline", "event", "title") || (domain === "sensor" && isNaN(parseFloat(st.state)) ? st.state : null) || at.friendly_name || T("warning");
      list.push({
        id, sev, title: String(title),
        event: String(pick(at, "event", "title") || ""),
        text: String(pick(at, "description", "summary", "content") || ""),
        instruction: String(pick(at, "instruction") || ""),
        link: pick(at, "web", "link", "url"),
        sender: pick(at, "sender_name", "senderName", "sender"),
        expires, onset,
        when: time(pick(at, "sent", "published")) || time(st.state) || Date.parse(st.last_changed),
      });
    }
    // drop feed items that repeat a structured CAP alert with the same event name
    const capEvents = new Set(list.filter((a) => !a.id.startsWith("event.")).map((a) => a.event.toLowerCase()).filter(Boolean));
    const out = list.filter((a) => !(a.id.startsWith("event.") && capEvents.has(a.title.toLowerCase())));
    out.sort((a, b) => ALERT_RANK[b.sev] - ALERT_RANK[a.sev] || b.when - a.when);
    return out;
  }

  _fmtWhen(t) {
    const d = new Date(t);
    const sameDay = this._dayKey(d) === this._dayKey(new Date());
    return (sameDay ? "" : this._dayName(d) + " ") + this._fmtTime(d);
  }
  _dayKey(d) { return dtf("en-CA", { timeZone: this._tz() }).format(d); }

  _alertBanner() {
    const all = this._alerts();
    if (!all.length) return "";
    const tri = (cls) => `<svg class="atri ${cls}" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 2.5 1.5 21h21L12 2.5z" fill="currentColor" opacity=".22"/><path d="M12 2.5 1.5 21h21L12 2.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="11" y="9" width="2" height="6.5" rx="1" fill="currentColor"/><circle cx="12" cy="18" r="1.2" fill="currentColor"/></svg>`;
    const top = all[0];
    const sevLabel = (a) => T("sev_" + a.sev);
    const meta = (a) => [sevLabel(a), a.expires ? T("valid_until", { t: this._fmtWhen(a.expires) }) : (a.onset && a.onset > Date.now() ? "▸ " + this._fmtWhen(a.onset) : this._fmtWhen(a.when))].filter(Boolean).join(" · ");
    const open = !!this._alertOpen;
    const details = open ? `<div class="adet">${all.map((a, i) => `
        <div class="aitem">
          ${i > 0 || all.length > 1 ? `<div class="ahead"><span class="adot ${a.sev}"></span><b>${esc(a.title)}</b><small>${esc(meta(a))}</small></div>` : ""}
          ${a.text ? `<p>${esc(a.text.length > 700 ? a.text.slice(0, 700) + " …" : a.text).replace(/\n+/g, "<br>")}</p>` : ""}
          ${a.instruction ? `<p class="ainst">${esc(a.instruction)}</p>` : ""}
          <div class="asrc">${a.sender ? esc(a.sender) : ""}${a.link && /^https?:/i.test(a.link) ? `${a.sender ? " · " : ""}<a href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">${T("details")} ↗</a>` : ""}</div>
        </div>`).join("")}</div>` : "";
    return `<div class="alert wx ${top.sev}${open ? " open" : ""}" data-alert="1" role="button" tabindex="0">
        <div class="arow">${tri(top.sev)}<span class="atxt"><b>${esc(top.title)}</b><small>${esc(meta(top))}</small></span>${all.length > 1 ? `<em class="amore">${T("more_alerts", { n: all.length - 1 })}</em>` : ""}<i class="achev">${open ? "▴" : "▾"}</i></div>
        ${details}
      </div>`;
  }

  _cyclone() {
    const s = this._state(this._config.cyclone);
    if (!s || ["unknown", "unavailable", "none", "", "None"].includes(s.state)) return null;
    const a = s.attributes || {};
    const dist = num(a.distance_km ?? a.distance ?? a.distance_to_home_km);
    return { name: s.state, dist, near: dist === null ? false : dist <= (num(this._config.cyclone_alert_km) || 400) };
  }

  _pressureTrend() {
    const t = this._num(this._config.pressure_trend, "press");
    if (t === null) return null;
    let label = T("trend.steady"), arrow = "▶";
    if (t <= -3) { label = T("trend.falling_fast"); arrow = "▼"; } else if (t < -0.5) { label = T("trend.falling"); arrow = "▼"; }
    else if (t >= 3) { label = T("trend.rising_fast"); arrow = "▲"; } else if (t > 0.5) { label = T("trend.rising"); arrow = "▲"; }
    return { t, label, arrow };
  }

  async _ensureRadar() {
    if (this._radarEl || !this._config.radar_card || this._radarLoading) return;
    this._radarLoading = true;
    try {
      const helpers = await window.loadCardHelpers();
      const el = await helpers.createCardElement(this._config.radar_card);
      el.hass = this._hass;
      this._radarEl = el;
      if (this._root) this._root.radar.appendChild(el);
    } catch (e) {
      if (this._root) this._root.radar.innerHTML = `<div class="empty">${T("radar_error")}</div>`;
    }
    this._radarLoading = false;
  }

  // true when the sun is down at time t (sunrise/sunset of today repeated daily; fine for a 48 h forecast)
  _nightAt(t) {
    const s = this._state(this._config.sun);
    if (!s) return false;
    const r = Date.parse(s.attributes.next_rising), st = Date.parse(s.attributes.next_setting);
    if (isNaN(r) || isNaN(st)) return false;
    const D = 86400000, mod = (x) => ((x % D) + D) % D;
    return mod(t - st) < mod(r - st);
  }

  _sunInfo() {
    const s = this._state(this._config.sun);
    const now = Date.now();
    if (!s) return { frac: 0.5, up: true, rise: null, set: null, elev: 45 };
    const nr = Date.parse(s.attributes.next_rising), ns = Date.parse(s.attributes.next_setting);
    const up = s.state === "above_horizon";
    let rise, set;
    if (up) { set = ns; rise = nr - 86400000; if (rise > set) rise -= 86400000; }
    else { rise = nr; set = ns; if (set > rise) set -= 86400000; }
    const frac = up ? clamp((now - rise) / (set - rise), 0, 1) : clamp((now - set) / (rise - set), 0, 1);
    return { frac, up, rise: up ? rise : nr, set: up ? set : ns, elev: num(s.attributes.elevation) };
  }

  // hours of the main forecast grouped by local day, once per forecast
  _hoursByDay() {
    const h = this._hourly, tz = this._tz();
    if (this._hbd && this._hbd.h === h && this._hbd.tz === tz) return this._hbd.m;
    const m = new Map();
    for (const x of h || []) {
      const t = new Date(Date.parse(x.datetime));
      if (isNaN(t)) continue;
      const k = this._dayKey(t);
      if (m.has(k)) m.get(k).push(x); else m.set(k, [x]);
    }
    this._hbd = { h, tz, m };
    return m;
  }

  _dayIcon(day) {
    // daily icon from real hourly data of that local day (max rain rate, max feels-like)
    const hrs = this._hoursByDay().get(this._dayKey(new Date(Date.parse(day.datetime)))) || [];
    const rate = hrs.length ? Math.max(...hrs.map((h) => num(h.precipitation) || 0)) : 0;
    // beyond the hourly horizon the daily feels-like maximum (Pirate Weather 1.10+) is used
    const feels = hrs.length ? Math.max(...hrs.map((h) => num(h.apparent_temperature) || 0)) : (num(day.apparent_temperature) || 0);
    return resolveWeatherIcon(day.condition, { precipitationRate: rate, uvIndex: num(day.uv_index) || 0, apparentTemp: feels, windSpeed: num(day.wind_speed) || 0, tropicalMode: this._config.tropical_mode, heatFrom: this._heatFrom() });
  }

  _tideNow() {
    const s = this._state(this._config.tide);
    if (!s || !Array.isArray(s.attributes.predictions)) return null;
    const tu = s.attributes.unit_of_measurement || s.attributes.height_unit || s.attributes.unit;
    const p = s.attributes.predictions.map((x) => ({ t: Date.parse(x.time), h: toMetric("height", x.height, tu), type: x.type })).filter((x) => x.h !== null).sort((a, b) => a.t - b.t);
    const now = Date.now();
    // Sources often start their list at the next extreme (or at midnight UTC), so there may be no
    // extreme before "now". Mirror the first known half cycle backwards: the tide before the first
    // listed one has the type and height of the second, half a cycle earlier.
    if (p.length >= 2 && p[0].t > now && p[0].type !== p[1].type) {
      p.unshift({ t: p[0].t - (p[1].t - p[0].t), h: p[1].h, type: p[1].type, est: true });
    }
    const i = p.findIndex((x) => x.t > now);
    if (i <= 0) return null;
    const heightAt = (t) => {
      const j = p.findIndex((x) => x.t > t);
      if (j <= 0) return null;
      const a = p[j - 1], b = p[j];
      const f = (t - a.t) / (b.t - a.t);
      return a.h + (b.h - a.h) * (1 - Math.cos(Math.PI * f)) / 2;
    };
    const next = p[i];
    const nextOther = p[i + 1];
    return { p, now: heightAt(now), rising: next.type === "high", next, nextOther, heightAt };
  }

  // ---------- building blocks ----------
  _rainOutlook(hourly) {
    if (!hourly || !hourly.length) return { text: T("loading"), cls: "", icon: "cloudy" };
    const now = Date.now();
    const h = hourly.filter((x) => Date.parse(x.datetime) + 3600000 > now).slice(0, 24);
    const votes = h.map((x) => this._rainVote(x));
    if (this._config.rain_consensus !== false && votes.length && Math.max(...votes.map((v) => v.n)) >= 2) {
      const at = (i) => this._fmtHour(new Date(Date.parse(h[i].datetime)));
      const m = Math.max(...votes.map((v) => v.n));
      const start = votes.slice(0, 12).findIndex((v) => v.frac >= 0.5);
      if (start === -1) {
        const poss = votes.slice(0, 12).findIndex((v) => v.votes >= 1);
        if (poss === -1) return { text: T("no_rain", { p: Math.round(Math.max(...votes.slice(0, 12).map((v) => v.frac * 100))) }), cls: "ok", icon: "partlycloudy" };
        const most = Math.max(...votes.slice(0, 12).map((v) => v.votes));
        return { text: `${T("showers_possible", { t: at(poss) })} · ${T("models_agree", { n: most, m })}`, cls: "ok", icon: "partlycloudy" };
      }
      const end = votes.findIndex((v, i) => i > start && v.frac < 0.5);
      const win = end === -1 ? votes.slice(start) : votes.slice(start, end);
      const most = Math.max(...win.map((v) => v.votes));
      const mm = win.reduce((a, v) => a + v.mm, 0);
      const lead = start === 0 ? T("rain_now") : T("rain_from", { t: at(start) });
      const t1 = end === -1 ? T("beyond_24h") : T("approx", { t: at(end) });
      const maxRate = Math.max(...win.map((v) => v.mm));
      const thunder = win.some((v) => v.thunder);
      const ic = this._config.tropical_mode && maxRate >= 12 ? "tropical-monsoon" : (thunder ? "lightning-rainy" : (most / m >= 0.75 ? "pouring" : "rainy"));
      return { text: `${lead} · ${T("until", { t: t1 })} · ${T("models_agree", { n: most, m })} · ${this._fu("rain", mm)}`, cls: most / m >= 0.75 ? "warn" : "info", icon: ic };
    }
    const obs = this._observed();
    const dry = !obs && this._gaugeDry();
    const p = h.map((x) => (obs && this._isNowHour(x) ? (obs.wet ? 100 : 0) : dry && this._isNowHour(x) ? 0 : (num(x.precipitation_probability) || 0)));
    const start = p.slice(0, 12).findIndex((v) => v >= 50);
    if (start === -1) {
      const mx = Math.max(...p.slice(0, 12));
      return { text: T("no_rain", { p: Math.round(mx) }), cls: "ok", icon: "partlycloudy" };
    }
    let end = p.findIndex((v, i) => i > start && v < 40);
    const hh = end === -1 ? h : h.slice(0, end);
    const peak = Math.max(...p.slice(0, hh.length));
    const mm = hh.reduce((s, x) => s + (num(x.precipitation) || 0), 0);
    const t0 = this._fmtHour(new Date(Date.parse(h[start].datetime)));
    const t1 = end === -1 ? T("beyond_24h") : T("approx", { t: this._fmtHour(new Date(Date.parse(h[end].datetime))) });
    const lead = start === 0 ? T("rain_now") : T("rain_from", { t: t0 });
    const maxRate = Math.max(...hh.map((r) => num(r.precipitation) || 0));
    const thunder = hh.some((r) => String(r.condition).startsWith("lightning"));
    const ic = this._config.tropical_mode && maxRate >= 12 ? "tropical-monsoon" : (thunder ? "lightning-rainy" : (peak >= 80 ? "pouring" : "rainy"));
    return { text: `${lead} · ${T("until", { t: t1 })} · ${T("peak", { p: Math.round(peak) })} · ${this._fu("rain", mm)}`, cls: peak >= 80 ? "warn" : "info", icon: ic };
  }

  _consensus() {
    // values are compared in metric units and shown in the display units
    const u = this._u;
    const metrics = [
      { k: "temperature", label: T("temperature"), kind: "temp", unit: "°", dec: 1 },
      { k: "wind_speed", label: T("wind"), kind: "speed", unit: " " + u.speed, dec: u.speed === "m/s" ? 1 : 0 },
      { k: "humidity", label: T("humidity"), kind: null, unit: " %", dec: 0 },
      { k: "pressure", label: T("pressure"), kind: "press", unit: " " + u.press, dec: UNIT_DEC[u.press] ?? 0 },
    ];
    const show = (m, v, delta) => (m.kind ? this._fv(m.kind, v, m.dec, delta) : v.toFixed(m.dec));
    const srcs = this._config.sources.map((id) => ({ id, s: this._state(id) })).filter((x) => x.s);
    const short = (id) => { const s = this._state(id); const a = (s && s.attributes.attribution) || id; if (/pirate/i.test(a + id)) return "Pirate"; if (/openweather/i.test(a + id)) return "OWM"; if (/met\.no/i.test(a)) return "Met.no"; if (/tmd|thai meteorological/i.test(a + id)) return "TMD"; return (s && s.attributes.friendly_name) || id; };
    const local = { temperature: this._num(this._config.temperature, "temp"), humidity: this._num(this._config.humidity), pressure: this._localPressure() };
    const tolerance = { temperature: 1.5, wind_speed: 5, humidity: 8, pressure: 2 };
    return metrics.map((m) => {
      const vals = srcs.map((x) => ({ n: short(x.id), v: num(this._wx(x.id)[m.k]) })).filter((x) => x.v !== null);
      const all = vals.map((x) => x.v);
      if (local[m.k] != null) all.push(local[m.k]);
      if (!all.length) return null;
      const lo = Math.min(...all), hi = Math.max(...all);
      const spread = hi - lo;
      const med = median(vals.map((x) => x.v));
      const agree = spread <= tolerance[m.k];
      const pad = Math.max(spread * 0.15, tolerance[m.k] * 0.5);
      const a = lo - pad, b = hi + pad;
      const pos = (v) => ((v - a) / (b - a)) * 100;
      // labels are placed in three lanes (below, above, lower) so that close values never overlap;
      // the gold local label always takes the lane above the line
      // models with (almost) the same value share one dot and one label, e.g. "OWM · TMD"
      const sorted = [];
      vals.map((x) => ({ ...x, p: pos(x.v) })).sort((x, y) => x.p - y.p).forEach((x) => {
        const last = sorted[sorted.length - 1];
        if (last && x.p - last.p < 3) { last.n += " · " + x.n; last.vs.push(x.v); last.p = (last.p * (last.vs.length - 1) + x.p) / last.vs.length; }
        else sorted.push({ ...x, vs: [x.v] });
      });
      const locP = local[m.k] != null ? pos(local[m.k]) : null;
      const GAP = 17;
      const lanes = { below: [], up: locP === null ? [] : [locP], low: [] };
      const room = (lane, p) => Math.min(Infinity, ...lanes[lane].map((q) => Math.abs(q - p)));
      sorted.forEach((x) => {
        // first lane with enough room, otherwise the lane where the nearest label is farthest away
        const order = ["below", "up", "low"];
        x.lane = order.find((l) => room(l, x.p) >= GAP) || order.reduce((b, l) => (room(l, x.p) > room(b, x.p) ? l : b), "low");
        lanes[x.lane].push(x.p);
      });
      const deep = sorted.some((x) => x.lane === "low");
      const high = sorted.some((x) => x.lane === "up");
      const dots = sorted.map((x) => `<span class="dot${x.lane === "below" ? "" : " " + x.lane}" style="left:${x.p}%" title="${esc(x.n)}: ${x.vs.map((v) => show(m, v)).join(" / ")}${m.unit}"><i>${esc(x.n)}</i></span>`).join("")
        + (local[m.k] != null ? `<span class="dot loc" style="left:${pos(local[m.k])}%" title="${T("measured")}: ${show(m, local[m.k])}${m.unit}"><i>${T("local")}</i></span>` : "");
      const shown = local[m.k] != null ? local[m.k] : med;
      return `<div class="cons">
        <div class="ch"><span>${m.label}</span><b>${show(m, shown)}${m.unit}</b><em class="${agree ? "ag" : "dg"}">${agree ? T("agree") : "± " + show(m, spread / 2, true)}</em></div>
        <div class="track${deep ? " deep" : ""}${high ? " high" : ""}"><div class="span" style="left:${pos(lo)}%;width:${pos(hi) - pos(lo)}%"></div>${dots}</div>
      </div>`;
    }).filter(Boolean).join("");
  }

  _hourlyView(hourly) {
    if (!hourly || !hourly.length) return `<div class="empty">${T("loading")}</div>`;
    const now = Date.now();
    const cwNow = this._cw || (this._root && this._root.content.clientWidth) || 0;
    // phone width: a few big hour columns instead of a 24 h chart squeezed to unreadable labels
    if (cwNow && cwNow < 520) {
      const n = clamp(Math.round(num(this._config.show_hours_compact) ?? 3), 1, 6);
      const hc = hourly.filter((x) => Date.parse(x.datetime) + 3600000 > now).slice(0, n);
      return `<div class="hrs" style="--n:${hc.length}">` + hc.map((x, i) => {
        const t = Date.parse(x.datetime);
        const pp = clamp(num(x.precipitation_probability) || 0, 0, 100), mm = num(x.precipitation) || 0, tp = num(x.temperature);
        const ic = resolveWeatherIcon(x.condition, { precipitationRate: mm, uvIndex: num(x.uv_index) || 0, apparentTemp: num(x.apparent_temperature) || 0, windSpeed: num(x.wind_speed) || 0, tropicalMode: this._config.tropical_mode, heatFrom: this._heatFrom() });
        return `<div class="hr${i === 0 ? " now" : ""}">
          <span class="hh">${i === 0 ? T("now") : esc(this._fmtHour(new Date(t)))}</span>
          <img class="hic" src="${esc(this._iconUrl(nightIcon(ic, this._nightAt(t + 1800000))))}" alt="">
          <b class="ht">${this._deg(tp)}</b>
          <span class="hpv${pp >= 50 ? " wet" : ""}">💧 ${Math.round(pp)}%</span>
          <span class="hbar"><i style="width:${pp}%"></i></span>
          <span class="hmm">${mm >= 0.1 ? this._fu("rain", mm) : "&nbsp;"}</span>
        </div>`;
      }).join("") + `</div>`;
    }
    const h = hourly.filter((x) => Date.parse(x.datetime) + 3600000 > now).slice(0, this._config.show_hours);
    const W = 600, H = 170, pl = 6, pr = 6, top = 30, base = 120;
    const cw = (W - pl - pr) / h.length;
    const temps = h.map((x) => num(x.temperature));
    const tmin = Math.min(...temps) - 0.5, tmax = Math.max(...temps) + 0.5;
    const ty = (t) => top + (1 - (t - tmin) / (tmax - tmin)) * 45;
    let bars = "", labels = "", uv = "", icons = "";
    const pts = [];
    h.forEach((x, i) => {
      const cx = pl + cw * i + cw / 2;
      const pp = num(x.precipitation_probability) || 0;
      const bh = (pp / 100) * 48;
      bars += `<rect x="${cx - cw * 0.34}" y="${base - bh}" width="${cw * 0.68}" height="${bh}" rx="2" fill="rgba(79,195,247,${0.25 + pp / 180})"/>`;
      pts.push([cx, ty(temps[i])]);
      const u = num(x.uv_index);
      if (u !== null && u >= 0.5) uv += `<rect x="${cx - cw / 2 + 0.5}" y="${base + 4}" width="${cw - 1}" height="4" fill="${uvLevel(u).c}"/>`;
      if (i % 3 === 0) {
        const d = new Date(Date.parse(x.datetime));
        labels += `<text x="${cx}" y="${base + 22}" class="lbl">${i === 0 ? T("now") : this._fmtHour(d).slice(0, 2)}</text>`;
        labels += `<text x="${cx}" y="${ty(temps[i]) - 8}" class="tv">${this._deg(temps[i])}</text>`;
        if (pp >= 20) labels += `<text x="${cx}" y="${base + 36}" class="pv">${Math.round(pp)}%</text>`;
        const ic = resolveWeatherIcon(x.condition, { precipitationRate: num(x.precipitation) || 0, uvIndex: num(x.uv_index) || 0, apparentTemp: num(x.apparent_temperature) || 0, windSpeed: num(x.wind_speed) || 0, tropicalMode: this._config.tropical_mode, heatFrom: this._heatFrom() });
        icons += `<image href="${esc(this._iconUrl(nightIcon(ic, this._nightAt(Date.parse(x.datetime) + 1800000))))}" x="${cx - 13}" y="${base + 37}" width="26" height="26"/>`;
      }
    });
    const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const area = line + ` L ${pts[pts.length - 1][0]} ${base} L ${pts[0][0]} ${base} Z`;
    return `<svg class="hourly" viewBox="0 0 ${W} ${H + 28}">
      <defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,167,38,.35)"/><stop offset="1" stop-color="rgba(255,167,38,0)"/></linearGradient></defs>
      <line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="rgba(255,255,255,.08)"/>
      ${bars}<path d="${area}" fill="url(#tg)"/><path d="${line}" fill="none" stroke="#ffa726" stroke-width="2.2" stroke-linejoin="round"/>
      ${uv}${labels}${icons}
    </svg>
    <div class="legend"><span><i style="background:#ffa726"></i>${T("temperature")}</span><span><i style="background:#4fc3f7"></i>${T("rain_probability")}</span><span><i style="background:linear-gradient(90deg,#4caf50,#fdd835,#fb8c00,#e53935)"></i>UV</span></div>`;
  }

  _dailyView(daily) {
    if (!daily || !daily.length) return `<div class="empty">${T("loading")}</div>`;
    const d = daily.slice(0, 8);
    const lo = Math.min(...d.map((x) => num(x.templow) ?? num(x.temperature))), hi = Math.max(...d.map((x) => num(x.temperature)));
    const mmMax = Math.max(10, ...d.map((x) => num(x.precipitation) || 0));
    const pos = (v) => ((v - lo) / (hi - lo || 1)) * 100;
    return `<div class="days">` + d.map((x, i) => {
      const t = new Date(Date.parse(x.datetime));
      const tl = num(x.templow), th = num(x.temperature), mm = num(x.precipitation) || 0, pp = num(x.precipitation_probability);
      const ws = num(x.wind_speed), app = num(x.apparent_temperature);
      const hl = app !== null ? heatLevel(app, this._zone()) : null;
      const last = ws !== null && ws >= 20 ? "💨 " + this._fv("speed", ws, 0)
        : hl ? `<span title="${T("feels_like")}" style="color:${hl.hot ? hl.c : "inherit"}">≈ ${this._deg(app)}</span>` : "";
      return `<div class="day">
        <span class="dn">${i === 0 ? T("today") : this._dayName(t)}</span>
        <span class="di">${this._icon(this._dayIcon(x), 28)}</span>
        <span class="dp">${pp !== null ? Math.round(pp) + "%" : ""}</span>
        <span class="dmm"><i style="width:${(mm / mmMax) * 100}%"></i><b>${this._fv("rain", mm)}</b></span>
        <span class="dlo">${tl !== null ? this._deg(tl) : ""}</span>
        <span class="drange"><i style="left:${pos(tl ?? th)}%;width:${Math.max(4, pos(th) - pos(tl ?? th))}%"></i></span>
        <span class="dhi">${this._deg(th)}</span>
        <span class="dw">${last}</span>
      </div>`;
    }).join("") + `</div>`;
  }

  _rangeBar(today, temp) {
    if (!today) return "";
    const lo = num(today.templow), hi = num(today.temperature);
    if (lo === null || hi === null) return "";
    const f = temp === null ? null : clamp((temp - lo) / (hi - lo || 1), 0, 1);
    return `<div class="rng"><span>${this._deg(lo)}</span><i>${f !== null ? `<b style="left:${(f * 100).toFixed(1)}%"></b>` : ""}</i><span>${this._deg(hi)}</span></div>`;
  }

  _windGraph() {
    // next 24 h from the hourly forecast: wind (area) and gusts (dashed)
    const now = Date.now();
    const h = (this._hourly || []).filter((x) => Date.parse(x.datetime) + 3600000 > now).slice(0, 24);
    if (h.length < 4) return "";
    const w = h.map((x) => num(x.wind_speed) || 0), g = h.map((x) => num(x.wind_gust_speed));
    const hasG = g.some((v) => v !== null);
    const mx = Math.max(15, ...w, ...(hasG ? g.filter((v) => v !== null) : []));
    const W = 200, H = 54, X = (i) => (i / (h.length - 1)) * W, Y = (v) => H - 4 - (v / mx) * (H - 12);
    const line = (arr) => arr.map((v, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v ?? 0).toFixed(1)).join(" ");
    const wl = line(w);
    const peak = Math.max(...w), gpk = hasG ? Math.max(...g.filter((v) => v !== null)) : null;
    return `<div class="wg"><div class="wgh"><span>${T("next_24h")}</span><span>${T("max")} ${this._fv("speed", peak, 0)}${gpk !== null ? ` · ${T("gust")} ${this._fv("speed", gpk, 0)}` : ""} ${this._u.speed}</span></div>
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="wgF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(0,188,212,.45)"/><stop offset="1" stop-color="rgba(0,188,212,0)"/></linearGradient></defs>
      <path d="${wl} L ${W} ${H} L 0 ${H} Z" fill="url(#wgF)"/><path d="${wl}" fill="none" stroke="#00bcd4" stroke-width="2" vector-effect="non-scaling-stroke"/>
      ${hasG ? `<path d="${line(g)}" fill="none" stroke="#ffc107" stroke-width="1.5" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>` : ""}</svg></div>`;
  }

  _gust() {
    const g = this._num(this._config.wind_gust, "speed");
    return g !== null ? g : this._attr(this._activeWeather(), "wind_gust_speed");
  }

  _colsFor(w) { return !w ? 5 : w < 520 ? 3 : w < 660 ? 4 : 5; }

  // lays the tiles out so every row is full: the wind tile stretches to fill, otherwise the last tile does
  _tiles(tiles, wind) {
    const cw = this._cw || (this._root && this._root.content.clientWidth) || 0;
    const cols = this._colsFor(cw);
    this._colsNow = cols;
    const n = tiles.filter((t) => typeof t === "string").length;
    let w = 0, last = 1;
    if (tiles.some((t) => t && t.wind)) {
      for (let k = 2; k <= cols; k++) if ((n + k) % cols === 0) { w = k; break; }
      if (!w) { w = cols; const r = n % cols; if (r) last = cols - r + 1; }
    } else { const r = n % cols; if (r) last = cols - r + 1; }
    const strs = tiles.filter((t) => typeof t === "string");
    const lastStr = strs[strs.length - 1];
    const html = tiles.map((t) => {
      if (t && t.wind) return this._windTile(wind, w, cols);
      if (t === lastStr && last > 1) return t.replace('<div class="tile', `<div style="grid-column:span ${last}" class="tile`);
      return t;
    }).join("");
    return `<div class="tiles" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${html}</div>`;
  }

  _windTile({ ws, wb, gust }, span, cols) {
    const BFT = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
    const NAMES = T("bft");
    const sp = ws ?? 0;
    const bft = BFT.filter((t) => sp >= t).length;
    const col = sp < 20 ? "#00bcd4" : sp < 29 ? "#4caf50" : sp < 50 ? "#ff9800" : "#ff4444";
    const gc = gust === null ? "#9e9e9e" : gust < 30 ? "#4caf50" : gust < 50 ? "#ffc107" : gust < 75 ? "#ff9800" : "#f44336";
    const chips = `<div class="chips">${gust !== null ? `<span class="chip" style="--cc:${gc}">${T("gust")} ${this._fu("speed", gust, 0)}</span>` : ""}<span class="chip" style="--cc:${col}">Bft ${bft}</span></div>`;
    return `<div class="tile wnd" style="grid-column:span ${span}">
      <div class="wnd-l"><span class="tl">${T("wind")}</span><b>${ws !== null ? this._fv("speed", ws, this._u.speed === "m/s" ? 1 : 0) : "–"}<small> ${this._u.speed}</small></b><span class="ts" style="color:${col};opacity:1;font-weight:600">${NAMES[bft]}</span>${chips}</div>
      ${span >= 3 ? this._windGraph() : ""}
      ${this._compass(wb, sp)}
    </div>`;
  }

  _compass(wb, sp) {
    const c = 46, R = 31;
    let ticks = "";
    for (let a = 0; a < 360; a += 30) {
      const major = a % 90 === 0, r1 = R - (major ? 6 : 4), rad = (a * Math.PI) / 180;
      ticks += `<line x1="${(c + Math.sin(rad) * r1).toFixed(1)}" y1="${(c - Math.cos(rad) * r1).toFixed(1)}" x2="${(c + Math.sin(rad) * R).toFixed(1)}" y2="${(c - Math.cos(rad) * R).toFixed(1)}" stroke="rgba(255,255,255,${major ? 0.4 : 0.18})" stroke-width="${major ? 1.6 : 1}"/>`;
    }
    const lab = (t, x, y, f) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="8.5" font-weight="700" fill="${f}">${t}</text>`;
    const letters = lab("N", c, c - R - 8, "#d4af37") + lab("E", c + R + 8, c, "rgba(255,255,255,.45)") + lab("S", c, c + R + 8, "rgba(255,255,255,.45)") + lab("W", c - R - 8, c, "rgba(255,255,255,.45)");
    let needle = "", centre = `<text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-size="13" fill="#9a9aa0">–</text>`;
    if (wb !== null) {
      const blow = sp >= 1, d = Math.max(0.6, 3 - sp / 12).toFixed(2);
      const stream = (begin) => `<line x1="${c}" y1="${c - R + 7}" x2="${c}" y2="${c - R + 19}" stroke="url(#cmpS)" stroke-width="3" stroke-linecap="round" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;0 20" dur="${d}s" begin="${begin}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${d}s" begin="${begin}s" repeatCount="indefinite"/></line>`;
      needle = `<g transform="rotate(${wb} ${c} ${c})">
        <defs><linearGradient id="cmpS" gradientUnits="userSpaceOnUse" x1="0" y1="${c - R + 7}" x2="0" y2="${c - R + 19}"><stop offset="0" stop-color="#ff4444" stop-opacity=".95"/><stop offset="1" stop-color="#ff4444" stop-opacity="0"/></linearGradient></defs>
        ${blow ? stream(0) + stream(-d / 2) : ""}
        ${blow ? `<circle cx="${c}" cy="${c - R}" r="5" fill="none" stroke="#ff4444" stroke-width="1.5"><animate attributeName="r" values="5;13" dur="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="${d}s" repeatCount="indefinite"/></circle>` : ""}
        <circle cx="${c}" cy="${c - R}" r="5" fill="#ff4444" stroke="#fff" stroke-width="1.5"/>
      </g>`;
      centre = `<text x="${c}" y="${c - 3}" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="800" fill="#fff">${COMPASS[Math.round(wb / 45) % 8]}</text><text x="${c}" y="${c + 12}" text-anchor="middle" dominant-baseline="central" font-size="9" fill="#9a9aa0">${Math.round(wb)}°</text>`;
    }
    return `<svg class="cmp" viewBox="0 0 92 92"><circle cx="${c}" cy="${c}" r="${R}" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.14)" stroke-width="2"/>${ticks}${letters}${needle}${centre}</svg>`;
  }

  _weekStrip(daily) {
    // compact week at a glance, always visible (no tab)
    if (!daily || !daily.length) return "";
    const d = daily.slice(0, 8);
    return `<div class="week">` + d.map((x, i) => {
      const t = new Date(Date.parse(x.datetime));
      const tl = num(x.templow), th = num(x.temperature), pp = num(x.precipitation_probability), mm = num(x.precipitation) || 0;
      const wet = (pp !== null && pp >= 60) || mm >= 10;
      return `<div class="wd${i === 0 ? " now" : ""}">
        <span class="wn">${i === 0 ? T("today") : this._dayName(t)}</span>
        ${this._icon(this._dayIcon(x), 34)}
        <span class="wh">${this._deg(th)}</span>
        <span class="wl">${tl !== null ? this._deg(tl) : ""}</span>
        <span class="wp${wet ? " wet" : ""}">${pp !== null ? "💧" + Math.round(pp) + "%" : ""}</span>
      </div>`;
    }).join("") + `</div>`;
  }

  _tideView(tide) {
    if (!tide) return `<div class="empty">${T("no_tide")}</div>`;
    const now = Date.now(), from = now - 6 * 3600000, to = now + 24 * 3600000;
    const W = 600, H = 150, top = 20, bot = 115;
    const hs = tide.p.filter((x) => x.t > from - 86400000 && x.t < to + 86400000).map((x) => x.h);
    const hmin = Math.min(...hs), hmax = Math.max(...hs);
    const X = (t) => ((t - from) / (to - from)) * W;
    const Y = (h) => bot - ((h - hmin) / (hmax - hmin)) * (bot - top);
    let d = "";
    for (let t = from; t <= to; t += 15 * 60000) { const h = tide.heightAt(t); if (h !== null) d += (d ? "L" : "M") + X(t).toFixed(1) + " " + Y(h).toFixed(1) + " "; }
    const marks = tide.p.filter((x) => x.t > from && x.t < to).map((x) => ({ ...x, lx: clamp(X(x.t), 22, W - 22) })).map((x) =>
      `<circle cx="${X(x.t)}" cy="${Y(x.h)}" r="3.5" fill="${x.type === "high" ? "#4fc3f7" : "#90a4ae"}"/>
       <text x="${x.lx}" y="${x.type === "high" ? Y(x.h) - 9 : Y(x.h) + 18}" class="tv">${this._fmtTime(new Date(x.t))}</text>
       <text x="${x.lx}" y="${x.type === "high" ? Y(x.h) - 21 : Y(x.h) + 30}" class="pv">${this._fu("height", x.h)}</text>`).join("");
    const nx = X(now), ny = Y(tide.now);
    return `<svg class="tide" viewBox="0 0 ${W} ${H}">
      <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(79,195,247,.45)"/><stop offset="1" stop-color="rgba(79,195,247,.03)"/></linearGradient></defs>
      <path d="${d} L ${W} ${H} L 0 ${H} Z" fill="url(#wg)"/><path d="${d}" fill="none" stroke="#4fc3f7" stroke-width="2"/>
      <line x1="${nx}" y1="0" x2="${nx}" y2="${H}" stroke="rgba(212,175,55,.6)" stroke-dasharray="3 4"/>
      <circle cx="${nx}" cy="${ny}" r="5.5" fill="#d4af37" stroke="#141416" stroke-width="2"/>
      ${marks}
    </svg>
    <div class="legend"><span>${T("now")} ${this._fu("height", tide.now, 2)} · ${tide.rising ? T("rising") + " ▲" : T("falling") + " ▼"}</span><span>${tide.next.type === "high" ? T("high_tide") : T("low_tide")} ${this._fmtTime(new Date(tide.next.t))} (${this._fu("height", tide.next.h, 2)})</span></div>`;
  }

  // ---------- Render ----------
  _render() {
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
    if (!this._hass || !this._config) return;
    LANG = this._lang();
    const c = this._config;
    const wid = this._activeWeather();
    const w = this._state(wid);
    if (!w) { this._root = null; this._skyKey = null; this.shadowRoot.innerHTML = `<ha-card style="padding:16px">${T("entity_missing", { e: c.weather })}</ha-card>`; return; }
    this._u = this._unitSet();
    const a = this._wx(wid);
    const sun = this._sunInfo();
    const obsNow = this._observed();
    const hourly = this._hourly;
    const nowH = hourly && hourly.find((h) => Date.parse(h.datetime) + 3600000 > Date.now());
    let cond = obsNow ? obsNow.cond : w.state;
    // no observation: one model alone does not make it rain. Its rain condition only stands
    // when most sources expect rain this hour; otherwise it is shown as cloudy.
    const modelDry = !obsNow && /rain|pouring|lightning/.test(String(cond)) && nowH && !(this._rainVote(nowH).frac > 0.5);
    if (modelDry) cond = "cloudy";
    if (cond === "sunny" && !sun.up) cond = "clear-night";
    const cloudCov = num(a.cloud_coverage) ?? (cond === "cloudy" ? 95 : cond === "partlycloudy" ? 50 : 15);

    const locT = this._num(c.temperature, "temp");
    const locH = this._num(c.humidity);
    const temp = locT ?? num(a.temperature);
    const hum = locH ?? num(a.humidity);
    const hi = heatIndex(temp, hum);
    const hl = heatLevel(hi, this._zone());
    const dp = num(a.dew_point);
    const uvMax = hourly ? Math.max(...hourly.filter((x) => { const t = Date.parse(x.datetime); return t + 3600000 > Date.now() && t < Date.now() + 14 * 3600000; }).map((x) => num(x.uv_index) || 0)) : null;
    const ul = uvLevel(uvMax);
    const today = this._daily && this._daily[0];
    const rain = this._rainOutlook(hourly);
    const tide = this._tideNow();
    const wsList = c.sources.map((id) => this._attr(id, "wind_speed"));
    const ws = median(wsList);
    const wb = num(a.wind_bearing);
    let heroIcon = resolveWeatherIcon(cond, { precipitationRate: (obsNow && !obsNow.wet) || modelDry ? 0 : (nowH ? num(nowH.precipitation) || 0 : 0), uvIndex: num(a.uv_index) ?? (nowH ? num(nowH.uv_index) || 0 : 0), apparentTemp: hi || 0, windSpeed: ws || 0, tropicalMode: c.tropical_mode, heatFrom: this._heatFrom() });
    if (!sun.up && heroIcon === "tropical-heat") heroIcon = cond;
    const cyc = this._cyclone();
    if (c.tropical_mode && cyc && cyc.near) heroIcon = "tropical-cyclone";
    const lt = this._lightning();
    const pt = this._pressureTrend();
    const sea = this._num(c.sea_temperature, "temp");
    const pLocal = this._localPressure();
    const pShown = pLocal ?? num(a.pressure);
    const name = c.name || (this._hass.config && this._hass.config.location_name) || T("weather");
    const daylightLeft = sun.up ? Math.max(0, sun.set - Date.now()) : null;
    const dl = daylightLeft !== null ? T("daylight_left", { h: Math.floor(daylightLeft / 3600000), m: Math.floor((daylightLeft % 3600000) / 60000) }) : T("to_sunrise", { h: Math.floor(Math.max(0, sun.rise - Date.now()) / 3600000), m: Math.floor((Math.max(0, sun.rise - Date.now()) % 3600000) / 60000) });

    const tabs = [["hourly", T("tab.hourly")], ["daily", T("tab.daily")], ["tide", T("tab.tide")], ["sources", T("tab.sources")], ["radar", T("tab.radar")]].filter(([k]) => (k !== "tide" || c.tide) && (k !== "radar" || c.radar_card));
    let body;
    if (this._tab === "daily") body = this._dailyView(this._daily);
    else if (this._tab === "tide") body = this._tideView(tide);
    else if (this._tab === "sources") body = `<div class="conswrap">${this._consensus()}</div><div class="note">${T("sources_note")}</div>`;
    else if (this._tab === "radar") body = "";
    else body = this._hourlyView(hourly);

    // build the skeleton once and redraw the sky only on real changes (otherwise animations restart)
    if (!this._root) {
      this.shadowRoot.innerHTML = `<style>${TropicalWeatherCard.styles}</style><ha-card><div class="hero"><div class="skyhost"></div><div class="overlay"></div></div><div class="content"></div><div class="radar"></div></ha-card>`;
      this._root = { sky: this.shadowRoot.querySelector(".skyhost"), overlay: this.shadowRoot.querySelector(".overlay"), content: this.shadowRoot.querySelector(".content"), radar: this.shadowRoot.querySelector(".radar") };
      if (window.ResizeObserver) {
        this._ro = new ResizeObserver((en) => { const w = en[0].contentRect.width; const b = this._colsFor(w); this._cw = w; if (b !== this._colsNow) this._render(); });
        this._ro.observe(this._root.content);
      }
      this._root.content.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-tab]"); if (b) { this._tab = b.dataset.tab; this._render(); return; }
        if (e.target.closest("a")) return;
        if (e.target.closest("[data-alert]")) { this._alertOpen = !this._alertOpen; this._render(); }
      });
      this._root.content.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("[data-alert]")) { e.preventDefault(); this._alertOpen = !this._alertOpen; this._render(); } });
    }
    const skyKey = [heroIcon, sun.up].join("|");
    if (skyKey !== this._skyKey) {
      this._skyKey = skyKey;
      const bg = nightBg(heroIcon, !sun.up);
      const dimmed = (k) => `linear-gradient(rgba(5,8,20,.5), rgba(5,8,20,.5)), url("${this._bgUrl(k)}")`;
      // a night scene is opaque; if a custom pack lacks it, the dimmed day scene underneath shows instead
      const layers = !sun.up && bg === "clear-night" && heroIcon === "clear-night" ? `url("${this._bgUrl(bg)}")`
        : !sun.up && NIGHT_FALLBACK[bg] ? `url("${this._bgUrl(bg)}"), ${dimmed(NIGHT_FALLBACK[bg])}`
        : !sun.up && !bg.endsWith("night") ? dimmed(bg) : `url("${this._bgUrl(bg)}")`;
      this._root.sky.style.backgroundImage = `linear-gradient(180deg, rgba(20,20,22,0) 55%, rgba(20,20,22,.9) 100%), ${layers}`;
    }
    this._root.overlay.innerHTML = `
        <div class="htop">
          <div class="hl">${this._icon(nightIcon(heroIcon, !sun.up), 64)}<div><div class="place">${esc(name)}</div><div class="cond">${((k) => { const v = T("cond." + k); return v.startsWith("cond.") ? esc(k) : v; })(heroIcon !== cond && heroIcon.startsWith("tropical") ? heroIcon : cond)}${obsNow ? ` <span class="gold odot" title="${T("measured")}">●</span>` : ""}</div><div class="osrc">${this._srcLine(obsNow)}</div>${wid !== c.weather ? `<div class="fb">↺ ${esc((w.attributes && w.attributes.friendly_name) || wid)}</div>` : ""}</div></div>
          <div class="sunbox">${sun.up ? "☀︎ ↓" : "☀︎ ↑"} ${this._fmtTime(new Date(sun.up ? sun.set : sun.rise))}<br><span>${dl}</span></div>
        </div>
        <div class="hbot">
          <div class="temp">${temp !== null ? this._fv("temp", temp, 1) : "–"}<sup>${this._u.temp}${locT !== null ? `<span class="gold tdot" title="${T("measured")}">●</span>` : ""}</sup></div>
          <div class="hmeta">
            <div>${T("feels_like")} <b style="color:${hl.c}">${this._deg(hi)}</b> · ${hl.t}</div>
            ${hum !== null ? `<div class="hhum"><svg width="11" height="13" viewBox="0 0 24 28"><path d="M12 2C12 2 3 13 3 18.5a9 9 0 0 0 18 0C21 13 12 2 12 2z" fill="#4fc3f7"/></svg>${T("humidity")} <b>${Math.round(hum)} %</b>${locH !== null ? ` <span class="gold">●</span>` : ""}</div>` : ""}
            ${this._rangeBar(today, temp)}${locT !== null || locH !== null ? `<div class="msr">● ${T("measured")}</div>` : ""}
          </div>
        </div>`;
    const storm = this._stormTrack();
    const tiles = [
      `<div class="tile"><span class="tl">${T("heat_index")}</span><b style="color:${hl.c}">${this._deg(hi)}</b><span class="ts">${hl.t}</span></div>`,
      `<div class="tile"><span class="tl">${T("mugginess")}</span><b>${this._deg(dp)}</b><span class="ts">${dewLevel(dp)} · ${hum !== null ? Math.round(hum) : "–"} %</span></div>`,
      `<div class="tile"><span class="tl">${T("uv_max")}</span><b style="color:${ul.c}">${uvMax !== null ? uvMax.toFixed(1) : "–"}</b><span class="ts">${ul.t}</span></div>`,
      { wind: true },
      pShown !== null ? `<div class="tile"><span class="tl">${T("pressure")}</span><b>${this._fv("press", pShown)}<small> ${this._u.press}</small></b><span class="ts">${pt ? `${pt.arrow} ${pt.t > 0 ? "+" : ""}${this._fv("press", pt.t, this._u.press === "inHg" ? 2 : 1)} / 3 h · ${pt.label}` : (pLocal !== null ? T("measured") : "")}</span></div>` : "",
      lt ? `<div class="tile${lt.near ? " hot" : ""}"><span class="tl">${T("lightning")}</span>${lt.active ? `<b>${this._fv("dist", lt.d, 0)}<small> ${this._u.dist}</small></b><span class="ts">${lt.az !== null ? `${T("from", { d: COMPASS[Math.round(lt.az / 45) % 8] })} · ` : ""}${T("strikes", { n: lt.n })}${storm.trend ? ` · ${storm.trend === "approach" ? "▼ ~" + storm.eta + " min" : T(storm.trend === "away" ? "storm_away" : "storm_steady")}` : ""}</span>` : `<b>–</b><span class="ts">${T("none_nearby")}</span>`}</div>` : "",
      sea !== null ? `<div class="tile"><span class="tl">${T("sea")}</span><b>${this._deg(sea, 1)}</b><span class="ts">${T("water_temp")}</span></div>` : "",
      tide ? `<div class="tile"><span class="tl">${T("tide")}</span><b>${this._fv("height", tide.now, 1)}<small> ${this._u.height}</small></b><span class="ts">${tide.rising ? "▲ " + T("rising") : "▼ " + T("falling")} · ${tide.next.type === "high" ? T("high") : T("low")} ${this._fmtTime(new Date(tide.next.t))}</span></div>` : ""
    ].filter(Boolean);
    this._root.content.innerHTML = `
      ${this._alertBanner()}
      ${cyc ? `<div class="alert cyc">${this._icon("tropical-cyclone", 30)}<span>${T("cond.tropical-cyclone")}: <b>${esc(cyc.name)}</b>${cyc.dist !== null ? ` · ${this._ut("km_away", { d: cyc.dist }, { d: "dist" }, { d: (v) => String(Math.round(v)) })}` : ""}</span></div>` : ""}
      ${lt && lt.near && storm.trend !== "approach" ? `<div class="alert bolt">${this._icon("lightning", 30)}<span>${T("lightning")} <b>${this._fu("dist", lt.d, 0)}</b>${lt.az !== null ? ` ${T("to_the", { d: COMPASS[Math.round(lt.az / 45) % 8] })}` : ""} · ${T("strikes", { n: lt.n })}</span></div>` : ""}
      ${storm.trend === "approach" && lt && lt.active && (storm.eta <= 60 || lt.d <= 30) ? `<div class="alert bolt">${this._icon("lightning-rainy", 30)}<span>${T("storm_approach", { d: lt.az !== null ? COMPASS[Math.round(lt.az / 45) % 8] : "–", m: storm.eta })}</span></div>` : ""}
      ${storm.until && storm.until > Date.now() ? `<div class="alert bolt">${this._icon("lightning", 30)}<span>${T("stay_inside", { t: this._fmtTime(new Date(storm.until)) })}</span></div>` : ""}
      ${((nc) => `<div class="rain ${nc && rain.cls === "ok" ? "info" : rain.cls}">${this._icon(nightIcon(nc && rain.cls === "ok" ? "rainy" : rain.icon, !sun.up), 30)}<span>${nc ? `<b class="nc">${nc}</b><br>` : ""}${rain.text}</span></div>`)(this._nowcast())}
      ${c.insights !== false ? this._insights(temp, ws) : ""}
      ${c.indoor ? this._indoorTile(temp, hum, dp, locT !== null && locH !== null) : ""}
      ${this._tiles(tiles, { ws, wb, gust: this._gust(), sources: c.sources })}
      ${c.show_week !== false ? this._weekStrip(this._daily) : ""}
      <div class="tabs">${tabs.map(([k, l]) => `<button data-tab="${k}" class="${this._tab === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <div class="body">${body}</div>`;
    this._root.radar.style.display = this._tab === "radar" ? "block" : "none";
    if (this._tab === "radar") this._ensureRadar();
  }
}

TropicalWeatherCard.styles = `
  :host { --gold: #d4af37; }
  ha-card { display: block; overflow: hidden; background: #141416; color: #e8e8ea; border-radius: 12px; border: none;
    box-shadow: 0 10px 28px -12px rgba(212, 175, 55, 0.5), 0 0 16px 0 rgba(212, 175, 55, 0.22); font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
  :host([noglow]) ha-card { box-shadow: var(--ha-card-box-shadow, none); }
  .hero { position: relative; height: 244px; }
  .skyhost, .sky { position: absolute; inset: 0; width: 100%; height: 100%; }
  .skyhost { background-size: cover; background-position: center; background-repeat: no-repeat; }
  .htop, .hbot { position: absolute; left: 18px; right: 18px; display: flex; justify-content: space-between; text-shadow: 0 1px 2px rgba(0,0,0,.65), 0 1px 7px rgba(0,0,0,.55); }
  /* soft dark patch behind each text block: keeps the text readable on bright clouds in every scene */
  .hl > div, .sunbox, .hmeta { position: relative; z-index: 0; }
  .hl > div::before, .sunbox::before, .hmeta::before { content: ""; position: absolute; z-index: -1; inset: -14px -20px; border-radius: 36px;
    background: rgba(10,16,32,.56); filter: blur(18px); pointer-events: none; }
  .htop { top: 14px; align-items: flex-start; }
  .hbot { bottom: 26px; align-items: flex-end; }
  .hl { display: flex; align-items: center; gap: 10px; }
  .hl .wxi { width: 64px; height: 64px; padding: 6px; box-sizing: border-box; border-radius: 50%; background: rgba(10,12,20,.55); box-shadow: 0 0 0 1px rgba(255,215,0,.55), 0 0 12px rgba(255,215,0,.35); }
  .wxi { display: block; }
  .rain .wxi { flex: 0 0 30px; }
  .place { font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: var(--gold); font-weight: 600; }
  .cond { font-size: 22px; font-weight: 500; margin-top: 2px; }
  .sunbox { text-align: right; font-size: 13px; font-weight: 600; }
  .sunbox span { font-weight: 400; opacity: .95; font-size: 12px; }
  .temp { font-size: 64px; font-weight: 300; line-height: 1; letter-spacing: -2px; }
  .temp sup { font-size: 20px; vertical-align: top; margin-left: 4px; letter-spacing: 0; opacity: .8; }
  .hmeta { text-align: right; font-size: 13px; line-height: 1.6; }
  .gold { color: var(--gold); }
  .rain { display: flex; align-items: center; gap: 10px; margin: 12px 14px 0; padding: 10px 12px; border-radius: 10px; font-size: 14px;
    background: rgba(79,195,247,.08); border: 1px solid rgba(79,195,247,.25); }
  .rain.warn { background: rgba(41,121,255,.14); border-color: rgba(79,195,247,.55); }
  .rain.ok { background: rgba(76,175,80,.08); border-color: rgba(76,175,80,.3); }
  .alert { display: flex; align-items: center; gap: 10px; margin: 12px 14px 0; padding: 10px 12px; border-radius: 10px; font-size: 14px; }
  .alert .wxi { flex: 0 0 30px; }
  .alert.bolt { background: rgba(250,204,21,.12); border: 1px solid rgba(250,204,21,.55); animation: pulse 1.6s ease-in-out infinite; }
  .alert.cyc { background: rgba(239,68,68,.14); border: 1px solid rgba(239,68,68,.6); animation: pulse 1.6s ease-in-out infinite; }
  .alert.wx { display: block; cursor: pointer; padding: 9px 12px; }
  .alert.wx .arow { display: flex; align-items: center; gap: 10px; }
  .alert.wx .atri { flex: 0 0 28px; }
  .alert.wx .atxt { display: flex; flex-direction: column; min-width: 0; flex: 1; }
  .alert.wx .atxt b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .alert.wx .atxt small { font-size: 12px; opacity: .8; margin-top: 1px; }
  .alert.wx .amore { font-style: normal; font-size: 11px; padding: 2px 8px; border-radius: 9px; background: rgba(255,255,255,.1); white-space: nowrap; }
  .alert.wx .achev { font-style: normal; opacity: .6; font-size: 12px; }
  .alert.wx.minor { background: rgba(56,189,248,.10); border: 1px solid rgba(56,189,248,.45); }
  .alert.wx.minor .atri, .adot.minor { color: #38bdf8; }
  .alert.wx.moderate { background: rgba(250,204,21,.11); border: 1px solid rgba(250,204,21,.5); }
  .alert.wx.moderate .atri, .adot.moderate { color: #facc15; }
  .alert.wx.severe { background: rgba(249,115,22,.14); border: 1px solid rgba(249,115,22,.6); }
  .alert.wx.severe .atri, .adot.severe { color: #fb923c; }
  .alert.wx.extreme { background: rgba(239,68,68,.16); border: 1px solid rgba(239,68,68,.7); animation: pulse 1.6s ease-in-out infinite; }
  .alert.wx.extreme .atri, .adot.extreme { color: #f87171; }
  .adet { margin: 8px 0 2px 38px; font-size: 13px; line-height: 1.45; cursor: auto; }
  .adet p { margin: 6px 0; opacity: .9; }
  .adet .ainst { font-weight: 500; opacity: 1; }
  .aitem + .aitem { border-top: 1px solid rgba(255,255,255,.1); margin-top: 8px; padding-top: 8px; }
  .ahead { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
  .ahead small { opacity: .7; font-size: 11.5px; }
  .adot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; display: inline-block; }
  .asrc { font-size: 11.5px; opacity: .7; margin-top: 4px; }
  .asrc a { color: inherit; text-decoration: underline; }
  @keyframes pulse { 50% { box-shadow: 0 0 14px rgba(255,200,0,.35); } }
  .tile.hot { border-color: rgba(250,204,21,.7); box-shadow: 0 0 10px rgba(250,204,21,.35); animation: pulse 1.6s ease-in-out infinite; }
  .tile.hot b { color: #facc15; }
  .radar { padding: 0 14px 14px; }
  .radar > * { display: block; border-radius: 12px; overflow: hidden; }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; margin: 12px 14px 0; }
  .tile { background: #1c1c1f; border: 1px solid rgba(255,255,255,.06); border-radius: 10px; padding: 9px 10px; display: flex; flex-direction: column; gap: 2px; }
  .tl { font-size: 10.5px; text-transform: uppercase; letter-spacing: .06em; opacity: .6; }
  .tile b { font-size: 21px; font-weight: 500; }
  .tile b small { font-size: 12px; opacity: .7; }
  .ts { font-size: 11.5px; opacity: .75; }
  .tabs { display: flex; gap: 4px; margin: 14px 14px 0; border-bottom: 1px solid rgba(255,255,255,.08); }
  .tabs button { background: none; border: none; color: #9a9aa0; font: inherit; font-size: 13px; padding: 8px 10px; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; }
  .tabs button.on { color: var(--gold); border-bottom-color: var(--gold); }
  .body { padding: 10px 14px 14px; }
  svg.hourly, svg.tide { width: 100%; display: block; }
  .hrs { display: grid; grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr)); gap: 8px; margin: 4px 0 2px; }
  .hr { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 10px 4px 8px; border-radius: 12px; background: rgba(255,255,255,.04); }
  .hr.now { background: rgba(255,193,7,.08); box-shadow: inset 0 0 0 1px rgba(255,193,7,.25); }
  .hh { font-size: 14px; color: #b9b9bf; font-weight: 600; }
  .hic { width: 46px; height: 46px; }
  .ht { font-size: 22px; font-weight: 700; color: #f2f2f4; line-height: 1.1; }
  .hpv { font-size: 15px; color: #7fb3d5; font-weight: 600; }
  .hpv.wet { color: #4fc3f7; }
  .hbar { width: 80%; height: 6px; border-radius: 3px; background: rgba(255,255,255,.08); overflow: hidden; }
  .hbar i { display: block; height: 100%; border-radius: 3px; background: #4fc3f7; }
  .hmm { font-size: 12.5px; color: #9ecbe6; min-height: 15px; }
  .lbl { fill: #8c8c92; font-size: 11px; text-anchor: middle; }
  .tv { fill: #e8e8ea; font-size: 11.5px; text-anchor: middle; font-weight: 500; }
  .pv { fill: #4fc3f7; font-size: 10.5px; text-anchor: middle; }
  .legend { display: flex; flex-wrap: wrap; gap: 14px; font-size: 11.5px; opacity: .75; margin-top: 4px; }
  .legend i { display: inline-block; width: 14px; height: 4px; border-radius: 2px; vertical-align: middle; margin-right: 5px; }
  .content { container-type: inline-size; }
  .tiles { grid-auto-flow: row dense; }
  .ins-row { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .ins-row.five { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .ins-row.six { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ins-row.seven, .ins-row.eight { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .ins-row.nine { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .tile .spr { color: #ffd54f; }
  .ins-row.seven .tile:last-child { grid-column: span 2; }
  .rain b.nc { font-weight: 600; }
  .tile.ins { position: relative; }
  .tile.ins .tl { padding-right: 44px; }
  .tile.ins .tic { position: absolute; top: 5px; right: 5px; width: 44px; height: 44px; pointer-events: none; filter: drop-shadow(0 1px 3px rgba(0,0,0,.5)); }
  .tile b.sm { font-size: 17px; }
  .indoor-row { grid-template-columns: 1fr; }
  .rooms { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 6px; margin-top: 8px; }
  .room { display: flex; flex-direction: column; gap: 1px; padding: 6px 8px; border-radius: 8px; background: rgba(255,255,255,.04); min-width: 0; }
  .room .rn { font-size: 12.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .room .rv, .room .rh { font-size: 11px; opacity: .75; }
  .room .rm { font-size: 11.5px; display: flex; align-items: center; gap: 5px; }
  .room .rm i { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex: none; }
  .room .rm b { font-size: 11.5px; font-weight: 600; }
  @container (max-width: 660px) { .ins-row.five { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ins-row.five .tile:last-child { grid-column: span 2; } }
  @container (max-width: 660px) { .ins-row.seven, .ins-row.eight { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ins-row.seven .tile:last-child { grid-column: span 3; } .ins-row.eight .tile:last-child { grid-column: span 2; } }
  @container (max-width: 520px) { .ins-row, .ins-row.five, .ins-row.six, .ins-row.seven, .ins-row.eight, .ins-row.nine { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ins-row.seven .tile:last-child, .ins-row.nine .tile:last-child { grid-column: span 2; } .ins-row.eight .tile:last-child { grid-column: auto; } }
  .content > :first-child { margin-top: -18px; position: relative; z-index: 2; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); background-color: rgba(20,24,32,.72); }
  .rng { display: flex; align-items: center; gap: 6px; justify-content: flex-end; font-size: 12px; margin-top: 3px; }
  .rng span { opacity: .95; }
  .rng i { position: relative; width: 74px; height: 5px; border-radius: 3px; background: linear-gradient(90deg, #4fc3f7, #ffca28, #ff7043); }
  .rng b { position: absolute; top: 50%; width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 2px rgba(20,20,22,.8), 0 0 6px rgba(255,255,255,.7); }
  .msr { font-size: 11px; color: var(--gold); margin-top: 2px; }
  .fb { font-size: 11px; opacity: .92; margin-top: 2px; }
  .osrc { font-size: 11px; opacity: .92; margin-top: 2px; }
  .osrc .gold { font-size: 8px; vertical-align: middle; }
  .hhum { display: flex; align-items: center; justify-content: flex-end; gap: 4px; }
  .hhum b { font-weight: 600; }
  .hhum .gold { font-size: 9px; }
  .tile .dgl { display: block; margin-top: 3px; font-size: 11px; opacity: 1; }
  .tile .aqn { color: #ffb74d; }
  .tile .aqh { color: #ffb74d; font-weight: 600; }
  .cond .odot { font-size: 10px; vertical-align: middle; }
  .temp .tdot { font-size: 9px; vertical-align: top; margin-left: 3px; opacity: 1; }
  .wg { flex: 1 1 auto; min-width: 0; align-self: stretch; display: flex; flex-direction: column; justify-content: flex-end; padding: 0 4px; }
  .wg svg { width: 100%; height: 54px; display: block; }
  .wgh { display: flex; justify-content: space-between; gap: 6px; font-size: 10.5px; opacity: .7; margin-bottom: 4px; white-space: nowrap; }
  .tile.wnd { flex-direction: row; align-items: center; justify-content: space-between; gap: 10px; }
  .wnd-l { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px; }
  .chip { font-size: 10.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px; white-space: nowrap; color: var(--cc);
    background: color-mix(in srgb, var(--cc) 14%, transparent); border: 1px solid color-mix(in srgb, var(--cc) 45%, transparent); }
  .cmp { flex: 0 0 92px; width: 92px; height: 92px; }
  .week { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 4px; margin: 12px 14px 0; }
  .wd { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 7px 2px 6px; background: #1c1c1f; border: 1px solid rgba(255,255,255,.06); border-radius: 10px; font-size: 12px; }
  .wd.now { border-color: rgba(212,175,55,.55); }
  .wn { color: #9a9aa0; font-size: 11px; }
  .wd.now .wn { color: var(--gold); }
  .wh { font-size: 15px; font-weight: 500; }
  .wl { color: #8a8a90; font-size: 12px; }
  .wp { color: #7fb3d5; font-size: 11px; min-height: 14px; }
  .wp.wet { color: #4fc3f7; font-weight: 500; }
  /* phone: the hero is measured against the card width, so it also works in narrow dashboard columns */
  ha-card { container-type: inline-size; container-name: twc; }
  @container twc (max-width: 480px) {
    .hero { height: 290px; }
    .htop { left: 14px; right: 14px; top: 12px; gap: 8px; }
    .hl { gap: 8px; min-width: 0; }
    .hl .wxi { width: 48px; height: 48px; padding: 4px; }
    .place { font-size: 11.5px; }
    .cond { font-size: 17px; line-height: 1.2; }
    .sunbox { font-size: 12px; flex: 0 0 auto; }
    .sunbox span { font-size: 10.5px; }
    .hbot { left: 14px; right: 14px; bottom: 24px; gap: 10px; }
    .temp { font-size: 50px; letter-spacing: -1px; flex: 0 0 auto; }
    .temp sup { font-size: 15px; }
    .hmeta { font-size: 12px; line-height: 1.55; min-width: 0; }
    .hmeta > div { white-space: nowrap; }
    .rng i { width: 52px; }
  }
  @container (max-width: 440px) {
    .week { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 4px; margin: 12px 12px 0; }
    .wd:nth-child(n+7) { display: none; }
    .wd .wxi { width: 32px; height: 32px; }
    .wp { font-size: 10.5px; }
    .cmp { flex-basis: 78px; width: 78px; height: 78px; }
  }
  .days { display: flex; flex-direction: column; }
  .day { display: grid; grid-template-columns: 44px 30px 38px 1fr 30px 1.2fr 30px 46px; align-items: center; gap: 6px; padding: 5px 0; border-bottom: 1px solid rgba(255,255,255,.05); font-size: 13px; }
  .day:last-child { border-bottom: none; }
  .dp { color: #4fc3f7; font-size: 12px; }
  .dmm { position: relative; height: 16px; background: rgba(255,255,255,.04); border-radius: 4px; overflow: hidden; }
  .dmm i { position: absolute; left: 0; top: 0; bottom: 0; background: rgba(79,195,247,.45); }
  .dmm b { position: relative; font-size: 11px; font-weight: 400; padding-left: 5px; line-height: 16px; }
  .dlo { text-align: right; opacity: .65; }
  .drange { position: relative; height: 6px; background: rgba(255,255,255,.07); border-radius: 3px; }
  .drange i { position: absolute; top: 0; bottom: 0; border-radius: 3px; background: linear-gradient(90deg, #ffca28, #ff7043); }
  .dw { font-size: 11px; opacity: .8; }
  .conswrap { display: flex; flex-direction: column; gap: 16px; padding-top: 6px; }
  .ch { display: flex; align-items: baseline; gap: 8px; font-size: 13px; }
  .ch span { opacity: .7; min-width: 96px; flex: 0 0 auto; white-space: nowrap; margin-right: 6px; }
  .ch b { font-size: 16px; font-weight: 500; }
  .ch em { font-style: normal; font-size: 11px; padding: 1px 7px; border-radius: 8px; margin-left: auto; }
  .ag { background: rgba(76,175,80,.15); color: #81c784; }
  .dg { background: rgba(255,160,0,.15); color: #ffb74d; }
  .track { position: relative; height: 26px; margin-top: 14px; }
  .track::before { content: ""; position: absolute; left: 0; right: 0; top: 7px; height: 2px; background: rgba(255,255,255,.08); }
  .span { position: absolute; top: 5px; height: 6px; border-radius: 3px; background: rgba(255,255,255,.12); }
  .dot { position: absolute; top: 3px; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; background: #90a4ae; }
  .dot i { position: absolute; top: 12px; left: 50%; transform: translateX(-50%); font-size: 9.5px; font-style: normal; opacity: .7; white-space: nowrap; }
  .dot.loc { background: var(--gold); box-shadow: 0 0 6px rgba(212,175,55,.8); }
  .dot.loc i { color: var(--gold); opacity: 1; top: -13px; }
  .dot.up i { top: -21px; }
  .dot.low i { top: 27px; }
  .dot.up::after, .dot.low::after { content: ""; position: absolute; left: 4.5px; width: 1px; background: rgba(144,164,174,.55); }
  .dot.up::after { bottom: 10px; height: 9px; }
  .dot.low::after { top: 10px; height: 16px; }
  .track.high { margin-top: 22px; }
  .track.deep { height: 42px; }
  .note { font-size: 11.5px; opacity: .55; margin-top: 12px; }
  .empty { padding: 24px 0; text-align: center; opacity: .6; font-size: 13px; }
  @media (prefers-reduced-motion: reduce) { .alert, .tile.hot { animation: none; } }
`;

// ---------- Visual editor ----------
// ha-form and the selectors are loaded lazily by Home Assistant; opening the editor of a built-in
// card once makes sure they are defined before our form renders.
async function twcLoadEditorParts() {
  if (customElements.get("ha-form") && customElements.get("ha-selector")) return;
  try {
    const helpers = window.loadCardHelpers ? await window.loadCardHelpers() : null;
    const card = helpers && await helpers.createCardElement({ type: "entities", entities: [] });
    if (card && card.constructor.getConfigElement) await card.constructor.getConfigElement();
  } catch (e) { /* the editor still works once Home Assistant has loaded ha-form */ }
}

const TWC_LANG_NAMES = { en: "English", de: "Deutsch", th: "ไทย", vi: "Tiếng Việt", id: "Bahasa Indonesia", ms: "Bahasa Melayu", fil: "Filipino", km: "ខ្មែរ", lo: "ລາວ", my: "မြန်မာ", "zh-Hans": "简体中文", "zh-Hant": "繁體中文", ja: "日本語", ko: "한국어", hi: "हिन्दी", bn: "বাংলা", ne: "नेपाली", si: "සිංහල", ta: "தமிழ்" };

// entity filters: device classes where sensors normally carry one; a value already set that does
// not match is never hidden (the filter is dropped for that field)
const ED_SENSOR = [{ domain: "sensor" }];
const edDc = (...dc) => [{ domain: "sensor", device_class: dc }];

class TropicalWeatherCardEditor extends HTMLElement {
  setConfig(config) {
    const cfg = Object.assign({}, config || {});
    // our own config-changed coming back: keep the form data (empty rows, text being typed)
    if (this._emitted && JSON.stringify(cfg) === this._emitted) { this._config = cfg; return; }
    this._config = cfg;
    this._data = this._toData(cfg);
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    if (first) this._render();
  }

  connectedCallback() { twcLoadEditorParts().then(() => this._render()); }

  _lang() {
    const h = this._hass;
    return resolveLang((h && h.locale && h.locale.language) || (h && h.language) || "en");
  }
  _label(key) {
    const l = this._lang();
    return (I18N_ED[l] && I18N_ED[l][key]) || I18N_ED.en[key] || key;
  }
  _help(key) {
    const l = this._lang();
    return (I18N_ED_HELP[l] && I18N_ED_HELP[l][key]) || I18N_ED_HELP.en[key] || undefined;
  }

  // form data: defaults shown where the option is not set, alerts split into "auto" + entities
  _toData(cfg) {
    const d = Object.assign({}, cfg);
    for (const k of ED_DEFAULT_KEYS) if (d[k] === undefined || d[k] === null) d[k] = TWC_DEFAULTS[k];
    const al = cfg.alerts == null ? [] : Array.isArray(cfg.alerts) ? cfg.alerts : [cfg.alerts];
    d._alerts_auto = al.includes("auto");
    d.alerts = al.filter((a) => a !== "auto");
    if (typeof d.alert_areas === "string") d.alert_areas = [d.alert_areas];
    if (typeof d.sources === "string") d.sources = [d.sources];
    // indoor rooms as flat fields _in<i>_name / _temperature / _humidity (the first ED_ROOMS rooms)
    const rooms = Array.isArray(cfg.indoor) ? cfg.indoor : [];
    rooms.slice(0, ED_ROOMS).forEach((r, i) => { if (r && typeof r === "object") for (const f of ["name", "temperature", "humidity"]) d[`_in${i}_${f}`] = r[f] ?? undefined; });
    delete d.indoor;
    return d;
  }

  _entity(name, filter) {
    const rm = /^_in(\d)_(\w+)$/.exec(name);
    const cur = rm ? ((this._config && this._config.indoor) || [])[+rm[1]]?.[rm[2]] : this._config && this._config[name];
    const ids = Array.isArray(cur) ? cur : cur ? [cur] : [];
    const st = this._hass ? this._hass.states : {};
    const fits = (id) => {
      const s = st[id];
      if (!s) return true;
      return filter.some((f) => (!f.domain || id.startsWith(f.domain + ".")) && (!f.device_class || f.device_class.includes(s.attributes && s.attributes.device_class)));
    };
    const sel = filter && ids.every(fits) ? { filter } : {};
    return { name, selector: { entity: sel } };
  }

  // room slots: the rooms set plus one empty slot, at most ED_ROOMS
  _roomFields() {
    const n = Math.min(ED_ROOMS, (Array.isArray(this._config.indoor) ? this._config.indoor.length : 0) + 1);
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = this._entity(`_in${i}_temperature`, edDc("temperature")), h = this._entity(`_in${i}_humidity`, edDc("humidity"));
      out.push({ type: "grid", name: "", flatten: true, schema: [{ name: `_in${i}_name`, selector: { text: {} } }, t, h] });
    }
    return out;
  }

  _schema() {
    const num = (name, o = {}) => ({ name, selector: { number: Object.assign({ mode: "box" }, o) } });
    const bool = (name) => ({ name, selector: { boolean: {} } });
    const text = (name, o = {}) => ({ name, selector: { text: o } });
    const select = (name, options) => ({ name, selector: { select: { mode: "dropdown", options } } });
    const sec = (key, icon, schema, expanded) => ({ type: "expandable", name: "", flatten: true, title: this._label(key), icon, expanded: !!expanded, schema });
    const langs = [{ value: "auto", label: this._label("opt_auto") }, ...Object.keys(TWC_LANG_NAMES).map((k) => ({ value: k, label: TWC_LANG_NAMES[k] }))];
    const multi = this._entity("sources", [{ domain: "weather" }]);
    multi.selector.entity.multiple = true;
    const alerts = this._entity("alerts", null);
    alerts.selector.entity.multiple = true;
    return [
      sec("sec_basic", "mdi:weather-partly-cloudy", [
        this._entity("weather", [{ domain: "weather" }]),
        text("name"),
        multi,
        this._entity("sun", [{ domain: "sun" }]),
        select("language", langs),
        select("climate", ["auto", "tropical", "subtropical", "temperate"].map((v) => ({ value: v, label: this._label(v === "auto" ? "opt_auto" : "climate_" + v) }))),
        select("units", ["auto", "metric", "imperial"].map((v) => ({ value: v, label: this._label(v === "auto" ? "opt_auto" : "units_" + v) }))),
      ], true),
      sec("sec_sensors", "mdi:thermometer", [
        this._entity("temperature", edDc("temperature")),
        this._entity("humidity", edDc("humidity")),
        this._entity("pressure", edDc("pressure", "atmospheric_pressure")),
        this._entity("pressure_trend", ED_SENSOR),
        num("elevation", { unit_of_measurement: "m", step: 1 }),
        num("pressure_offset", { unit_of_measurement: "hPa", step: 0.1 }),
        this._entity("solar_radiation", ED_SENSOR),
        this._entity("rain_rate", edDc("precipitation_intensity", "precipitation")),
        this._entity("illuminance", edDc("illuminance")),
        num("illuminance_factor", { min: 1, step: 1 }),
        num("illuminance_max", { min: 1, unit_of_measurement: "lx", step: 1 }),
        this._entity("observed_condition", null),
        this._entity("wind_gust", edDc("wind_speed")),
      ]),
      sec("sec_planner", "mdi:calendar-clock", [
        bool("insights"),
        num("best_max_feels", { unit_of_measurement: "°C", step: 0.5 }),
        num("best_max_uv", { min: 0.5, max: 15, step: 0.5 }),
        this._entity("breeding", ED_SENSOR),
        this._entity("dengue", ED_SENSOR),
        bool("beach"),
        this._entity("waves", ED_SENSOR),
        num("beach_max_wave", { min: 0.1, max: 10, step: 0.1, unit_of_measurement: "m" }),
        num("beach_max_uv", { min: 1, max: 15, step: 1 }),
        this._entity("nowcast", ED_SENSOR),
        bool("flood"),
        num("flood_heavy_mm", { min: 1, step: 1, unit_of_measurement: "mm" }),
        num("flood_very_heavy_mm", { min: 1, step: 1, unit_of_measurement: "mm" }),
        bool("activity"),
        num("activity_max_wbgt", { min: 20, max: 35, step: 0.5, unit_of_measurement: "°C" }),
        this._entity("air_quality", ED_SENSOR),
        this._entity("pm25", ED_SENSOR),
        bool("sun_protection"),
        num("skin_type", { min: 1, max: 6, step: 1, mode: "slider" }),
      ]),
      sec("sec_indoor", "mdi:home-thermometer-outline", [
        ...this._roomFields(),
        num("indoor_mold_rh", { min: 50, max: 95, step: 1, unit_of_measurement: "%" }),
      ]),
      sec("sec_sea", "mdi:waves", [
        this._entity("sea_temperature", ED_SENSOR),
        this._entity("tide", ED_SENSOR),
        this._entity("lightning_distance", ED_SENSOR),
        this._entity("lightning_counter", ED_SENSOR),
        this._entity("lightning_azimuth", ED_SENSOR),
        num("lightning_alert_km", { min: 1, step: 1, unit_of_measurement: "km" }),
        this._entity("cyclone", ED_SENSOR),
        num("cyclone_alert_km", { min: 1, step: 10, unit_of_measurement: "km" }),
      ]),
      sec("sec_alerts", "mdi:alert-outline", [
        bool("_alerts_auto"),
        alerts,
        text("alert_areas", { multiple: true }),
        select("alert_min_severity", ["minor", "moderate", "severe", "extreme"].map((v) => ({ value: v, label: this._label("sev_" + v) }))),
        num("alert_max_age", { min: 1, step: 1, unit_of_measurement: "h" }),
      ]),
      sec("sec_look", "mdi:palette-outline", [
        bool("show_week"),
        num("show_hours", { min: 1, max: 168, step: 1 }),
        num("show_hours_compact", { min: 1, max: 6, step: 1 }),
        text("asset_path"),
        bool("tropical_mode"),
        bool("rain_consensus"),
        bool("glow"),
      ]),
    ];
  }

  _render() {
    if (!this._hass || !this._config || !customElements.get("ha-form")) return;
    if (!this._form) {
      this.innerHTML = "";
      const style = document.createElement("style");
      style.textContent = ".twc-note{margin:12px 4px 4px;color:var(--secondary-text-color);font-size:13px;line-height:1.4}";
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => {
        const rm = /^_in(\d)_(\w+)$/.exec(s.name || "");
        if (rm) return `${this._label("room")} ${+rm[1] + 1} · ${this._label(rm[2])}`;
        return this._label(s.name === "_alerts_auto" ? "alerts_auto" : s.name);
      };
      this._form.computeHelper = (s) => (/^_in0_name$/.test(s.name || "") ? this._help("room") : /^_in\d_/.test(s.name || "") ? undefined : this._help(s.name === "_alerts_auto" ? "alerts_auto" : s.name));
      this._form.addEventListener("value-changed", (ev) => this._changed(ev));
      this._note = document.createElement("p");
      this._note.className = "twc-note";
      this.append(style, this._form, this._note);
    }
    this._form.hass = this._hass;
    const schema = this._schema(), key = JSON.stringify(schema);
    if (key !== this._schemaKey) { this._schemaKey = key; this._form.schema = schema; }
    this._form.data = this._data;
    this._note.textContent = this._label("radar_note") + (this._config.radar_card ? " ✓ radar_card" : "");
  }

  _changed(ev) {
    ev.stopPropagation();
    const v = Object.assign({}, ev.detail.value);
    this._data = v;
    const before = this._config;
    const out = Object.assign({}, before);
    const empty = (x) => x === undefined || x === null || (typeof x === "string" && !x.trim()) || (typeof x === "number" && !Number.isFinite(x)) || (Array.isArray(x) && !x.length);
    for (const k of ED_FIELDS) {
      let x = v[k];
      if (Array.isArray(x)) x = x.filter((e) => !empty(e));
      if (empty(x)) { delete out[k]; continue; }
      // a default only shown in the form is not written into the config
      if (!(k in before) && k in TWC_DEFAULTS && JSON.stringify(x) === JSON.stringify(TWC_DEFAULTS[k])) continue;
      out[k] = x;
    }
    const alerts = (v.alerts || []).filter((e) => !empty(e) && e !== "auto");
    if (v._alerts_auto) alerts.unshift("auto");
    const prev = before.alerts == null ? [] : Array.isArray(before.alerts) ? before.alerts : [before.alerts];
    if (!alerts.length) delete out.alerts;
    else if (JSON.stringify(alerts) !== JSON.stringify(prev)) out.alerts = alerts;
    // rooms from the slots; a slot with neither sensor is dropped, rooms beyond the slots stay as they are
    const oldRooms = Array.isArray(before.indoor) ? before.indoor : [];
    const rooms = [];
    for (let i = 0; i < ED_ROOMS; i++) {
      const g = (f) => { const x = v[`_in${i}_${f}`]; return empty(x) ? null : x; };
      const r = { name: g("name"), temperature: g("temperature"), humidity: g("humidity") };
      if (!r.temperature && !r.humidity) continue;
      const o = {};
      if (r.name) o.name = r.name;
      o.temperature = r.temperature || "";
      o.humidity = r.humidity || "";
      rooms.push(o);
    }
    rooms.push(...oldRooms.slice(ED_ROOMS));
    if (!rooms.length) delete out.indoor;
    else if (JSON.stringify(rooms) !== JSON.stringify(oldRooms)) out.indoor = rooms;
    if (JSON.stringify(out) === JSON.stringify(before)) return;
    this._config = out;
    this._emitted = JSON.stringify(out);
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: out }, bubbles: true, composed: true }));
    this._render();
  }
}

const ED_FIELDS = ["weather", "name", "sources", "sun", "language", "climate", "units",
  "temperature", "humidity", "pressure", "pressure_trend", "elevation", "pressure_offset", "solar_radiation", "rain_rate", "illuminance", "illuminance_factor", "illuminance_max", "observed_condition", "wind_gust",
  "insights", "best_max_feels", "best_max_uv", "breeding", "dengue", "beach", "waves", "beach_max_wave", "beach_max_uv", "nowcast", "flood", "flood_heavy_mm", "flood_very_heavy_mm", "activity", "activity_max_wbgt", "air_quality", "pm25", "sun_protection", "skin_type",
  "indoor_mold_rh",
  "sea_temperature", "tide", "lightning_distance", "lightning_counter", "lightning_azimuth", "lightning_alert_km", "cyclone", "cyclone_alert_km",
  "alert_areas", "alert_min_severity", "alert_max_age",
  "show_week", "show_hours", "show_hours_compact", "asset_path", "tropical_mode", "rain_consensus", "glow"];
const ED_ROOMS = 4;
const ED_DEFAULT_KEYS = ED_FIELDS.filter((k) => TWC_DEFAULTS[k] !== null && TWC_DEFAULTS[k] !== undefined);
if (!customElements.get("tropical-weather-card-editor")) customElements.define("tropical-weather-card-editor", TropicalWeatherCardEditor);

customElements.define("tropical-weather-card", TropicalWeatherCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "tropical-weather-card", name: "Tropical Weather Card", description: "A weather card built for the tropics: heat index, rain outlook, thunderstorm tracking, tides and day planning in 19 languages", preview: true });
console.info(`%c TROPICAL-WEATHER-CARD %c v${TWC_VERSION} `, "background:#d4af37;color:#000;font-weight:700", "background:#141416;color:#d4af37");
