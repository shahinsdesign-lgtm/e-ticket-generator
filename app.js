const API_KEY = "bded5930e45582d5fb57ae642515cc90";
const KEYS = {
  agencies: "eticket_saved_agencies_final",
  activeAgency: "eticket_active_agency_v1",
  segments: "eticket_saved_segments_v1",
  customers: "eticket_saved_customers_v1",
  tickets: "eticket_saved_tickets_v1"
};
let selectedLegs = [];
let flightsCache = [];

const PASSENGER_TITLES = ["Mr", "Ms", "Mrs", "Mstr", "Miss"];

const AIRPORT_LIST = (typeof AIRPORTS_DB !== "undefined" && Array.isArray(AIRPORTS_DB)) ? AIRPORTS_DB : [];
const AIRLINE_LIST = (typeof AIRLINES_DB !== "undefined" && Array.isArray(AIRLINES_DB)) ? AIRLINES_DB : [];
const TZ_MAP = (typeof AIRPORT_TIMEZONES !== "undefined" && AIRPORT_TIMEZONES) ? AIRPORT_TIMEZONES : {};
const AIRPORT_NAMES = {};
AIRPORT_LIST.forEach(function (ap) {
  if (ap && ap.code && ap.name) AIRPORT_NAMES[String(ap.code).toUpperCase()] = String(ap.name);
});

const COMMON_DURATIONS = ["0h 50m", "1h 15m", "1h 45m", "2h 15m", "2h 30m", "3h 00m", "3h 30m", "4h 15m", "5h 00m", "6h 30m", "7h 45m", "8h 50m", "9h 15m", "11h 30m", "12h 45m", "14h 20m", "16h 00m"];
const COMMON_AIRCRAFTS = ["Boeing 777-300ER", "Boeing 787-8", "Boeing 787-9", "Boeing 737-800", "Airbus A320", "Airbus A321neo", "Airbus A330-300", "Airbus A350-900", "Airbus A380-800", "Dash 8-400", "ATR 72-600"];

function readArr(key) {
  try {
    const p = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(p) ? p : [];
  } catch (e) {
    return [];
  }
}

function writeVal(key, val) {
  try {
    if (val === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {}
}

function getAirportTimeZone(code) {
  const c = String(code || "").trim().toUpperCase();
  if (TZ_MAP[c]) return TZ_MAP[c];
  const found = AIRPORT_LIST.find(function (x) { return x && String(x.code || "").toUpperCase() === c; });
  return (found && found.tz) || Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Dhaka";
}

function normalize24Time(val, fallback) {
  const m = String(val || "").trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return fallback || "";
  return String(Math.min(23, Math.max(0, parseInt(m[1], 10)))).padStart(2, "0") + ":" + String(Math.min(59, Math.max(0, parseInt(m[2], 10)))).padStart(2, "0");
}

function zonedLocalToUtcMs(dateStr, timeStr, timeZone) {
  const normTime = normalize24Time(timeStr, "");
  if (!dateStr || !normTime) return NaN;
  const d = dateStr.split("-").map(Number), t = normTime.split(":").map(Number);
  if (d.length !== 3 || t.length !== 2 || d.concat(t).some(isNaN)) return NaN;
  let utcGuess = Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1], 0);
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    for (let i = 0; i < 3; i++) {
      const map = {};
      fmt.formatToParts(new Date(utcGuess)).forEach(function (p) { if (p.type !== "literal") map[p.type] = p.value; });
      const zHour = parseInt(map.hour === "24" ? "0" : map.hour, 10);
      const zonedAsUtc = Date.UTC(parseInt(map.year, 10), parseInt(map.month, 10) - 1, parseInt(map.day, 10), zHour, parseInt(map.minute, 10), parseInt(map.second, 10));
      utcGuess += (Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1], 0) - zonedAsUtc);
    }
  } catch (e) {}
  return utcGuess;
}

function formatMinutesDuration(diffMins) {
  if (isNaN(diffMins) || diffMins <= 0) return "";
  return Math.floor(diffMins / 60) + "h " + String(diffMins % 60).padStart(2, "0") + "m";
}

function formatTicketDisplayDate(dateStr) {
  const m = String(dateStr || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(dateStr || "");
  const year = parseInt(m[1], 10);
  const monthIdx = parseInt(m[2], 10) - 1;
  const day = parseInt(m[3], 10);
  const dt = new Date(Date.UTC(year, monthIdx, day));
  if (isNaN(dt.getTime())) return String(dateStr || "");

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dayName = days[dt.getUTCDay()];
  const dayNum = String(day).padStart(2, "0");
  const monthName = months[dt.getUTCMonth()];
  return dayName + ", " + dayNum + " " + monthName + " " + year;
}

function calculateDuration(depDate, depTime, arrDate, arrTime, depCode, arrCode) {
  const dt = normalize24Time(depTime, ""), at = normalize24Time(arrTime, "");
  if (!dt || !at) return "";
  const dDate = depDate || "2026-12-09", aDate = arrDate || dDate;
  const startUtc = zonedLocalToUtcMs(dDate, dt, getAirportTimeZone(depCode));
  let endUtc = zonedLocalToUtcMs(aDate, at, getAirportTimeZone(arrCode));
  if (isNaN(startUtc) || isNaN(endUtc)) return "";
  if (!arrDate && endUtc < startUtc) {
    endUtc = zonedLocalToUtcMs(dDate, at, getAirportTimeZone(arrCode));
    if (endUtc < startUtc) endUtc += 86400000;
  }
  return formatMinutesDuration(Math.round((endUtc - startUtc) / 60000));
}

function calculateLayover(prevLeg, nextLeg) {
  if (!prevLeg || !nextLeg) return "";
  const prevAt = normalize24Time(prevLeg.arrTime, ""), nextDt = normalize24Time(nextLeg.depTime, "");
  if (!prevAt || !nextDt) return "";
  const prevDate = prevLeg.arrDate || prevLeg.depDate || "2026-12-09", nextDate = nextLeg.depDate || prevDate;
  const tz = getAirportTimeZone(prevLeg.arrCode || nextLeg.depCode);
  const startUtc = zonedLocalToUtcMs(prevDate, prevAt, tz);
  let endUtc = zonedLocalToUtcMs(nextDate, nextDt, tz);
  if (isNaN(startUtc) || isNaN(endUtc)) return "";
  if (endUtc < startUtc) endUtc += 86400000;
  return formatMinutesDuration(Math.round((endUtc - startUtc) / 60000));
}

/* --- Agency --- */
function getSavedAgencies() { return readArr(KEYS.agencies); }
function setSavedAgencies(list) { writeVal(KEYS.agencies, list); }
function getActiveAgency() { try { return JSON.parse(localStorage.getItem(KEYS.activeAgency) || "null"); } catch (e) { return null; } }
function setActiveAgency(obj) {
  writeVal(KEYS.activeAgency, obj && obj.name ? { name: String(obj.name).trim().toUpperCase(), contact: String(obj.contact || "").trim() } : null);
}

function refreshAgencyDropdown(selectedName) {
  const sel = document.getElementById("savedAgencySelect");
  if (!sel) return;
  const list = getSavedAgencies();
  sel.innerHTML = "<option value=''>-- সেভ করা Agency সিলেক্ট করুন (" + list.length + ") --</option>";
  list.forEach(function (item, idx) {
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = item.name + (item.contact ? " | " + item.contact : "");
    if (selectedName && item.name.toUpperCase() === selectedName.toUpperCase()) opt.selected = true;
    sel.appendChild(opt);
  });
}

(function initAgency() {
  const nameEl = document.getElementById("agencyName"), contactEl = document.getElementById("agencyContact");
  const selEl = document.getElementById("savedAgencySelect"), saveBtn = document.getElementById("btnSaveAgency"), delBtn = document.getElementById("btnDeleteAgency");
  if (!nameEl || !contactEl || !selEl || !saveBtn || !delBtn) return;

  let list = getSavedAgencies();
  const active = getActiveAgency();
  if (active && active.name) {
    nameEl.value = active.name;
    contactEl.value = active.contact || "";
  } else if (!list.length && nameEl.value.trim()) {
    const initObj = { name: nameEl.value.trim().toUpperCase(), contact: contactEl.value.trim() };
    list = [initObj];
    setSavedAgencies(list);
    setActiveAgency(initObj);
  } else if (list.length > 0) {
    nameEl.value = list[0].name;
    contactEl.value = list[0].contact || "";
    setActiveAgency(list[0]);
  }
  refreshAgencyDropdown(nameEl.value.trim().toUpperCase());

  selEl.addEventListener("change", function () {
    const idx = parseInt(selEl.value, 10), cur = getSavedAgencies();
    if (!isNaN(idx) && cur[idx]) {
      nameEl.value = cur[idx].name;
      contactEl.value = cur[idx].contact || "";
      setActiveAgency(cur[idx]);
    }
  });

  [nameEl, contactEl].forEach(function (el) {
    el.addEventListener("input", function () {
      setActiveAgency({ name: nameEl.value.trim().toUpperCase(), contact: contactEl.value.trim() });
    });
  });

  saveBtn.addEventListener("click", function () {
    const nameVal = nameEl.value.trim().toUpperCase(), contactVal = contactEl.value.trim();
    if (!nameVal) { nameEl.focus(); return; }
    const obj = { name: nameVal, contact: contactVal }, cur = getSavedAgencies();
    const idx = cur.findIndex(function (x) { return x.name.toUpperCase() === nameVal; });
    if (idx >= 0) cur[idx] = obj;
    else cur.unshift(obj);
    setSavedAgencies(cur);
    setActiveAgency(obj);
    refreshAgencyDropdown(nameVal);
  });

  delBtn.addEventListener("click", function () {
    const cur = getSavedAgencies();
    let idx = parseInt(selEl.value, 10);
    if (isNaN(idx) || !cur[idx]) idx = cur.findIndex(function (x) { return x.name.toUpperCase() === nameEl.value.trim().toUpperCase(); });
    if (idx < 0 || !cur[idx]) return;
    const removed = cur.splice(idx, 1)[0];
    setSavedAgencies(cur);
    refreshAgencyDropdown();
    if (removed && nameEl.value.trim().toUpperCase() === removed.name.toUpperCase()) {
      if (cur.length > 0) {
        nameEl.value = cur[0].name;
        contactEl.value = cur[0].contact || "";
        setActiveAgency(cur[0]);
        refreshAgencyDropdown(cur[0].name);
      } else {
        nameEl.value = "";
        contactEl.value = "";
        setActiveAgency(null);
      }
    }
  });
})();

/* --- Segments (Airport Code + Travel Date), Customers & OCR --- */
function getSavedSegments() { return readArr(KEYS.segments); }
function setSavedSegments(list) { writeVal(KEYS.segments, list); }

function formatSegmentDateLabel(legsList) {
  const legs = Array.isArray(legsList) ? legsList : [];
  const mainDepDate = (document.getElementById("travelDate") && document.getElementById("travelDate").value) || "";
  const mainRetDate = (document.getElementById("returnDate") && document.getElementById("returnDate").value) || "";

  const outLegs = legs.filter(function (l) { return l && l.direction !== "ret"; });
  const retLegs = legs.filter(function (l) { return l && l.direction === "ret"; });

  const firstOutDate = mainDepDate || (outLegs[0] && outLegs[0].depDate) || (legs[0] && legs[0].depDate) || "";
  const firstRetDate = mainRetDate || (retLegs[0] && retLegs[0].depDate) || "";

  if (firstOutDate && firstRetDate) return firstOutDate + " -> " + firstRetDate;
  if (firstOutDate) return firstOutDate;

  const dates = Array.from(new Set(legs.map(function (l) { return l.depDate; }).filter(Boolean)));
  return dates.length ? dates.join(" / ") : "No Date";
}

function buildSegmentLabel(legsList, fromCodeVal, toCodeVal) {
  const legs = Array.isArray(legsList) ? legsList : [];
  const topFrom = String(fromCodeVal || (document.getElementById("fromCode") && document.getElementById("fromCode").value) || "").trim().toUpperCase();
  const topTo = String(toCodeVal || (document.getElementById("toCode") && document.getElementById("toCode").value) || "").trim().toUpperCase();

  let routeStr = "";
  if (topFrom && topTo && legs.length <= 1) {
    routeStr = topFrom + " -> " + topTo;
  } else {
    const routeParts = [];
    legs.forEach(function (l, i) {
      if (i === 0) routeParts.push((topFrom || l.depCode || "").toUpperCase());
      routeParts.push((l.arrCode || "").toUpperCase());
    });
    routeStr = routeParts.filter(Boolean).join(" -> ");
    if (!routeStr && (topFrom || topTo)) {
      routeStr = (topFrom || "DEP") + " -> " + (topTo || "ARR");
    }
  }

  const dateStr = formatSegmentDateLabel(legs);
  const flights = legs.map(function (l) { return l.flight; }).filter(Boolean).join(", ");
  let label = (routeStr || "Segment") + " | Date: " + dateStr;
  if (flights) label += " [" + flights + "]";
  return label;
}

function refreshSegmentDropdown(selectedTitle) {
  const sel = document.getElementById("savedSegmentSelect");
  if (!sel) return;
  const list = getSavedSegments();
  sel.innerHTML = "<option value=''>-- Airport Code ও Travel Date অনুযায়ী Flight Segment সিলেক্ট করুন (" + list.length + ") --</option>";
  list.forEach(function (seg, idx) {
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = seg.title;
    if (selectedTitle && seg.title === selectedTitle) opt.selected = true;
    sel.appendChild(opt);
  });
}

function getSavedCustomers() { return readArr(KEYS.customers); }
function setSavedCustomers(list) { writeVal(KEYS.customers, list); }

function inferGenderFromType(typeStr, fallback) {
  const t = String(typeStr || "").toLowerCase();
  if (t.indexOf("female") !== -1) return "Female";
  if (t.indexOf("male") !== -1) return "Male";
  return fallback || "Male";
}

function inferTypeFromGenderAndType(genderVal, curType) {
  const cur = String(curType || "Male Adult");
  if (genderVal === "Female") return cur.indexOf("Child") !== -1 ? "Female Child" : (cur === "Infant" ? "Infant" : "Female Adult");
  if (genderVal === "Male") return cur.indexOf("Child") !== -1 ? "Male Child" : (cur === "Infant" ? "Infant" : "Male Adult");
  return cur;
}

function inferTitleFromGenderAndType(genderVal, typeStr) {
  const t = String(typeStr || "").toLowerCase();
  const g = String(genderVal || inferGenderFromType(typeStr, "Male"));
  if (t.indexOf("female child") !== -1 || t === "miss") return "Miss";
  if (t.indexOf("male child") !== -1 || t === "mstr") return "Mstr";
  if (g === "Female") return "Ms";
  return "Mr";
}

function syncRowFromTitle(rowEl) {
  if (!rowEl) return;
  const titleSel = rowEl.querySelector(".p-title");
  const gSel = rowEl.querySelector(".p-gender");
  const tSel = rowEl.querySelector(".p-type");
  if (!titleSel) return;

  const cleanTitle = PASSENGER_TITLES.indexOf(titleSel.value) !== -1 ? titleSel.value : "Mr";
  titleSel.value = cleanTitle;

  if (cleanTitle === "Mr") {
    if (gSel) gSel.value = "Male";
    if (tSel && String(tSel.value).indexOf("Child") === -1 && tSel.value !== "Infant") tSel.value = "Male Adult";
  } else if (cleanTitle === "Mstr") {
    if (gSel) gSel.value = "Male";
    if (tSel) tSel.value = "Male Child";
  } else if (cleanTitle === "Miss") {
    if (gSel) gSel.value = "Female";
    if (tSel) tSel.value = "Female Child";
  } else if (cleanTitle === "Ms" || cleanTitle === "Mrs") {
    if (gSel) gSel.value = "Female";
    if (tSel && String(tSel.value).indexOf("Child") === -1 && tSel.value !== "Infant") tSel.value = "Female Adult";
  }
}

function refreshCustomerDropdown() {
  const sel = document.getElementById("savedCustomerSelect");
  if (!sel) return;
  const list = getSavedCustomers();
  sel.innerHTML = "<option value=''>-- সেভ করা Customer সিলেক্ট করুন (" + list.length + ") --</option>";
  list.forEach(function (c, idx) {
    const g = c.gender || inferGenderFromType(c.type, "Male");
    const ttl = c.title || inferTitleFromGenderAndType(g, c.type);
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = ttl + ". " + c.name + " | " + g + " | " + c.type + " | PP: " + c.passport;
    sel.appendChild(opt);
  });
}

function saveCustomerRecord(name, gender, type, passport, title) {
  const cleanName = String(name || "").trim().toUpperCase().replace(/\s+/g, " ");
  const cleanPass = String(passport || "").trim().toUpperCase();
  if (!cleanName || cleanName.startsWith("PASSENGER ") || cleanName.length > 45 || /([A-Z])\1{4,}/.test(cleanName)) return;
  const finalType = type || "Male Adult";
  const finalGender = gender || inferGenderFromType(finalType, "Male");
  const finalTitle = (title && PASSENGER_TITLES.indexOf(title) !== -1) ? title : inferTitleFromGenderAndType(finalGender, finalType);
  const list = getSavedCustomers();
  const idx = list.findIndex(function (x) { return (cleanPass && cleanPass !== "N/A" && cleanPass !== "NUMBER" && x.passport === cleanPass) || x.name === cleanName; });
  const entry = { title: finalTitle, name: cleanName, gender: finalGender, type: finalType, passport: cleanPass || "N/A" };
  if (idx >= 0) list[idx] = entry;
  else list.unshift(entry);
  setSavedCustomers(list);
  refreshCustomerDropdown();
}

const FORBIDDEN_WORDS = ["EMERGENCY", "CONTACT", "NATIONALITY", "AUTHORITY", "PASSPORT", "PERSONAL", "SURNAME", "GIVEN", "NAME", "NAMES", "DATE", "BIRTH", "PLACE", "ISSUE", "EXPIRY", "TYPE", "CODE", "COUNTRY", "SEX", "BANGLADESH", "REPUBLIC", "PEOPLES", "GOVERNMENT", "HOLDER", "SIGNATURE", "NUMBER", "NO", "DOCUMENT", "DOC", "PROFESSION", "OCCUPATION"];
const BLOCKED_PASSPORT = ["CONTACT", "EMERGENCY", "PASSPORT", "PERSONAL", "NATIONAL", "NATIONALITY", "AUTHORITY", "DOCUMENT", "BANGLADESH", "REPUBLIC", "PEOPLES", "GOVERNMENT", "SIGNATURE", "HOLDER", "SURNAME", "GIVEN", "NUMBER", "EXPIRY", "ISSUE", "BIRTH"];
const MONTH_MAP = { JAN: 0, JANUARY: 0, FEB: 1, FEBRUARY: 1, MAR: 2, MARCH: 2, APR: 3, APRIL: 3, MAY: 4, JUN: 5, JUNE: 5, JUL: 6, JULY: 6, AUG: 7, AUGUST: 7, SEP: 8, SEPT: 8, SEPTEMBER: 8, OCT: 9, OCTOBER: 9, NOV: 10, NOVEMBER: 10, DEC: 11, DECEMBER: 11 };

function cleanExtractedName(raw) {
  return String(raw || "").replace(/<+/g, " ").replace(/[^A-Z\s'-]/g, " ").replace(/\s+/g, " ").trim()
    .split(" ").map(function (w) {
      let c = w.replace(/([A-Z])\1{2,}/g, "");
      if (c.length >= 6 && /^K[BCDFGHJKLMNPQRSTVWXYZ][A-Z]+$/.test(c)) c = c.slice(1);
      return c;
    }).filter(function (w) { return w.length >= 2 && FORBIDDEN_WORDS.indexOf(w) === -1; }).join(" ").trim();
}

function normalizePassportCandidate(rawVal) {
  const v = String(rawVal || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!v || v.length !== 9) return "";
  const isBlocked = function (s) {
    const deOb = s.replace(/0/g, "O").replace(/1/g, "I").replace(/5/g, "S");
    return BLOCKED_PASSPORT.indexOf(s) !== -1 || BLOCKED_PASSPORT.indexOf(deOb) !== -1;
  };
  if (isBlocked(v)) return "";
  if (/^[A-Z][A-Z0-9]{8}$/.test(v)) {
    const d8 = v.slice(1).replace(/O/g, "0").replace(/I/g, "1");
    if (/^\d{8}$/.test(d8) && !isBlocked(v[0] + d8)) return v[0] + d8;
  }
  if (/^[A-Z]{2}[A-Z0-9]{7}$/.test(v)) {
    const d7 = v.slice(2).replace(/O/g, "0").replace(/I/g, "1");
    if (/^\d{7}$/.test(d7) && !isBlocked(v.slice(0, 2) + d7)) return v.slice(0, 2) + d7;
  }
  return "";
}

function findPassportInString(str) {
  const cands = String(str || "").toUpperCase().match(/[A-Z]{1,2}[A-Z0-9]{7,8}/g) || [];
  for (let i = 0; i < cands.length; i++) {
    const norm = normalizePassportCandidate(cands[i]);
    if (norm) return norm;
  }
  return "";
}

function parseMrzYYMMDD(yymmdd, isBirthDate) {
  const m = String(yymmdd || "").match(/^(\d{2})(\d{2})(\d{2})$/);
  if (!m) return null;
  const yy = parseInt(m[1], 10), mm = parseInt(m[2], 10) - 1, dd = parseInt(m[3], 10);
  if (mm < 0 || mm > 11 || dd < 1 || dd > 31) return null;
  const curYY = new Date().getFullYear() % 100;
  const fullYear = isBirthDate ? (yy > curYY ? 1900 + yy : 2000 + yy) : (yy <= curYY + 15 ? 2000 + yy : 1900 + yy);
  const dt = new Date(Date.UTC(fullYear, mm, dd));
  return isNaN(dt.getTime()) ? null : dt;
}

function parseHumanDateString(rawDateStr) {
  const s = String(rawDateStr || "").trim().toUpperCase();
  if (!s) return null;
  let m = s.match(/\b(\d{1,2})\s+([A-Z]{3,9})\s+(\d{4})\b/);
  if (m && MONTH_MAP[m[2]] !== undefined) return new Date(Date.UTC(parseInt(m[3], 10), MONTH_MAP[m[2]], parseInt(m[1], 10)));
  m = s.match(/\b(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})\b/);
  if (m) return new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)));
  m = s.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})\b/);
  if (m) {
    const p1 = parseInt(m[1], 10), p2 = parseInt(m[2], 10), yr = parseInt(m[3], 10);
    return new Date(Date.UTC(yr, (p1 <= 12 && p2 > 12 ? p1 : p2) - 1, p1 <= 12 && p2 > 12 ? p2 : p1));
  }
  return null;
}

function resolvePassengerType(genderChar, dobDate, expiryDate) {
  const g = String(genderChar || "").toUpperCase();
  if (dobDate && !isNaN(dobDate.getTime())) {
    const ref = (expiryDate && !isNaN(expiryDate.getTime())) ? expiryDate : new Date();
    let age = ref.getUTCFullYear() - dobDate.getUTCFullYear();
    const md = ref.getUTCMonth() - dobDate.getUTCMonth();
    if (md < 0 || (md === 0 && ref.getUTCDate() < dobDate.getUTCDate())) age--;
    if (age >= 0) {
      if (age < 2) return "Infant";
      if (age < 12) return g === "M" ? "Male Child" : (g === "F" ? "Female Child" : "Child");
      return g === "F" ? "Female Adult" : "Male Adult";
    }
  }
  return g === "F" ? "Female Adult" : (g === "M" ? "Male Adult" : "");
}

function formatPassengerDisplayName(rawName, titleVal, passengerType, genderVal) {
  const clean = String(rawName || "").trim().replace(/\s+/g, " ");
  if (!clean) return "";
  const chosenTitle = (titleVal && PASSENGER_TITLES.indexOf(titleVal) !== -1)
    ? titleVal
    : inferTitleFromGenderAndType(genderVal, passengerType);
  const withoutExistingTitle = clean.replace(/^(MR\.?|MRS\.?|MISS|MS\.?|MSTR\.?)\s+/i, "").trim();
  return chosenTitle + " " + (withoutExistingTitle || clean);
}

function parsePassportOcrText(rawText) {
  const cleanUpper = String(rawText || "").toUpperCase();
  const lines = cleanUpper.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
  let passportNo = "", fullName = "", genderChar = "", dobDate = null, expiryDate = null;

  const mrz1 = lines.find(function (l) { const c = l.replace(/\s+/g, ""); return /^P[<A-Z]{1,2}[A-Z]{3}/.test(c) && (c.indexOf("<") !== -1 || /L{3,}/.test(c)); });
  const mrz2 = lines.find(function (l) { const c = l.replace(/\s+/g, ""); return c.length >= 16 && (/\d{6}[MF<]/.test(c) || /[A-Z0-9]{9}/.test(c)); });

  if (mrz1) {
    const afterCountry = mrz1.replace(/\s+/g, "").slice(5), dbl = afterCountry.indexOf("<<");
    fullName = dbl !== -1
      ? (cleanExtractedName(afterCountry.slice(dbl + 2).split("<<")[0]) + " " + cleanExtractedName(afterCountry.slice(0, dbl))).trim().replace(/\s+/g, " ")
      : cleanExtractedName(afterCountry.split(/<{2,}|L{4,}/)[0]);
  }
  if (mrz2) {
    const compact2 = mrz2.replace(/\s+/g, ""), docMatch = compact2.match(/^([A-Z0-9]{9})/);
    if (docMatch) passportNo = normalizePassportCandidate(docMatch[1]);
    const mrzDatesSex = compact2.slice(13).match(/^(\d{6})\d?([MF<])(\d{6})/);
    if (mrzDatesSex) {
      dobDate = parseMrzYYMMDD(mrzDatesSex[1], true);
      if (mrzDatesSex[2] === "F" || mrzDatesSex[2] === "M") genderChar = mrzDatesSex[2];
      expiryDate = parseMrzYYMMDD(mrzDatesSex[3], false);
    } else {
      const sexMatch = compact2.match(/\d{6}([MF<])/);
      if (sexMatch && (sexMatch[1] === "F" || sexMatch[1] === "M")) genderChar = sexMatch[1];
    }
  }
  if (!passportNo && mrz1) passportNo = findPassportInString(mrz1.replace(/\s+/g, "").slice(0, 14));
  if (!passportNo) {
    const ppMatch = cleanUpper.match(/(?:PASSPORT\s*(?:NO|NUMBER)?|DOC\s*NO|DOCUMENT\s*NO)[\s:.#-]*([A-Z0-9]{9})\b/);
    if (ppMatch) passportNo = normalizePassportCandidate(ppMatch[1]);
  }
  if (!passportNo) passportNo = findPassportInString(cleanUpper);
  if (!dobDate) {
    const dobMatch = cleanUpper.match(/(?:DATE\s*OF\s*BIRTH|DOB|BIRTH\s*DATE)[\s:.#-]*([^\n]{6,22})/);
    if (dobMatch) dobDate = parseHumanDateString(dobMatch[1]);
  }
  if (!expiryDate) {
    const expMatch = cleanUpper.match(/(?:DATE\s*OF\s*EXPIRY|EXPIRY\s*DATE|EXPIRATION)[\s:.#-]*([^\n]{6,22})/);
    if (expMatch) expiryDate = parseHumanDateString(expMatch[1]);
  }
  if (!fullName) {
    const gM = cleanUpper.match(/(?:GIVEN\s*NAMES?|FIRST\s*NAME)[\s:.#-]*([A-Z\s'-]{2,50})/);
    const sM = cleanUpper.match(/(?:SURNAME|LAST\s*NAME|FAMILY\s*NAME)[\s:.#-]*([A-Z\s'-]{2,50})/);
    const gVal = gM ? cleanExtractedName(gM[1].split(/\n|SURNAME|DATE|SEX|NATIONALITY|EMERGENCY|PASSPORT/)[0]) : "";
    const sVal = sM ? cleanExtractedName(sM[1].split(/\n|GIVEN|DATE|SEX|NATIONALITY|EMERGENCY|PASSPORT/)[0]) : "";
    if (gVal || sVal) fullName = (gVal + " " + sVal).trim().replace(/\s+/g, " ");
  }
  if (fullName && fullName.length > 55) fullName = "";
  if (!genderChar) {
    const sx = cleanUpper.match(/\bSEX[\s:.#-]*([FM])\b/);
    if (sx) genderChar = sx[1];
    else if (/\bFEMALE\b/.test(cleanUpper)) genderChar = "F";
    else if (/\bMALE\b/.test(cleanUpper)) genderChar = "M";
  }
  const detectedType = resolvePassengerType(genderChar, dobDate, expiryDate);
  const detectedGender = genderChar === "F" ? "Female" : (genderChar === "M" ? "Male" : inferGenderFromType(detectedType, ""));
  const detectedTitle = inferTitleFromGenderAndType(detectedGender, detectedType);
  return { title: detectedTitle, name: fullName, gender: detectedGender, passport: passportNo, type: detectedType };
}

function resizeImageForOcr(file, maxDim) {
  return new Promise(function (resolve) {
    const limit = maxDim || 1800, reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        let w = img.width, h = img.height;
        if (w <= limit && h <= limit) { resolve(file); return; }
        if (w > h) { h = Math.round((h * limit) / w); w = limit; } else { w = Math.round((w * limit) / h); h = limit; }
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        canvas.toBlob(function (blob) { resolve(blob || file); }, "image/jpeg", 0.92);
      };
      img.onerror = function () { resolve(file); };
      img.src = ev.target.result;
    };
    reader.onerror = function () { resolve(file); };
    reader.readAsDataURL(file);
  });
}

function attachPassportOcrToRow(rowEl) {
  if (!rowEl) return;
  const titleSel = rowEl.querySelector(".p-title");
  const gSel = rowEl.querySelector(".p-gender");
  const tSel = rowEl.querySelector(".p-type");

  if (rowEl.dataset.syncAttached !== "1") {
    rowEl.dataset.syncAttached = "1";
    if (titleSel) {
      titleSel.addEventListener("change", function () { syncRowFromTitle(rowEl); });
      titleSel.addEventListener("input", function () { syncRowFromTitle(rowEl); });
    }
    if (gSel && tSel) {
      gSel.addEventListener("change", function () {
        tSel.value = inferTypeFromGenderAndType(gSel.value, tSel.value);
        if (titleSel) titleSel.value = inferTitleFromGenderAndType(gSel.value, tSel.value);
      });
      tSel.addEventListener("change", function () {
        const g = inferGenderFromType(tSel.value, "");
        if (g) gSel.value = g;
        if (titleSel) titleSel.value = inferTitleFromGenderAndType(gSel ? gSel.value : g, tSel.value);
      });
    }
  }

  const fileInput = rowEl.querySelector(".p-passport-file"), statusEl = rowEl.querySelector(".p-ocr-status");
  const nameInput = rowEl.querySelector(".p-name"), passInput = rowEl.querySelector(".p-passport");
  if (!fileInput || fileInput.dataset.ocrAttached === "1") return;
  fileInput.dataset.ocrAttached = "1";

  fileInput.addEventListener("change", async function () {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (typeof Tesseract === "undefined") {
      if (statusEl) { statusEl.textContent = "OCR লাইব্রেরি লোড হয়নি।"; statusEl.style.color = "#b91c1c"; }
      return;
    }
    if (statusEl) { statusEl.textContent = "পাসপোর্ট স্ক্যান হচ্ছে..."; statusEl.style.color = "#0369a1"; }
    try {
      const preparedImg = await resizeImageForOcr(file, 1800);
      const result = await Tesseract.recognize(preparedImg, "eng");
      const parsed = parsePassportOcrText((result && result.data && result.data.text) || "");
      if (parsed.title && titleSel) titleSel.value = parsed.title;
      if (parsed.name && nameInput) nameInput.value = parsed.name;
      if (parsed.gender && gSel) gSel.value = parsed.gender;
      if (parsed.type && tSel) tSel.value = parsed.type;
      else if (parsed.gender && tSel) tSel.value = inferTypeFromGenderAndType(parsed.gender, tSel.value);
      if (parsed.passport && passInput) passInput.value = parsed.passport;

      if (parsed.name || parsed.passport) {
        saveCustomerRecord(
          nameInput ? nameInput.value : parsed.name,
          gSel ? gSel.value : parsed.gender,
          tSel ? tSel.value : "Male Adult",
          passInput ? passInput.value : parsed.passport,
          titleSel ? titleSel.value : parsed.title
        );
        if (statusEl) {
          statusEl.textContent = (parsed.name && parsed.passport) ? "অটো-ফিল সম্পন্ন হয়েছে!" : "আংশিক তথ্য পাওয়া গেছে—বাকিটা চেক করুন।";
          statusEl.style.color = (parsed.name && parsed.passport) ? "#15803d" : "#b45309";
        }
      } else if (statusEl) {
        statusEl.textContent = "স্পষ্ট তথ্য পাওয়া যায়নি—হাতে লিখে দিন।";
        statusEl.style.color = "#b45309";
      }
    } catch (err) {
      if (statusEl) { statusEl.textContent = "স্ক্যানে সমস্যা হয়েছে।"; statusEl.style.color = "#b91c1c"; }
    } finally {
      fileInput.value = "";
    }
  });
}

/* --- Dropdowns & Pickers --- */
function getSavedTickets() { return readArr(KEYS.tickets); }
function setSavedTickets(list) { writeVal(KEYS.tickets, list); }

function bindSearchPicker(inputEl, flagName, getItems, onPick) {
  if (!inputEl || inputEl.dataset[flagName] === "1") return;
  inputEl.dataset[flagName] = "1";
  const parent = inputEl.parentElement;
  parent.classList.add("code-picker-wrap");
  const menu = document.createElement("div");
  menu.className = "code-dropdown";
  parent.appendChild(menu);

  function render() {
    const items = getItems(inputEl.value.trim()) || [];
    if (!items.length) {
      menu.innerHTML = "<div class='code-opt'><span class='c-badge'>---</span><span>খুঁজে পাওয়া যায়নি</span></div>";
      menu.classList.add("open");
      return;
    }
    menu.innerHTML = items.map(function (it, idx) {
      return "<div class='code-opt" + (idx === 0 ? " active" : "") + "' data-idx='" + idx + "'><span class='c-badge'>" + it.badge + "</span><span>" + it.label + "</span></div>";
    }).join("");
    menu.querySelectorAll(".code-opt").forEach(function (optEl) {
      optEl.addEventListener("mousedown", function (e) {
        e.preventDefault();
        const picked = items[Number(optEl.getAttribute("data-idx"))];
        if (!picked) return;
        inputEl.value = picked.value;
        menu.classList.remove("open");
        if (typeof onPick === "function") onPick(picked.raw, picked.value);
      });
    });
    menu.classList.add("open");
  }

  inputEl.addEventListener("focus", render);
  inputEl.addEventListener("click", render);
  inputEl.addEventListener("input", function () { render(); if (typeof onPick === "function") onPick(null, inputEl.value.trim().toUpperCase()); });
  inputEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && menu.classList.contains("open")) {
      const first = menu.querySelector(".code-opt[data-idx]");
      if (first) { e.preventDefault(); first.dispatchEvent(new MouseEvent("mousedown")); }
    }
  });
  inputEl.addEventListener("blur", function () { setTimeout(function () { menu.classList.remove("open"); }, 150); });
}

function attachAirportDropdown(inputEl, onPickCallback) {
  bindSearchPicker(inputEl, "pickerAttached", function (raw) {
    const q = raw.toLowerCase();
    return AIRPORT_LIST.map(function (ap) {
      let sc = 0;
      const code = ap.code.toLowerCase(), name = ap.name.toLowerCase(), ctry = (ap.country || "").toLowerCase();
      if (!q) sc = 1; else if (code === q) sc = 100; else if (code.startsWith(q)) sc = 80;
      else if (name.startsWith(q)) sc = 60; else if (name.includes(" " + q) || name.includes(", " + q)) sc = 40;
      else if (ctry.startsWith(q)) sc = 30; else if (code.includes(q) || name.includes(q) || ctry.includes(q)) sc = 10;
      return { ap: ap, sc: sc };
    }).filter(function (r) { return r.sc > 0; })
      .sort(function (a, b) { return b.sc !== a.sc ? b.sc - a.sc : a.ap.code.localeCompare(b.ap.code); })
      .slice(0, 150).map(function (r) {
        return { badge: r.ap.code, label: r.ap.name + (r.ap.country ? " (" + r.ap.country + ")" : ""), value: r.ap.code, raw: r.ap.code };
      });
  }, function (raw, val) { if (typeof onPickCallback === "function") onPickCallback(val); });
}

function attachAirlineDropdown(inputEl, onPickAirline) {
  bindSearchPicker(inputEl, "airlinePicker", function (raw) {
    const q = raw.toLowerCase();
    return AIRLINE_LIST.map(function (al) {
      let sc = 0;
      const name = (al.name || "").toLowerCase(), iata = (al.iata || "").toLowerCase();
      if (!q) sc = 1; else if (iata === q || name === q) sc = 100; else if (iata.startsWith(q) || name.startsWith(q)) sc = 80;
      else if (name.includes(" " + q)) sc = 50; else if (name.includes(q) || iata.includes(q)) sc = 20;
      return { al: al, sc: sc };
    }).filter(function (r) { return r.sc > 0; })
      .sort(function (a, b) { return b.sc !== a.sc ? b.sc - a.sc : a.al.name.localeCompare(b.al.name); })
      .slice(0, 50).map(function (r) { return { badge: r.al.iata || "AIR", label: r.al.name, value: r.al.name, raw: r.al }; });
  }, function (alObj, val) {
    const found = alObj || AIRLINE_LIST.find(function (x) { return x.name.toLowerCase() === val.toLowerCase() || (x.iata && x.iata.toLowerCase() === val.toLowerCase()); });
    if (found && typeof onPickAirline === "function") onPickAirline(found);
  });
}

attachAirportDropdown(document.getElementById("fromCode"));
attachAirportDropdown(document.getElementById("toCode"));
attachPassportOcrToRow(document.querySelector("#passengersList .passenger-row"));

function attach24HourPicker(inputEl, onChangeCb) {
  if (!inputEl || inputEl.dataset.t24Attached === "1") return;
  inputEl.dataset.t24Attached = "1";
  const parent = inputEl.parentElement;
  parent.classList.add("code-picker-wrap");
  const box = document.createElement("div");
  box.className = "time24-box";
  parent.appendChild(box);
  const hours = Array.from({ length: 24 }, function (_, i) { return String(i).padStart(2, "0"); });
  const mins = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];

  function renderBox() {
    const norm = normalize24Time(inputEl.value, "08:00"), parts = norm.split(":");
    box.innerHTML =
      "<div class='time24-cols'>" +
        "<div class='time24-list'>" + hours.map(function (h) { return "<div class='time24-item" + (h === parts[0] ? " picked" : "") + "' data-h='" + h + "'>" + h + "</div>"; }).join("") + "</div>" +
        "<div class='time24-list'>" + mins.map(function (m) { return "<div class='time24-item" + (m === parts[1] ? " picked" : "") + "' data-m='" + m + "'>" + m + "</div>"; }).join("") + "</div>" +
      "</div>" +
      "<div class='time24-foot'><span>24h: <strong>" + norm + "</strong></span><button type='button' class='btn-t24-done'>OK</button></div>";

    box.querySelectorAll(".time24-item[data-h]").forEach(function (el) {
      el.addEventListener("mousedown", function (e) { e.preventDefault(); inputEl.value = el.getAttribute("data-h") + ":" + normalize24Time(inputEl.value, "08:00").split(":")[1]; renderBox(); if (onChangeCb) onChangeCb(); });
    });
    box.querySelectorAll(".time24-item[data-m]").forEach(function (el) {
      el.addEventListener("mousedown", function (e) { e.preventDefault(); inputEl.value = normalize24Time(inputEl.value, "08:00").split(":")[0] + ":" + el.getAttribute("data-m"); renderBox(); if (onChangeCb) onChangeCb(); });
    });
    const doneBtn = box.querySelector(".btn-t24-done");
    if (doneBtn) doneBtn.addEventListener("mousedown", function (e) { e.preventDefault(); inputEl.value = normalize24Time(inputEl.value, "08:00"); box.classList.remove("open"); if (onChangeCb) onChangeCb(); });
  }

  ["focus", "click"].forEach(function (ev) { inputEl.addEventListener(ev, function () { renderBox(); box.classList.add("open"); }); });
  ["change", "blur"].forEach(function (ev) {
    inputEl.addEventListener(ev, function () {
      if (inputEl.value.trim()) inputEl.value = normalize24Time(inputEl.value, "08:00");
      if (ev === "blur") setTimeout(function () { box.classList.remove("open"); }, 150);
      if (onChangeCb) onChangeCb();
    });
  });
}

/* --- Legs & Search --- */
function createLegCard(direction, index, preset) {
  const d = preset || {}, div = document.createElement("div");
  div.className = "leg-card" + (direction === "ret" ? " ret-card" : "");
  div.dataset.direction = direction;

  const uid = direction + "_" + index + "_" + Math.floor(Math.random() * 100000);
  const flightListId = "fl_" + uid, acListId = "ac_" + uid, durListId = "dur_" + uid;
  const durOpts = COMMON_DURATIONS.map(function (x) { return "<option value='" + x + "'></option>"; }).join("");
  const acOpts = COMMON_AIRCRAFTS.map(function (x) { return "<option value='" + x + "'></option>"; }).join("");
  const initDepTime = d.depTime ? normalize24Time(d.depTime, "") : "", initArrTime = d.arrTime ? normalize24Time(d.arrTime, "") : "", bagVal = d.baggage || "";

  div.innerHTML =
    "<div class='leg-card-head'><span>" + (direction === "out" ? "Outbound Leg" : "Return Leg") + " #" + (index + 1) + "</span>" + (index > 0 || direction === "ret" ? "<button type='button' class='btn-del-leg'>মুছুন</button>" : "<span></span>") + "</div>" +
    "<div class='grid-leg'>" +
      "<div><label>Airline</label><input type='text' class='l-airline' value='" + (d.airline || "") + "' placeholder='Select or type Airline' autocomplete='off' /></div>" +
      "<div><label>Flight No</label><input type='text' class='l-flight' list='" + flightListId + "' value='" + (d.flight || "") + "' placeholder='Select or type Flight No' autocomplete='off' /><datalist id='" + flightListId + "'></datalist></div>" +
      "<div><label>Aircraft</label><input type='text' class='l-aircraft' list='" + acListId + "' value='" + (d.aircraft || "") + "' placeholder='Select or type Aircraft' autocomplete='off' /><datalist id='" + acListId + "'>" + acOpts + "</datalist></div>" +
      "<div><label>Flight Time</label><input type='text' class='l-duration' list='" + durListId + "' value='" + (d.duration || "") + "' placeholder='Auto by Timezone (or edit)' autocomplete='off' /><datalist id='" + durListId + "'>" + durOpts + "</datalist></div>" +
    "</div>" +
    "<div class='grid-leg'>" +
      "<div><label>Departure Code</label><input type='text' class='l-dep-code' value='" + (d.depCode || "") + "' placeholder='DAC' autocomplete='off' /></div>" +
      "<div><label>Arrival Code</label><input type='text' class='l-arr-code' value='" + (d.arrCode || "") + "' placeholder='Select Arrival Code' autocomplete='off' /></div>" +
      "<div><label>Cabin</label><input type='text' class='l-cabin' value='" + (d.cabin || "Economy (L)") + "' /></div>" +
      "<div><label>Baggage</label><select class='l-baggage'>" +
        "<option value=''" + (bagVal === "" ? " selected" : "") + ">Select Baggage</option>" +
        "<option value='ADT -> 20.0 kg'" + (bagVal === "ADT -> 20.0 kg" ? " selected" : "") + ">20 kg</option>" +
        "<option value='ADT -> 25.0 kg'" + (bagVal === "ADT -> 25.0 kg" ? " selected" : "") + ">25 kg</option>" +
        "<option value='ADT -> 30.0 kg'" + (bagVal === "ADT -> 30.0 kg" ? " selected" : "") + ">30 kg</option>" +
        "<option value='ADT -> 35.0 kg'" + (bagVal === "ADT -> 35.0 kg" ? " selected" : "") + ">35 kg</option>" +
        "<option value='ADT -> 40.0 kg'" + (bagVal === "ADT -> 40.0 kg" ? " selected" : "") + ">40 kg</option>" +
      "</select></div>" +
    "</div>" +
    "<div class='grid-leg'>" +
      "<div><label>Departure Date</label><input type='date' class='l-dep-date' value='" + (d.depDate || "") + "' /></div>" +
      "<div><label>Departure Time (24h)</label><input type='text' class='l-dep-time' value='" + initDepTime + "' placeholder='HH:MM (e.g. 15:45)' autocomplete='off' /></div>" +
      "<div><label>Arrival Date</label><input type='date' class='l-arr-date' value='" + (d.arrDate || "") + "' /></div>" +
      "<div><label>Arrival Time (24h)</label><input type='text' class='l-arr-time' value='" + initArrTime + "' placeholder='HH:MM (e.g. 18:15)' autocomplete='off' /></div>" +
    "</div>" +
    "<div class='grid-leg'>" +
      "<div><label>Departure Airport</label><input type='text' class='l-dep-airport' value='" + (d.depAirport || "") + "' placeholder='Departure Airport' /></div>" +
      "<div><label>Dep Terminal</label><input type='text' class='l-dep-term' value='" + (d.depTerm || "Terminal: 2") + "' /></div>" +
      "<div><label>Arrival Airport</label><input type='text' class='l-arr-airport' value='" + (d.arrAirport || "") + "' placeholder='Arrival Airport' /></div>" +
      "<div><label>Arr Terminal</label><input type='text' class='l-arr-term' value='" + (d.arrTerm || "Terminal: 3") + "' /></div>" +
    "</div>";

  const delBtn = div.querySelector(".btn-del-leg");
  if (delBtn) delBtn.addEventListener("click", function () { div.remove(); });

  const flightDl = div.querySelector("#" + flightListId), acDl = div.querySelector("#" + acListId);
  attachAirlineDropdown(div.querySelector(".l-airline"), function (alObj) {
    flightDl.innerHTML = "";
    if (alObj && Array.isArray(alObj.flights)) alObj.flights.forEach(function (fn) { const o = document.createElement("option"); o.value = fn; flightDl.appendChild(o); });
    if (alObj && Array.isArray(alObj.aircrafts) && alObj.aircrafts.length) {
      acDl.innerHTML = "";
      alObj.aircrafts.forEach(function (ac) { const o = document.createElement("option"); o.value = ac; acDl.appendChild(o); });
    }
  });

  const depCodeEl = div.querySelector(".l-dep-code"), arrCodeEl = div.querySelector(".l-arr-code");
  const depApEl = div.querySelector(".l-dep-airport"), arrApEl = div.querySelector(".l-arr-airport");
  const depDateEl = div.querySelector(".l-dep-date"), depTimeEl = div.querySelector(".l-dep-time");
  const arrDateEl = div.querySelector(".l-arr-date"), arrTimeEl = div.querySelector(".l-arr-time");
  const durationEl = div.querySelector(".l-duration");

  let manualDurationOverride = false;
  if (d.duration && d.duration.trim()) {
    const expected = calculateDuration(d.depDate, d.depTime, d.arrDate, d.arrTime, d.depCode, d.arrCode);
    if (expected && expected !== d.duration.trim()) manualDurationOverride = true;
  }

  function autoDur() {
    if (manualDurationOverride) return;
    const calc = calculateDuration(depDateEl.value, depTimeEl.value, arrDateEl.value, arrTimeEl.value, depCodeEl.value, arrCodeEl.value);
    if (calc) durationEl.value = calc;
  }

  function bindAirport(codeEl, apEl) {
    attachAirportDropdown(codeEl, function (codeVal) {
      const c = (codeVal !== undefined ? codeVal : codeEl.value).trim().toUpperCase();
      apEl.value = !c ? "" : (AIRPORT_NAMES[c] || (c.length === 3 ? c + " Airport" : apEl.value));
      manualDurationOverride = false;
      autoDur();
    });
  }
  bindAirport(depCodeEl, depApEl);
  bindAirport(arrCodeEl, arrApEl);
  [depTimeEl, arrTimeEl].forEach(function (tEl) { attach24HourPicker(tEl, function () { manualDurationOverride = false; autoDur(); }); });
  [depDateEl, arrDateEl].forEach(function (dEl) { dEl.addEventListener("change", function () { manualDurationOverride = false; autoDur(); }); });
  ["input", "change"].forEach(function (ev) { durationEl.addEventListener(ev, function () { manualDurationOverride = Boolean(durationEl.value.trim()); }); });
  if (!d.duration) autoDur();
  return div;
}

const outContainer = document.getElementById("outboundLegsContainer"), retContainer = document.getElementById("returnLegsContainer");
const fromCodeInput = document.getElementById("fromCode"), travelDateInput = document.getElementById("travelDate");
const initialDepCode = (fromCodeInput.value.trim() || "DAC").toUpperCase();
outContainer.appendChild(createLegCard("out", 0, { depCode: initialDepCode, depAirport: AIRPORT_NAMES[initialDepCode] || "", arrCode: "", arrAirport: "" }));

fromCodeInput.addEventListener("input", function () {
  const firstLeg = outContainer.querySelector(".leg-card");
  if (firstLeg) { firstLeg.querySelector(".l-dep-code").value = (fromCodeInput.value.trim() || "DAC").toUpperCase(); firstLeg.querySelector(".l-dep-code").dispatchEvent(new Event("input")); }
});
travelDateInput.addEventListener("change", function () {
  const firstLeg = outContainer.querySelector(".leg-card");
  if (firstLeg && travelDateInput.value) {
    if (!firstLeg.querySelector(".l-dep-date").value) firstLeg.querySelector(".l-dep-date").value = travelDateInput.value;
    if (!firstLeg.querySelector(".l-arr-date").value) firstLeg.querySelector(".l-arr-date").value = travelDateInput.value;
    firstLeg.querySelector(".l-dep-date").dispatchEvent(new Event("change"));
  }
});

document.getElementById("btnAddOutLeg").addEventListener("click", function () {
  const cards = outContainer.querySelectorAll(".leg-card"), last = cards[cards.length - 1];
  const nextDep = last ? last.querySelector(".l-arr-code").value.trim().toUpperCase() : "", nextDate = last ? last.querySelector(".l-arr-date").value : "";
  outContainer.appendChild(createLegCard("out", cards.length, { depCode: nextDep, depAirport: nextDep ? (AIRPORT_NAMES[nextDep] || nextDep + " Airport") : "", arrCode: "", arrAirport: "", depDate: nextDate, arrDate: nextDate }));
});

document.getElementById("btnCopyOutbound").addEventListener("click", function () {
  const outCards = Array.from(outContainer.querySelectorAll(".leg-card")).reverse();
  if (!outCards.length) return;
  retContainer.innerHTML = "";
  const retDate = document.getElementById("returnDate").value || "";
  outCards.forEach(function (c, i) {
    const dCode = c.querySelector(".l-arr-code").value.trim().toUpperCase(), aCode = c.querySelector(".l-dep-code").value.trim().toUpperCase();
    retContainer.appendChild(createLegCard("ret", i, {
      airline: c.querySelector(".l-airline").value, aircraft: c.querySelector(".l-aircraft").value, duration: "",
      depCode: dCode, arrCode: aCode, depAirport: dCode ? (AIRPORT_NAMES[dCode] || dCode + " Airport") : "", arrAirport: aCode ? (AIRPORT_NAMES[aCode] || aCode + " Airport") : "",
      depTerm: c.querySelector(".l-arr-term").value, arrTerm: c.querySelector(".l-dep-term").value,
      depDate: retDate, arrDate: retDate, depTime: c.querySelector(".l-dep-time").value, arrTime: c.querySelector(".l-arr-time").value,
      cabin: c.querySelector(".l-cabin").value, baggage: c.querySelector(".l-baggage").value
    }));
  });
});

document.getElementById("btnAddRetLeg").addEventListener("click", function () {
  const cards = retContainer.querySelectorAll(".leg-card"), last = cards[cards.length - 1];
  const nextDep = last ? last.querySelector(".l-arr-code").value.trim().toUpperCase() : "";
  retContainer.appendChild(createLegCard("ret", cards.length, { depCode: nextDep, depAirport: nextDep ? (AIRPORT_NAMES[nextDep] || nextDep + " Airport") : "", arrCode: "", arrAirport: "" }));
});

document.getElementById("btnManualToggle").addEventListener("click", function () { document.getElementById("manualBox").classList.toggle("open"); });

function readContainerLegs(containerEl, direction, fallbackDate) {
  const result = [];
  containerEl.querySelectorAll(".leg-card").forEach(function (c) {
    const depCode = c.querySelector(".l-dep-code").value.trim().toUpperCase(), arrCode = c.querySelector(".l-arr-code").value.trim().toUpperCase();
    const airline = c.querySelector(".l-airline").value.trim(), flight = c.querySelector(".l-flight").value.trim();
    if (!arrCode && !airline && !flight) return;
    const dCode = depCode || "DAC", aCode = arrCode || "DXB";
    const dDate = c.querySelector(".l-dep-date").value || fallbackDate || "2026-12-09", aDate = c.querySelector(".l-arr-date").value || dDate;
    const dTime = normalize24Time(c.querySelector(".l-dep-time").value, "10:00"), aTime = normalize24Time(c.querySelector(".l-arr-time").value, "13:00");
    result.push({
      direction: direction, airline: airline || "Airline", flight: (flight || "000").toUpperCase(),
      aircraft: c.querySelector(".l-aircraft").value.trim() || "Boeing-777",
      duration: c.querySelector(".l-duration").value.trim() || calculateDuration(dDate, dTime, aDate, aTime, dCode, aCode) || "3h 00m",
      depCode: dCode, arrCode: aCode,
      depAirport: c.querySelector(".l-dep-airport").value.trim() || AIRPORT_NAMES[dCode] || dCode,
      arrAirport: c.querySelector(".l-arr-airport").value.trim() || AIRPORT_NAMES[aCode] || aCode,
      depTerm: c.querySelector(".l-dep-term").value.trim() || "Terminal: 1", arrTerm: c.querySelector(".l-arr-term").value.trim() || "Terminal: 1",
      depDate: dDate, arrDate: aDate, depTime: dTime, arrTime: aTime,
      cabin: c.querySelector(".l-cabin").value.trim() || "Economy (L)", baggage: c.querySelector(".l-baggage").value || "ADT -> 25.0 kg"
    });
  });
  return result;
}

function showBanner() {
  const b = document.getElementById("selectedBanner");
  if (!selectedLegs.length) { b.style.display = "none"; return; }
  b.style.display = "block";
  b.innerHTML = "মোট " + selectedLegs.length + "টি ফ্লাইট সেগমেন্ট প্রস্তুত:<br/>" + selectedLegs.map(function (s, i) { return (i + 1) + ". " + s.airline + " (" + s.flight + ") : " + s.depCode + " -> " + s.arrCode + " (" + s.depDate + " " + s.depTime + " - " + s.arrTime + " | " + s.duration + ")"; }).join("<br/>");
  document.getElementById("passengerSection").style.display = "block";
}

function loadLegsIntoFormAndApply(legsList, fromVal, toVal, savedTravelDate, savedReturnDate) {
  if (!Array.isArray(legsList) || !legsList.length) return;
  outContainer.innerHTML = "";
  retContainer.innerHTML = "";
  const outLegs = legsList.filter(function (x) { return x.direction !== "ret"; });
  const retLegs = legsList.filter(function (x) { return x.direction === "ret"; });
  (outLegs.length ? outLegs : [legsList[0]]).forEach(function (leg, i) { outContainer.appendChild(createLegCard("out", i, leg)); });
  retLegs.forEach(function (leg, i) { retContainer.appendChild(createLegCard("ret", i, leg)); });
  if (fromVal) document.getElementById("fromCode").value = fromVal;
  if (toVal) document.getElementById("toCode").value = toVal;
  if (savedTravelDate) document.getElementById("travelDate").value = savedTravelDate;
  else if (legsList[0] && legsList[0].depDate) document.getElementById("travelDate").value = legsList[0].depDate;
  if (savedReturnDate) document.getElementById("returnDate").value = savedReturnDate;
  else if (retLegs[0] && retLegs[0].depDate) document.getElementById("returnDate").value = retLegs[0].depDate;
  selectedLegs = JSON.parse(JSON.stringify(legsList));
  showBanner();
}

document.getElementById("btnApplyManual").addEventListener("click", function () {
  const outDate = document.getElementById("travelDate").value || "2026-12-09", retDate = document.getElementById("returnDate").value || outDate;
  selectedLegs = readContainerLegs(outContainer, "out", outDate).concat(readContainerLegs(retContainer, "ret", retDate));
  if (!selectedLegs.length) { alert("অন্তত একটি ফ্লাইট সেগমেন্টের তথ্য দিন।"); return; }
  showBanner();
});

document.getElementById("btnApiSearch").addEventListener("click", async function () {
  const dep = document.getElementById("fromCode").value.trim().toUpperCase(), arr = document.getElementById("toCode").value.trim().toUpperCase();
  const list = document.getElementById("flightList");
  list.style.display = "block";
  list.innerHTML = "<p>ফ্লাইট খোঁজা হচ্ছে...</p>";
  let url = "https://api.aviationstack.com/v1/flights?access_key=" + encodeURIComponent(API_KEY);
  if (dep) url += "&dep_iata=" + encodeURIComponent(dep);
  if (arr) url += "&arr_iata=" + encodeURIComponent(arr);

  try {
    const data = await (await fetch(url)).json();
    if (!data.data || !data.data.length) { list.innerHTML = "<p>API-তে ফ্লাইট পাওয়া যায়নি। '+ Quick Manual Flight' দিয়ে সেগমেন্ট সেট করুন।</p>"; return; }
    flightsCache = data.data.slice(0, 8);
    list.innerHTML = "";
    flightsCache.forEach(function (f, i) {
      const airline = (f.airline && f.airline.name) || "Airline", code = (f.flight && (f.flight.iata || f.flight.number)) || "N/A";
      const dCode = (f.departure && f.departure.iata) || dep || "DEP", aCode = (f.arrival && f.arrival.iata) || arr || "ARR";
      const dTime = (f.departure && f.departure.scheduled) ? f.departure.scheduled.slice(11, 16) : "--:--", aTime = (f.arrival && f.arrival.scheduled) ? f.arrival.scheduled.slice(11, 16) : "--:--";
      const item = document.createElement("div");
      item.className = "flight-card";
      item.innerHTML = "<div><strong>" + airline + " (" + code + ")</strong><br/><small>" + dCode + " (" + dTime + ") -> " + aCode + " (" + aTime + ")</small></div><button type='button' class='btn-select' data-index='" + i + "'>সেগমেন্টে যোগ করুন</button>";
      list.appendChild(item);
    });
    list.querySelectorAll(".btn-select").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const f = flightsCache[Number(btn.getAttribute("data-index"))];
        const dCode = (f.departure && f.departure.iata) || dep || "DAC", aCode = (f.arrival && f.arrival.iata) || arr || "DXB";
        const dTime = normalize24Time((f.departure && f.departure.scheduled) ? f.departure.scheduled.slice(11, 16) : "", "10:00"), aTime = normalize24Time((f.arrival && f.arrival.scheduled) ? f.arrival.scheduled.slice(11, 16) : "", "13:00");
        const fDate = document.getElementById("travelDate").value || f.flight_date || "2026-12-09";
        selectedLegs.push({
          direction: "out", airline: (f.airline && f.airline.name) || "Airline", flight: (f.flight && (f.flight.iata || f.flight.number)) || "N/A",
          aircraft: (f.aircraft && f.aircraft.iata) || "Boeing-777", duration: calculateDuration(fDate, dTime, fDate, aTime, dCode, aCode) || "3h 15m",
          depCode: dCode, arrCode: aCode, depAirport: AIRPORT_NAMES[dCode] || dCode, arrAirport: AIRPORT_NAMES[aCode] || aCode,
          depTerm: (f.departure && f.departure.terminal) ? ("Terminal: " + f.departure.terminal) : "Terminal: 1",
          arrTerm: (f.arrival && f.arrival.terminal) ? ("Terminal: " + f.arrival.terminal) : "Terminal: 1",
          depDate: fDate, arrDate: fDate, depTime: dTime, arrTime: aTime, cabin: "Economy (L)", baggage: "ADT -> 30.0 kg"
        });
        showBanner();
      });
    });
  } catch (e) {
    list.innerHTML = "<p>API কল করতে সমস্যা হয়েছে। '+ Quick Manual Flight' ব্যবহার করুন।</p>";
  }
});

/* --- Passengers, Issue & History --- */
function buildPassengerRowHtml(canDelete) {
  const titleOptions = PASSENGER_TITLES.map(function (ttl) {
    return "<option value='" + ttl + "'>" + ttl + "</option>";
  }).join("");

  return (
    "<div class='p-box'><label>Title</label><select class='p-title'>" + titleOptions + "</select></div>" +
    "<div class='p-box'><label>Full Name</label><input type='text' class='p-name' placeholder='PASSENGER FULL NAME' /><div class='p-ocr-wrap'><label class='p-ocr-label'>Upload Passport (Image/Scan)<input type='file' class='p-passport-file' accept='image/*' style='display:none;' /></label><span class='p-ocr-status'></span></div></div>" +
    "<div class='p-box'><label>Gender</label><select class='p-gender'><option value='Male'>Male</option><option value='Female'>Female</option></select></div>" +
    "<div class='p-box'><label>Passenger Type</label><select class='p-type'><option value='Male Adult'>Male Adult</option><option value='Female Adult'>Female Adult</option><option value='Male Child'>Male Child</option><option value='Female Child'>Female Child</option><option value='Child'>Child</option><option value='Infant'>Infant</option></select></div>" +
    "<div class='p-box'><label>Passport Number</label><input type='text' class='p-passport' placeholder='A00000000' /></div>" +
    "<label class='check-wrap'><input type='checkbox' class='p-need-ticket' /><span>Ticket No?</span></label>" +
    (canDelete ? "<button type='button' class='btn-remove'>X</button>" : "")
  );
}

(function normalizeInitialPassengerRow() {
  const firstRow = document.querySelector("#passengersList .passenger-row");
  if (!firstRow) return;
  const oldTitle = firstRow.querySelector(".p-title") ? firstRow.querySelector(".p-title").value : "";
  const oldName = firstRow.querySelector(".p-name") ? firstRow.querySelector(".p-name").value : "";
  const oldType = firstRow.querySelector(".p-type") ? firstRow.querySelector(".p-type").value : "Male Adult";
  const oldGender = firstRow.querySelector(".p-gender") ? firstRow.querySelector(".p-gender").value : inferGenderFromType(oldType, "Male");
  const oldPass = firstRow.querySelector(".p-passport") ? firstRow.querySelector(".p-passport").value : "";
  const oldNeed = firstRow.querySelector(".p-need-ticket") ? firstRow.querySelector(".p-need-ticket").checked : false;

  firstRow.innerHTML = buildPassengerRowHtml(false);
  firstRow.querySelector(".p-name").value = oldName;
  firstRow.querySelector(".p-gender").value = oldGender;
  firstRow.querySelector(".p-type").value = oldType;
  firstRow.querySelector(".p-title").value = oldTitle || inferTitleFromGenderAndType(oldGender, oldType);
  firstRow.querySelector(".p-passport").value = oldPass;
  firstRow.querySelector(".p-need-ticket").checked = oldNeed;
  attachPassportOcrToRow(firstRow);
  syncRowFromTitle(firstRow);
})();

document.getElementById("btnAddPassenger").addEventListener("click", function () {
  const wrap = document.getElementById("passengersList"), row = document.createElement("div");
  row.className = "passenger-row";
  row.innerHTML = buildPassengerRowHtml(true);
  row.querySelector(".btn-remove").addEventListener("click", function () { row.remove(); });
  attachPassportOcrToRow(row);
  syncRowFromTitle(row);
  wrap.appendChild(row);
});

function randomPnr() { return Math.random().toString(36).substring(2, 8).toUpperCase(); }
function autoTicketNumber() { return "997" + Math.floor(1000000000 + Math.random() * 9000000000); }
function buildBookingRef(legs) {
  const rawDate = (legs && legs[0] && legs[0].depDate) || document.getElementById("travelDate").value || new Date().toISOString().slice(0, 10);
  return "TFD" + (rawDate.replace(/[^0-9]/g, "").slice(0, 8) || "20261209") + String(Math.floor(10000 + Math.random() * 90000));
}

function renderItineraryWithLayovers(legs) {
  let html = "";
  legs.forEach(function (leg, idx) {
    html += "<div class='leg-block'><div class='leg-route-bar'><span>" + leg.depAirport + " (" + leg.depCode + ") &rarr; " + leg.arrAirport + " (" + leg.arrCode + ")</span></div>" +
      "<div class='leg-airline-bar'>" + leg.airline + " | Flight No - " + leg.flight + " | Aircraft Model - " + leg.aircraft + "</div>" +
      "<table class='leg-detail-table'><thead><tr><th>Date</th><th>Time</th><th>Flight Info</th><th>Flight Time</th><th>Cabin</th><th>Baggage</th></tr></thead><tbody>" +
      "<tr><td>" + formatTicketDisplayDate(leg.depDate) + "</td><td><span class='time-txt'>" + leg.depTime + "</span></td><td>Departs: <strong>" + leg.depAirport + " (" + leg.depCode + ")</strong> | " + leg.depTerm + "</td><td rowspan='2'><strong>" + leg.duration + "</strong></td><td rowspan='2'>" + leg.cabin + "</td><td rowspan='2'>" + leg.baggage + "</td></tr>" +
      "<tr><td>" + formatTicketDisplayDate(leg.arrDate) + "</td><td><span class='time-txt'>" + leg.arrTime + "</span></td><td>Arrival: <strong>" + leg.arrAirport + " (" + leg.arrCode + ")</strong> | " + leg.arrTerm + "</td></tr>" +
      "</tbody></table></div>";
    const next = legs[idx + 1];
    if (next) {
      const layoverTime = calculateLayover(leg, next);
      html += "<div class='layover-bar'>Connection at " + leg.arrAirport + " (" + leg.arrCode + ")" + (layoverTime ? " (" + layoverTime + ")" : "") + " &rarr; Next flight: " + next.airline + " (" + next.flight + ")</div>";
    }
  });
  return html;
}

function renderSavedTicketToSheet(tkt) {
  if (!tkt) return;
  document.title = tkt.bookingRef;
  document.getElementById("outAgencyName").textContent = tkt.agencyName;
  document.getElementById("outAgencyContact").textContent = tkt.agencyContact;
  document.getElementById("outBookingRef").textContent = "BOOKING REF: " + tkt.bookingRef;
  const tbody = document.getElementById("outPassengerRows");
  tbody.innerHTML = "";
  (tkt.passengers || []).forEach(function (p) {
    tbody.innerHTML += "<tr><td><strong>" + formatPassengerDisplayName(p.name, p.title, p.type, p.gender) + "</strong></td><td>" + p.type + "</td><td>" + p.passport + "</td><td><strong>" + tkt.pnr + "</strong></td><td>" + (p.ticketNo || "") + "</td></tr>";
  });
  document.getElementById("itineraryBox").innerHTML = renderItineraryWithLayovers(tkt.legs || []);
  document.getElementById("ticketSheetWrap").style.display = "block";
  document.getElementById("ticketSheetWrap").scrollIntoView({ behavior: "smooth" });
}

function refreshTicketHistoryUI(filterQuery) {
  const wrap = document.getElementById("savedTicketsList"), countEl = document.getElementById("savedTicketCount");
  if (!wrap) return;
  const q = (filterQuery || "").trim().toLowerCase(), all = getSavedTickets();
  if (countEl) countEl.textContent = String(all.length);
  const filtered = all.filter(function (t) {
    if (!q) return true;
    const paxText = (t.passengers || []).map(function (p) { return p.name + " " + p.passport; }).join(" ").toLowerCase();
    return (t.bookingRef || "").toLowerCase().includes(q) || (t.pnr || "").toLowerCase().includes(q) || (t.routeSummary || "").toLowerCase().includes(q) || paxText.includes(q);
  });
  if (!filtered.length) { wrap.innerHTML = "<div style='font-size:12.5px;color:#64748b;padding:8px;'>এখনো কোনো টিকিট সেভ করা নেই।</div>"; return; }
  wrap.innerHTML = "";
  filtered.forEach(function (t) {
    const paxNames = (t.passengers || []).map(function (p) { return formatPassengerDisplayName(p.name, p.title, p.type, p.gender); }).join(", ");
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = "<div class='history-meta'><strong>" + t.bookingRef + "</strong> | PNR: <strong>" + t.pnr + "</strong> | " + (t.routeSummary || "") + "<br/><small>Passenger: " + paxNames + " | Agency: " + t.agencyName + "</small></div>" +
      "<div class='history-btns'><button type='button' class='btn-view-tkt'>টিকিট খুলুন / PDF</button><button type='button' class='btn-del-tkt'>মুছুন</button></div>";
    item.querySelector(".btn-view-tkt").addEventListener("click", function () { renderSavedTicketToSheet(t); });
    item.querySelector(".btn-del-tkt").addEventListener("click", function () {
      setSavedTickets(getSavedTickets().filter(function (x) { return x.bookingRef !== t.bookingRef; }));
      refreshTicketHistoryUI(document.getElementById("historySearchInput").value);
    });
    wrap.appendChild(item);
  });
}

document.getElementById("btnIssueTicket").addEventListener("click", function () {
  if (!selectedLegs.length) { alert("আগে '+ Quick Manual Flight' দিয়ে ফ্লাইট সেট করুন অথবা API থেকে ফ্লাইট যোগ করুন।"); return; }
  const agencyName = (document.getElementById("agencyName").value || "SKYLINE TRAVELS").trim().toUpperCase(), agencyContact = (document.getElementById("agencyContact").value || "").trim();
  setActiveAgency({ name: agencyName, contact: agencyContact });
  const sharedPnr = randomPnr(), bookingRef = buildBookingRef(selectedLegs);
  document.title = bookingRef;
  document.getElementById("outAgencyName").textContent = agencyName;
  document.getElementById("outAgencyContact").textContent = agencyContact;
  document.getElementById("outBookingRef").textContent = "BOOKING REF: " + bookingRef;

  const tbody = document.getElementById("outPassengerRows");
  tbody.innerHTML = "";
  const savedPax = [];
  document.querySelectorAll("#passengersList .passenger-row").forEach(function (r, idx) {
    const rawName = (r.querySelector(".p-name").value.trim() || ("PASSENGER " + (idx + 1))).toUpperCase();
    const type = r.querySelector(".p-type").value;
    const gender = r.querySelector(".p-gender") ? r.querySelector(".p-gender").value : inferGenderFromType(type, "Male");
    const title = r.querySelector(".p-title") ? r.querySelector(".p-title").value : inferTitleFromGenderAndType(gender, type);
    const passport = (r.querySelector(".p-passport").value.trim() || "A00000000").toUpperCase();
    const ticketNo = r.querySelector(".p-need-ticket").checked ? autoTicketNumber() : "";
    const displayPaxName = formatPassengerDisplayName(rawName, title, type, gender);
    tbody.innerHTML += "<tr><td><strong>" + displayPaxName + "</strong></td><td>" + type + "</td><td>" + passport + "</td><td><strong>" + sharedPnr + "</strong></td><td>" + ticketNo + "</td></tr>";
    savedPax.push({ title: title, name: rawName, gender: gender, type: type, passport: passport, ticketNo: ticketNo });
    saveCustomerRecord(rawName, gender, type, passport, title);
  });

  document.getElementById("itineraryBox").innerHTML = renderItineraryWithLayovers(selectedLegs);
  document.getElementById("ticketSheetWrap").style.display = "block";
  const firstLeg = selectedLegs[0], lastLeg = selectedLegs[selectedLegs.length - 1];
  const tickets = getSavedTickets().filter(function (x) { return x.bookingRef !== bookingRef; });
  tickets.unshift({ bookingRef: bookingRef, pnr: sharedPnr, agencyName: agencyName, agencyContact: agencyContact, routeSummary: firstLeg.depCode + " -> " + lastLeg.arrCode + " (" + firstLeg.depDate + ")", passengers: savedPax, legs: JSON.parse(JSON.stringify(selectedLegs)) });
  setSavedTickets(tickets);
  refreshTicketHistoryUI(document.getElementById("historySearchInput").value);
});

document.getElementById("btnPrintPdf").addEventListener("click", function () {
  const currentRef = (document.getElementById("outBookingRef").textContent || "").replace(/^BOOKING REF:\s*/i, "").trim();
  if (currentRef) document.title = currentRef;
  window.print();
});

(function initManagers() {
  refreshSegmentDropdown();
  refreshCustomerDropdown();
  refreshTicketHistoryUI("");
  const segSel = document.getElementById("savedSegmentSelect"), saveSegBtn = document.getElementById("btnSaveSegment"), delSegBtn = document.getElementById("btnDeleteSegment");

  if (saveSegBtn) {
    saveSegBtn.addEventListener("click", function () {
      const depDateVal = document.getElementById("travelDate").value || "";
      const retDateVal = document.getElementById("returnDate").value || "";
      const outDate = depDateVal || "2026-12-09";
      const retDate = retDateVal || outDate;

      const currentLegs = selectedLegs.length
        ? selectedLegs
        : readContainerLegs(outContainer, "out", outDate).concat(readContainerLegs(retContainer, "ret", retDate));

      const fromVal = document.getElementById("fromCode").value.trim().toUpperCase();
      const toVal = document.getElementById("toCode").value.trim().toUpperCase();

      if (!currentLegs.length && !fromVal && !toVal) {
        alert("আগে Airport Code এবং Travel Date দিন অথবা ফ্লাইট সেগমেন্ট সেট করুন।");
        return;
      }

      const legsToSave = currentLegs.length ? currentLegs : [{
        direction: "out",
        airline: "Airline",
        flight: "",
        aircraft: "Boeing-777",
        duration: "3h 00m",
        depCode: fromVal || "DAC",
        arrCode: toVal || "DXB",
        depAirport: AIRPORT_NAMES[fromVal] || fromVal || "DAC",
        arrAirport: AIRPORT_NAMES[toVal] || toVal || "DXB",
        depTerm: "Terminal: 1",
        arrTerm: "Terminal: 1",
        depDate: depDateVal,
        arrDate: depDateVal,
        depTime: "10:00",
        arrTime: "13:00",
        cabin: "Economy (L)",
        baggage: "ADT -> 25.0 kg"
      }];

      const title = buildSegmentLabel(legsToSave, fromVal, toVal);
      const list = getSavedSegments();
      const entry = {
        title: title,
        fromCode: fromVal || (legsToSave[0] && legsToSave[0].depCode) || "",
        toCode: toVal || (legsToSave[legsToSave.length - 1] && legsToSave[legsToSave.length - 1].arrCode) || "",
        travelDate: depDateVal,
        returnDate: retDateVal,
        legs: JSON.parse(JSON.stringify(legsToSave))
      };

      const existingIdx = list.findIndex(function (x) { return x.title === title; });
      if (existingIdx >= 0) list[existingIdx] = entry;
      else list.unshift(entry);

      setSavedSegments(list);
      refreshSegmentDropdown(title);
      alert("Flight Segment সেভ হয়েছে:\n" + title);
    });
  }

  if (segSel) {
    segSel.addEventListener("change", function () {
      const idx = parseInt(segSel.value, 10), list = getSavedSegments();
      if (!isNaN(idx) && list[idx]) {
        const s = list[idx];
        loadLegsIntoFormAndApply(s.legs || [], s.fromCode, s.toCode, s.travelDate, s.returnDate);
      }
    });
  }

  if (delSegBtn && segSel) {
    delSegBtn.addEventListener("click", function () {
      const idx = parseInt(segSel.value, 10), list = getSavedSegments();
      if (isNaN(idx) || !list[idx]) { alert("ডিলিট করার জন্য ড্রপডাউন থেকে একটি সেভ করা Segment সিলেক্ট করুন।"); return; }
      list.splice(idx, 1);
      setSavedSegments(list);
      refreshSegmentDropdown();
    });
  }

  const custSel = document.getElementById("savedCustomerSelect"), delCustBtn = document.getElementById("btnDeleteCustomer");
  const searchInput = document.getElementById("historySearchInput"), exportBtn = document.getElementById("btnExportBackup"), importBtn = document.getElementById("btnImportBackup"), importFile = document.getElementById("importBackupFile");
  let lastPickedCustomerIdx = -1;

  if (custSel) {
    custSel.addEventListener("change", function () {
      const idx = parseInt(custSel.value, 10), list = getSavedCustomers();
      if (isNaN(idx) || !list[idx]) { lastPickedCustomerIdx = -1; return; }
      lastPickedCustomerIdx = idx;
      const c = list[idx], rows = document.querySelectorAll("#passengersList .passenger-row");
      let targetRow = Array.from(rows).find(function (r) { return !r.querySelector(".p-name").value.trim(); });
      if (!targetRow) { document.getElementById("btnAddPassenger").click(); const updated = document.querySelectorAll("#passengersList .passenger-row"); targetRow = updated[updated.length - 1]; }
      if (targetRow) {
        const gVal = c.gender || inferGenderFromType(c.type, "Male");
        const tVal = c.title || inferTitleFromGenderAndType(gVal, c.type);
        if (targetRow.querySelector(".p-title")) targetRow.querySelector(".p-title").value = tVal;
        targetRow.querySelector(".p-name").value = c.name;
        if (targetRow.querySelector(".p-gender")) targetRow.querySelector(".p-gender").value = gVal;
        targetRow.querySelector(".p-type").value = c.type;
        targetRow.querySelector(".p-passport").value = c.passport;
      }
      custSel.value = "";
    });
  }

  if (delCustBtn) {
    delCustBtn.addEventListener("click", function () {
      const list = getSavedCustomers();
      if (!list.length) return;
      const selectedIdx = custSel ? parseInt(custSel.value, 10) : NaN;
      const targetIdx = !isNaN(selectedIdx) && list[selectedIdx] ? selectedIdx : lastPickedCustomerIdx;
      if (targetIdx >= 0 && list[targetIdx]) {
        if (!confirm("এই কাস্টমারকে লিস্ট থেকে মুছতে চান?\n" + list[targetIdx].name + " | PP: " + list[targetIdx].passport)) return;
        list.splice(targetIdx, 1);
        lastPickedCustomerIdx = -1;
        setSavedCustomers(list);
        refreshCustomerDropdown();
        return;
      }
      const nameToDel = prompt("কোন কাস্টমারের নাম বা পাসপোর্ট মুছতে চান লিখুন:");
      if (!nameToDel) return;
      const q = nameToDel.trim().toUpperCase();
      setSavedCustomers(list.filter(function (c) { return c.name.toUpperCase() !== q && (c.passport || "").toUpperCase() !== q; }));
      refreshCustomerDropdown();
    });
  }

  if (searchInput) searchInput.addEventListener("input", function () { refreshTicketHistoryUI(searchInput.value); });
  if (exportBtn) {
    exportBtn.addEventListener("click", function () {
      const blob = new Blob([JSON.stringify({ agencies: getSavedAgencies(), segments: getSavedSegments(), customers: getSavedCustomers(), tickets: getSavedTickets() }, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "eticket_backup_" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
    });
  }
  if (importBtn && importFile) {
    importBtn.addEventListener("click", function () { importFile.click(); });
    importFile.addEventListener("change", function () {
      const file = importFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        try {
          const data = JSON.parse(ev.target.result);
          if (Array.isArray(data.agencies)) { setSavedAgencies(data.agencies); refreshAgencyDropdown(); }
          if (Array.isArray(data.segments)) { setSavedSegments(data.segments); refreshSegmentDropdown(); }
          if (Array.isArray(data.customers)) { setSavedCustomers(data.customers); refreshCustomerDropdown(); }
          if (Array.isArray(data.tickets)) { setSavedTickets(data.tickets); refreshTicketHistoryUI(""); }
          alert("সব ডাটা সফলভাবে Restore হয়েছে!");
        } catch (err) {
          alert("সঠিক Backup JSON ফাইল সিলেক্ট করুন।");
        }
      };
      reader.readAsText(file);
    });
  }
})();