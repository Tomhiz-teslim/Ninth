// Small helpers used by site.js.


/**
 * Builds HTML safely. Everything placed inside ${} is escaped, so text typed by a visitor
 * can never run as code. Results of html`` itself are left alone.
 */
class SafeHtml {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
function html(strings, ...values) {
  const show = (v) => {
    if (v instanceof SafeHtml) return v.text;
    if (Array.isArray(v)) return v.map(show).join("");
    return v === false || v == null ? "" : escapeHtml(v);
  };
  return new SafeHtml(strings.reduce((out, part, i) => out + show(values[i - 1]) + part));
}

/** Web links only, so a javascript: address can never be published. */
const safeUrl = (url) => (/^https?:\/\//i.test(url ?? "") ? url : "");

const mediaUrl = (path) => (path ? `images/${path}` : "");

function photo(path, alt, extra = "") {
  return html`<img src="${mediaUrl(path)}" alt="${alt}" ${new SafeHtml(extra)}>`;
}

const icon = (name) => new SafeHtml(`<svg class="icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`);

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TESTIMONY_KINDS = {
  restoration: "Restoration of life",
  children: "Blessed with children",
  spiritual: "Spiritual blessings",
  faithfulness: "God’s faithfulness",
};
const GALLERY_KINDS = {
  services: "Church services",
  congregation: "Congregation",
  prayer: "Prayer meetings",
  programmes: "Special programmes",
  thanksgiving: "Annual thanksgiving",
  celebrations: "Church celebrations",
  ministry: "Pastor and ministry events",
};
const GIVING_KINDS = {
  tithe: "Tithe",
  offering: "Offering",
  donation: "Donation",
  project: "Special project",
};
/** "17:00:00" becomes "5:00 PM". Midnight and noon are named, because 12:00 AM confuses people. */
function formatTime(value) {
  if (!value)
    return "";
  const [h, m] = value.split(":").map(Number);
  if (h === 0 && m === 0)
    return "12:00 midnight";
  if (h === 12 && m === 0)
    return "12:00 noon";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
function timeRange(start, end) {
  if (!start)
    return "Time to be announced";
  return end ? `${formatTime(start)} to ${formatTime(end)}` : formatTime(start);
}
function formatDate(iso, options) {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "UTC",
    ...(options ?? { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}
function dateRange(start, end) {
  return end && end !== start ? `${formatDate(start)} to ${formatDate(end)}` : formatDate(start);
}
/** Today's date in Lagos as YYYY-MM-DD. */
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
/** Accepts "0803 123 4567" or "+234 803 123 4567" and returns "2348031234567", or "" if invalid. */
function normalisePhone(raw) {
  let digits = raw.replace(/\D/g, "").replace(/^00/, "");
  if (digits.length === 11 && digits.startsWith("0"))
    digits = `234${digits.slice(1)}`;
  if (digits.startsWith("2340") && digits.length === 14)
    digits = `234${digits.slice(4)}`;
  return /^[1-9]\d{8,14}$/.test(digits) ? digits : "";
}
const whatsappLink = (number, message) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
const paragraphs = (text) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
const directionsLink = (query) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
function youtubeId(url) {
  return url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/))([\w-]{11})/)?.[1] ?? null;
}