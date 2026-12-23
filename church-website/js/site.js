// Fills the pages from content.js and updates.js, and runs the menu, gallery and WhatsApp forms.

const site = { settings: defaults, services: defaultServices, ...LISTS };
// The number may be typed as 0803 123 4567 or +234 803 123 4567.
defaults.contact.whatsapp = normalisePhone(defaults.contact.whatsapp);
defaults.contact.phone = normalisePhone(defaults.contact.phone);

/* ------------------------------------------------------------------ pieces of the page */

const confirmNote = (note) => note && html`<p class="confirm">${icon("info")}<span>${note}</span></p>`;
const hours = (time) => { const [h, m] = time.split(":").map(Number); return h + m / 60; };
const fact = (name, text) => html`<li>${icon(name)}<span>${text}</span></li>`;

function weekRow(s) {
  let bar = "";
  if (s.start_time) {
    const from = hours(s.start_time);
    const to = s.end_time ? hours(s.end_time) : 0;
    const known = to > from;
    bar = html`<span class="bar ${known ? "" : "open"}" style="left:${((from / 24) * 100).toFixed(2)}%;width:${(((known ? to - from : 2.5) / 24) * 100).toFixed(2)}%"></span>`;
  }
  return html`<li class="slot"><div><p class="slot-name">${s.title}</p><p>${timeRange(s.start_time, s.end_time)}</p>${s.location && html`<p class="small">${s.location}</p>`}${confirmNote(s.confirm_note)}</div><div class="track" aria-hidden="true">${bar}</div></li>`;
}

const upcoming = () => site.events
  .filter((e) => (e.ends_on || e.starts_on) >= today())
  .sort((a, b) => Number(b.featured) - Number(a.featured) || a.starts_on.localeCompare(b.starts_on));

const eventFacts = (e) => html`<ul class="facts">${fact("calendar", dateRange(e.starts_on, e.ends_on))}${fact("clock", timeRange(e.start_time, e.end_time))}${e.location && fact("pin", e.location)}</ul>`;

const eventList = (events) => html`<ul class="events">${events.map((e, i) => html`<li class="${i === 0 && e.featured ? "event featured" : "event"}">${e.poster_path && html`<div class="poster">${photo(e.poster_path, `Poster for ${e.title}`, 'loading="lazy"')}</div>`}<div><h3>${e.title}</h3>${eventFacts(e)}${e.description && html`<p class="clamp">${e.description}</p>`}<a class="link" href="event.html?name=${encodeURIComponent(e.slug)}">${e.registration_enabled ? "See details and register" : "See details"}<span class="sr-only"> for ${e.title}</span></a></div></li>`)}</ul>`;

function testimonyCards(items) {
  if (!items.length) {
    return html`<ul class="waiting-cards">${Object.values(TESTIMONY_KINDS).map((kind) => html`<li><h3>${kind}</h3><p>A testimony will appear here once the church has received and approved it.</p></li>`)}</ul>`;
  }
  return html`<ul class="testimonies">${items.map((t) => html`<li><figure>${t.title && html`<h3>${t.title}</h3>`}<blockquote class="flow">${paragraphs(t.body).map((p) => html`<p>${p}</p>`)}</blockquote><figcaption>${t.display_name && html`<strong>${t.display_name}</strong>`}${TESTIMONY_KINDS[t.category]}</figcaption></figure></li>`)}</ul>`;
}

const serviceIcon = (title) => (/school|study/i.test(title) ? "book" : /service/i.test(title) ? "church" : /visitation/i.test(title) ? "flame" : "sunrise");
const timeList = (items, when) => html`<dl class="time-list">${items.map((s) => html`<div><dt>${s.title}</dt><dd>${when(s)}${timeRange(s.start_time, s.end_time)}${s.confirm_note && " (please confirm)"}</dd></div>`)}</dl>`;

/** Each name matches a data-show="" attribute in the HTML. */
const sections = {
  announcement() {
    const a = site.announcements.find((x) => (!x.starts_on || x.starts_on <= today()) && (!x.ends_on || x.ends_on >= today()));
    return a && html`<p>${a.message} ${safeUrl(a.link_url) && html`<a href="${a.link_url}">${a.link_label || "Read more"}</a>`}</p>`;
  },
  week() {
    return DAYS.map((day, i) => {
      const items = site.services.filter((s) => s.frequency === "weekly" && s.day === i);
      return items.length ? html`<li class="day"><h3>${day}</h3><ul>${items.map(weekRow)}</ul></li>` : "";
    });
  },
  monthly: () => site.services.filter((s) => s.frequency === "monthly").map((s) => html`<li><h3>${s.title}</h3><ul class="facts">${fact("calendar", s.recurrence)}${fact("clock", timeRange(s.start_time, s.end_time))}${s.location && fact("pin", s.location)}</ul>${s.description && html`<p>${s.description}</p>`}${confirmNote(s.confirm_note)}</li>`),
  official: () => site.services.filter((s) => s.official).map((s) => {
    const monthly = s.frequency === "monthly";
    return html`<li class="${monthly ? "service monthly" : "service"}">${icon(serviceIcon(s.title))}<h2>${s.title}</h2><p class="when">${monthly ? s.recurrence : DAYS[s.day]}</p><p class="time">${timeRange(s.start_time, s.end_time)}</p>${s.description && html`<p>${s.description}</p>`}${confirmNote(s.confirm_note)}</li>`;
  }),
  "official-list": () => timeList(site.services.filter((s) => s.official), (s) => `${s.day === null ? s.recurrence : DAYS[s.day]}. `),
  "sunday-list": () => timeList(site.services.filter((s) => s.day === 0), () => ""),
  "home-events": () => { const e = upcoming(); return e.length ? eventList(e.slice(0, 5)) : ""; },
  events() {
    const e = upcoming();
    if (e.length) return eventList(e);
    return html`<p class="lead">No dated events are listed just now. Our weekly and monthly programmes continue as usual.</p><p><a class="link" href="activities.html">See the weekly timetable</a></p>`;
  },
  "home-testimonies": () => testimonyCards(site.testimonies.slice(0, 4)),
  testimonies: () => testimonyCards(site.testimonies),
  sermons() {
    if (!site.sermons.length) return html`<p class="lead">Recorded messages will be added here. Until then, come and hear the Word in person on Sunday.</p><p><a class="link" href="services.html">See service times</a></p>`;
    return html`<ul class="sermons">${site.sermons.map((s) => {
      const video = youtubeId(s.video_url);
      return html`<li><div><h2>${s.title}</h2><p>${[s.preacher, formatDate(s.preached_on)].filter(Boolean).join(", ")}</p>${s.scripture && html`<p><strong>${s.scripture}</strong></p>`}${s.summary && html`<p class="pre">${s.summary}</p>`}${!video && safeUrl(s.video_url) && html`<p><a class="btn btn-night" href="${s.video_url}" target="_blank" rel="noopener noreferrer">Watch this message</a></p>`}</div><div>${video && html`<iframe src="https://www.youtube-nocookie.com/embed/${video}" title="${s.title}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen"></iframe>`}${safeUrl(s.audio_url) && html`<audio controls preload="none" src="${s.audio_url}" aria-label="Listen to ${s.title}"></audio>`}</div></li>`;
    })}</ul>`;
  },
  gallery() {
    if (!site.gallery.length) {
      return html`<p class="lead">The church’s photographs are being gathered. They will be shown in these albums.</p><ul class="albums">${Object.values(GALLERY_KINDS).map((k) => html`<li>${k}</li>`)}</ul>`;
    }
    const albums = Object.entries(GALLERY_KINDS).filter(([key]) => site.gallery.some((g) => g.category === key));
    const button = (key, label) => html`<button type="button" class="btn btn-soft" data-album="${key}" aria-pressed="${String(gallery.album === key)}">${label}</button>`;
    return html`${albums.length > 1 && html`<div class="album-buttons" role="group" aria-label="Albums">${button("", "All photos")}${albums.map(([k, l]) => button(k, l))}</div>`}<ul class="photos">${gallery.shown().map((g, i) => html`<li><button type="button" data-open="${i}">${photo(g.image_path, g.alt || GALLERY_KINDS[g.category], 'loading="lazy"')}</button></li>`)}</ul>`;
  },
  bank() {
    const g = site.settings.giving;
    return g.enabled && html`<div class="panel"><h2>Give by bank transfer</h2><dl class="bank"><dt>Bank</dt><dd>${g.bankName}</dd><dt>Account name</dt><dd>${g.accountName}</dd><dt>Account number</dt><dd>${g.accountNumber}</dd></dl>${g.instructions && html`<p class="pre">${g.instructions}</p>`}</div>`;
  },
  "event-title": () => (page.event ? page.event.title : "This event is not listed"),
  "event-facts": () => (page.event ? eventFacts(page.event) : html`<p>It may be over, or the address may have changed. <a class="link" href="events.html">See all events</a></p>`),
  "event-body": () => page.event && html`${page.event.poster_path && html`<div class="poster whole">${photo(page.event.poster_path, `Poster for ${page.event.title}`)}</div>`}<div class="flow lead">${paragraphs(page.event.description).map((p) => html`<p class="pre">${p}</p>`)}</div>`,
};

const page = { event: null };

const gallery = {
  album: "", index: 0,
  shown: () => (gallery.album ? site.gallery.filter((g) => g.category === gallery.album) : site.gallery),
};

/* ------------------------------------------------------------------ putting it on the page */

const setting = (path) => path.split(".").reduce((value, key) => value?.[key], site.settings);
const all = (selector, fn) => document.querySelectorAll(selector).forEach(fn);
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" };

function link(el, url) {
  if (url) Object.entries({ href: url, ...(/^https:/.test(url) ? NEW_TAB : {}) }).forEach(([k, v]) => el.setAttribute(k, v));
  else ["href", "target", "rel"].forEach((k) => el.removeAttribute(k));
}

function render() {
  const { contact, church } = site.settings;
  if (document.body.dataset.page === "event") {
    const slug = new URLSearchParams(location.search).get("name");
    page.event = site.events.find((e) => e.slug === slug) ?? null;
    if (page.event) document.title = `${page.event.title} | ${church.name}`;
    const over = page.event && (page.event.ends_on || page.event.starts_on) < today();
    const open = Boolean(page.event?.registration_enabled && !over);
    document.getElementById("register").hidden = !open;
    document.getElementById("where").hidden = Boolean(page.event?.location); // Held somewhere else.
    document.getElementById("no-register").hidden = !page.event || open;
    document.getElementById("no-register").textContent = over ? "This event has ended." : "No registration is needed. Please come and join us.";
  }

  all("[data-text]", (el) => {
    const value = setting(el.dataset.text);
    el.textContent = value;
    if (el.dataset.optional !== undefined) el.closest(el.dataset.optional || "*").hidden = !value;
  });
  all("[data-flow]", (el) => { el.innerHTML = html`${paragraphs(setting(el.dataset.flow)).map((p) => html`<p class="pre">${p}</p>`)}`; });
  all("[data-lines]", (el) => { el.innerHTML = html`${setting(el.dataset.lines).map((line) => html`<li>${line}</li>`)}`; });
  all("[data-show]", (el) => {
    const next = html`${sections[el.dataset.show]() || ""}`.text;
    if (el.shown !== next) { el.innerHTML = next; el.shown = next; }
    el.hidden = next === "";
  });
  all("[data-when]", (el) => { el.hidden = !setting(el.dataset.when); });
  all("[data-unless]", (el) => { el.hidden = Boolean(setting(el.dataset.unless)); });

  all("[data-photo]", (el) => {
    const path = setting(el.dataset.photo);
    if (!path || el.shown === path) return;
    el.shown = path;
    el.classList.add("filled");
    el.innerHTML = photo(path, el.dataset.alt ? setting(el.dataset.alt) : "");
  });
  all("[data-logo]", (el) => {
    if (church.logo && !el.dataset.done) { el.innerHTML = html`<img src="${mediaUrl(church.logo)}" alt="">`; el.dataset.done = "1"; }
  });

  all("[data-whatsapp]", (el) => {
    el.querySelector("span").textContent = contact.whatsapp ? el.dataset.whatsapp : "WhatsApp coming soon";
    el.classList.toggle("waiting", !contact.whatsapp);
    link(el, contact.whatsapp && whatsappLink(contact.whatsapp, contact.whatsappMessage));
  });
  all("[data-facebook]", (el) => {
    const url = safeUrl(contact.facebookUrl);
    el.textContent = `${contact.facebookName} on Facebook${url ? "" : " (link coming soon)"}`;
    link(el, url);
  });
  all("[data-directions]", (el) => link(el, directionsLink(contact.mapQuery)));
  all("[data-phone]", (el) => { el.hidden = !contact.phone; el.textContent = `+${contact.phone}`; link(el, contact.phone && `tel:+${contact.phone}`); });
  all("[data-email]", (el) => { el.hidden = !contact.email; el.textContent = contact.email; link(el, contact.email && `mailto:${contact.email}`); });
  all("[data-map]", (el) => {
    const src = `https://www.google.com/maps?q=${encodeURIComponent(contact.mapQuery)}&z=16&output=embed`;
    if (el.getAttribute("src") !== src) el.src = src;
  });
  all("[data-giving-closed]", (el) => { el.hidden = site.settings.giving.enabled; });
}

/* ------------------------------------------------------------------ menu */

function startMenu() {
  const button = document.querySelector(".menu-button");
  const menu = document.getElementById("menu");
  if (!button) return;
  const set = (open) => {
    button.setAttribute("aria-expanded", String(open));
    button.querySelector("span").textContent = open ? "Close" : "Menu";
    menu.classList.toggle("open", open);
  };
  button.addEventListener("click", () => set(button.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) { set(false); button.focus(); }
  });
}

/* ------------------------------------------------------------------ gallery viewer */

function startGallery() {
  const viewer = document.getElementById("viewer");
  if (!viewer) return;
  const show = (index) => {
    const items = gallery.shown();
    gallery.index = (index + items.length) % items.length;
    const g = items[gallery.index];
    viewer.querySelector("[data-count]").textContent = `Photo ${gallery.index + 1} of ${items.length}`;
    viewer.querySelector("[data-caption]").textContent = g.alt;
    viewer.querySelector("[data-image]").innerHTML = html`<img src="${mediaUrl(g.image_path)}" alt="${g.alt}">`;
  };
  document.querySelector('[data-show="gallery"]').addEventListener("click", (e) => {
    const album = e.target.closest("[data-album]");
    const opener = e.target.closest("[data-open]");
    if (album) {
      gallery.album = album.dataset.album;
      render();
      document.querySelector(`[data-album="${gallery.album}"]`).focus();
    }
    if (opener) { show(Number(opener.dataset.open)); viewer.showModal(); }
  });
  viewer.addEventListener("click", (e) => {
    const move = e.target.closest("[data-move]");
    if (move) show(gallery.index + Number(move.dataset.move));
    if (e.target.closest("[data-close]")) viewer.close();
  });
  viewer.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(gallery.index + 1);
    if (e.key === "ArrowLeft") show(gallery.index - 1);
  });
}

/* ------------------------------------------------------------------ forms */

const PHONE_HELP = "Enter a full number, for example 0803 123 4567.";

/** Each name matches a data-form="" attribute in the HTML. */
const forms = {
  prayer: { title: () => "Prayer request", required: { request: "Please write your prayer request." } },
  contact: { title: () => "Message from the website", required: { full_name: "Please enter your name.", message: "Please write your message." } },
  testimony: {
    title: () => "Testimony",
    required: { category: "Choose one of the options.", body: "Please write your testimony.", consent: "Please tick this box so that we may publish your testimony." },
  },
  registration: {
    title: () => `Registration for ${page.event.title}`,
    required: { full_name: "Please enter your name." },
    check: (v) => (v.guests >= 1 && v.guests <= 50 ? {} : { guests: "Enter a number from 1 to 50." }),
  },
};

function readForm(form, rules) {
  const values = {};
  const errors = {};
  for (const el of form.elements) {
    if (!el.name || el.name === "website") continue;
    values[el.name] = el.type === "checkbox" ? el.checked : el.value.trim();
    if (el.type === "tel" && values[el.name]) {
      values[el.name] = normalisePhone(values[el.name]);
      if (!values[el.name]) errors[el.name] = PHONE_HELP;
    }
    if (el.type === "email" && values[el.name] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[el.name])) errors[el.name] = "Enter a valid email address.";
  }
  for (const [name, message] of Object.entries(rules.required)) if (!values[name]) errors[name] = message;
  if (rules.check) for (const [name, message] of Object.entries(rules.check(values))) errors[name] ??= message;
  return { values, errors };
}

function showErrors(form, errors) {
  form.querySelectorAll(".error").forEach((e) => e.remove());
  for (const el of form.elements) {
    if (!el.name) continue;
    el.removeAttribute("aria-invalid");
    el.setAttribute("aria-describedby", el.dataset.help ?? "");
    if (!errors[el.name]) continue;
    const note = document.createElement("p");
    note.className = "error";
    note.id = `${el.id}-error`;
    note.textContent = errors[el.name];
    el.closest(".field-group").append(note);
    el.setAttribute("aria-invalid", "true");
    el.setAttribute("aria-describedby", `${note.id} ${el.dataset.help ?? ""}`.trim());
  }
}

function say(form, kind, message) {
  form.parentElement.querySelector(".form-note")?.remove();
  const note = document.createElement("p");
  note.className = `form-note ${kind}`;
  note.setAttribute("role", kind === "bad" ? "alert" : "status");
  note.tabIndex = -1;
  note.textContent = message;
  form.before(note);
  note.focus();
}

function messageFrom(form, title) {
  const lines = [title, ""];
  for (const el of form.elements) {
    if (!el.name || el.name === "website") continue;
    if (el.type === "checkbox") {
      if (el.checked) lines.push(el.closest("label").textContent.trim());
      continue;
    }
    const answer = (el.selectedOptions ? el.selectedOptions[0].text : el.value).trim();
    const label = form.querySelector(`label[for="${el.id}"]`).firstChild.textContent.trim();
    if (answer) lines.push(`${label}: ${answer}`);
  }
  return lines.join("\n");
}

function startForms() {
  all("[data-form]", (form) => {
    const rules = forms[form.dataset.form];
    form.querySelector("[type=submit]").textContent = "Continue on WhatsApp";
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { errors } = readForm(form, rules);
      showErrors(form, errors);
      if (Object.keys(errors).length) return say(form, "bad", "Please check the highlighted fields.");
      const number = site.settings.contact.whatsapp;
      if (!number) return say(form, "bad", "The church’s WhatsApp number has not been added yet, so nothing was sent.");
      const url = whatsappLink(number, messageFrom(form, rules.title()));
      if (url.length > 6000) return say(form, "bad", "This is too long for WhatsApp. Please shorten it a little.");
      window.open(url, "_blank", "noopener");
      say(form, "good", "WhatsApp is opening with your message. Press Send there to finish. ");
      const again = document.createElement("a");
      again.className = "link";
      again.textContent = "Open WhatsApp again";
      link(again, url);
      form.parentElement.querySelector(".form-note").append(again);
    });
  });
}

render();
startMenu();
startGallery();
startForms();
