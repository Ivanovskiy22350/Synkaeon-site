const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const icons = {
  chevron: "M6 9l6 6 6-6",
  check: "M4 13l5 5L20 6",
  moon: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  github:
    "M9 22v-4c-4 1-4-2-6-2m12 6v-4q0-1-.8-2c3-.4 6-1.6 6-6q0-2-1.5-3.5Q19 5 18.5 3q-2 0-4 1.4a11 11 0 0 0-5 0Q7 3 5.5 3 5 5 5.4 6.5 4 8 4 10q0 5 6 6-1 1-1 2",
  out: "M5 19 19 5M6 5h13v13",
  menu: "M3 8h18M3 16h18",
  close: "M5 5l14 14M19 5 5 19",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  down: "M12 4v16m-7-7 7 7 7-7",
  call: "M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4Q6 22 3 4Z",
  message: "M3 5h18v13H8l-5 3ZM8 10h8m-8 4h5",
  world: "M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18",
  camera: "M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 0-8 0 4 4 0 1 0 8 0",
  layers: "M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5",
  sliders:
    "M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M11 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0M18 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0M11 18a2 2 0 1 0-4 0 2 2 0 1 0 4 0",
  refresh:
    "M21 10a9 9 0 0 0-16-3L3 10m0-6v6h6m-6 4a9 9 0 0 0 16 3l2-3m0 6v-6h-6",
};
const icon = (n) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[n] +
  '"/></svg>';
all("i").forEach((e) => (e.innerHTML = icon(e.dataset.icon)));
const digits = [
  "01110 11011 10001 10001 10001 11011 01110",
  "00100 01100 10100 00100 00100 00100 01110",
  "01110 10001 10001 01110 10001 10001 01110",
];
for (let n of [1, 0, 0, 2])
  $(".clock").innerHTML +=
    "<div>" +
    [...digits[n].replaceAll(" ", "")]
      .map((v) => '<b style="opacity:' + v + '"></b>')
      .join("") +
    "</div>";
all("article").forEach((a, i) => {
  let art = "";
  for (let j = 0; j < 32; j++) {
    let t = j / 31;
    art +=
      i === 0
        ? '<rect x="-47" y="-47" width="94" height="94" rx="14" transform="translate(80 ' +
          (122 - 84 * t) +
          ') scale(1 .49) rotate(45)" fill="' +
          (j === 31
            ? "var(--card)"
            : j === 15
              ? "var(--accent)"
              : "currentColor") +
          '" stroke="var(--card)" stroke-width="1.5"/>'
        : i === 1
          ? '<ellipse cx="80" cy="80" rx="' +
            (15 + t * 52) +
            '" ry="62" transform="rotate(' +
            j * 5 +
            ' 80 80)"/>'
          : '<ellipse cx="120" cy="80" rx="28" ry="19" transform="rotate(' +
            j * 11.25 +
            ' 80 80)"/>';
  }
  a.insertAdjacentHTML(
    "beforeend",
    '<svg class="art" viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true">' +
      art +
      "</svg>",
  );
});
const builds = [
  ["POCO F5 / Redmi Note 12 Turbo", "marble", "3,16", "6jRp3Pwm", 18],
  ["POCO F8 Ultra / Redmi K90 Pro Max", "myron", "5,45", "bXibaMc8", 19],
  ["Motorola Moto G57 Power", "mumba", "2,91", "GTS35dnb", 20],
];
const modal = $("dialog");
builds.forEach(([name, code, size, file, post]) => {
  const row = document.createElement("button");
  row.innerHTML =
    "<span>" +
    name +
    "<small>" +
    code +
    " · Android 17 · " +
    size +
    " ГБ</small></span>" +
    icon("download");
  row.onclick = () => {
    $("#details").innerHTML =
      '<div class="badge"><b></b> SYNKAEON 1.0</div><h2>' +
      name +
      "</h2><p>Android 17 · " +
      releaseDate() +
      " · " +
      fileSize(size) +
      "<br>" +
      t.apps +
      "</p><p>" +
      t.check.replace("{code}", "<strong>" + code + "</strong>") +
      '</p><div class="buttons"><a class="btn primary" href="' +
      (location.protocol === "file:"
        ? "https://pixeldrain.com/api/file/" + file + "?download"
        : "/download/" + code) +
      '">' +
      t.download +
      " " +
      icon("out") +
      '</a><a class="btn" href="https://t.me/synkaeon/' +
      post +
      '">' +
      t.release +
      "</a></div>";
    present(row);
  };
  $("#list").append(row);
});
function menu(open) {
  if (open === $("nav").classList.contains("open")) return;
  $("nav").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
  $("#menu").innerHTML = icon(open ? "close" : "menu");
}
document.onclick = (e) =>
  menu(!!e.target.closest("#menu") && !$("nav").classList.contains("open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
const scene = $(".scene"),
  tilt = $(".tilt"),
  screenEl = $(".screen"),
  pages = all(".face,.panel"),
  dots = all(".pager button");
let page = 0,
  start = null;
function draw(offset = 0) {
  if (start === null && scene.dataset.page !== String(page)) {
    scene.dataset.page = page;
    scene.dispatchEvent(new Event("screenchange"));
  }
  pages.forEach(
    (p, i) =>
      (p.style.transform =
        "translateX(calc(" + (i - page) * 100 + "% + " + offset + "px))"),
  );
  dots.forEach((d, i) => d.setAttribute("aria-pressed", i === page));
}
dots.forEach(
  (d, i) =>
    (d.onclick = () => {
      page = i;
      draw();
    }),
);
draw();
screenEl.onpointerdown = (e) => {
  start = e.clientX;
  screenEl.setPointerCapture(e.pointerId);
  screenEl.classList.add("drag");
};
screenEl.onpointermove = (e) => {
  if (start !== null) {
    let x = e.clientX - start;
    draw((page === 0 && x > 0) || (page === 2 && x < 0) ? x * 0.16 : x);
  }
};
screenEl.onpointerup = (e) => {
  if (start === null) return;
  let dx = e.clientX - start;
  page =
    Math.abs(dx) < 5
      ? (page + 1) % 3
      : Math.max(0, Math.min(2, page + (dx > 25 ? -1 : dx < -25 ? 1 : 0)));
  screenEl.onpointercancel();
};
screenEl.onpointercancel = () => {
  start = null;
  screenEl.classList.remove("drag");
  draw();
};
scene.onpointermove = (e) => {
  if (reduce.matches || e.pointerType !== "mouse" || start !== null) return;
  let r = scene.getBoundingClientRect();
  tilt.style.transform =
    "rotateY(" +
    ((e.clientX - r.left) / r.width - 0.5) * 16 +
    "deg) rotateX(" +
    (0.5 - (e.clientY - r.top) / r.height) * 12 +
    "deg)";
};
scene.onpointerleave = () => (tilt.style.transform = "");
let observer = new IntersectionObserver((entries) =>
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("seen");
      observer.unobserve(e.target);
    }
  }),
);
all("article,.block h2,#list button,.links a").forEach((el) =>
  observer.observe(el),
);
function highlight() {
  let index = 0;
  all("main section").forEach((el, i) => {
    if (el.getBoundingClientRect().top < innerHeight * 0.38) index = i;
  });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3)
    index =
      location.hash === "#devices" &&
      Math.abs(
        document.getElementById("devices").getBoundingClientRect().top - 104,
      ) < 120
        ? 2
        : 3;
  all("nav a").forEach((a, i) => a.classList.toggle("active", i === index));
}
addEventListener("scroll", highlight, { passive: true });
highlight();
all(".clock b").forEach((el, i) =>
  el.style.setProperty(
    "--delay",
    360 +
      (i % 5) * 24 +
      Math.floor((i % 35) / 5) * 32 +
      Math.floor(i / 35) * 88 +
      "ms",
  ),
);
all(".art").forEach((el) =>
  [...el.children].forEach((node, i) => node.style.setProperty("--n", i)),
);

// Material 3 Expressive spatial and effects springs, sampled at 120 Hz.
const root = document.documentElement;
function spring(k, z, duration) {
  const w = Math.sqrt(k),
    freq = w * Math.sqrt(1 - z * z);
  const count = Math.ceil(duration * 0.12);
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const t = (duration * i) / (1000 * count);
    const rest =
      z === 1
        ? 1 + w * t
        : Math.cos(freq * t) + ((z * w) / freq) * Math.sin(freq * t);
    return i === count ? 1 : +(1 - Math.exp(-w * z * t) * rest).toFixed(5);
  });
  const curve = "linear(" + points.join(",") + ")";
  return CSS.supports("animation-timing-function", curve)
    ? curve
    : "cubic-bezier(.2,0,0,1)";
}
const motion = {
  fast: spring(800, 0.6, 420),
  spatial: spring(380, 0.8, 480),
  slow: spring(200, 0.8, 660),
  effects: spring(1600, 1, 230),
};
for (const [key, value] of Object.entries(motion))
  root.style.setProperty("--" + key, value);

// Let the same surface grow into the dialog and return to its trigger.
let origin,
  closing = false;
function bounds() {
  const a = origin.getBoundingClientRect(),
    b = modal.getBoundingClientRect();
  const x = a.x + a.width / 2 - b.x - b.width / 2,
    y = a.y + a.height / 2 - b.y - b.height / 2;
  return (
    "translate(" +
    x +
    "px," +
    y +
    "px) scale(" +
    Math.min(a.width / b.width, 1.08) +
    "," +
    Math.min(a.height / b.height, 0.85) +
    ")"
  );
}
function present(el) {
  origin = el;
  modal.setAttribute("aria-label", el.querySelector("h2,span").textContent);
  modal.showModal();
  if (reduce.matches) return;
  modal.animate([{ transform: bounds() }, { transform: "none" }], {
    duration: 660,
    easing: motion.slow,
  });
  $("#details").animate(
    [
      { opacity: 0, translate: "0 18px" },
      { opacity: 1, translate: "0 0" },
    ],
    { delay: 85, duration: 320, easing: motion.effects, fill: "backwards" },
  );
}
async function dismiss() {
  if (closing || !modal.open) return;
  closing = true;
  if (!reduce.matches) {
    modal.classList.add("closing");
    await modal.animate(
      [
        { transform: getComputedStyle(modal).transform, opacity: 1 },
        { transform: bounds(), opacity: 0 },
      ],
      { duration: 280, easing: "cubic-bezier(.4,0,.2,1)" },
    ).finished;
  }
  modal.close();
  modal.classList.remove("closing");
  closing = false;
}
$("#close").onclick = dismiss;
modal.oncancel = (e) => {
  e.preventDefault();
  dismiss();
};
modal.onclick = (e) => {
  if (e.target === modal) dismiss();
};

all("article").forEach((el, i) => {
  const btn = document.createElement("button");
  btn.className = "expand";
  btn.setAttribute(
    "aria-label",
    "Подробнее — " + el.querySelector("h2").textContent,
  );
  btn.setAttribute("aria-haspopup", "dialog");
  btn.innerHTML = icon("out");
  el.append(btn);
  btn.onclick = () => {
    $("#details").innerHTML =
      '<div class="badge"><b></b> SYNKAEON / 0' +
      (i + 1) +
      "</div><h2>" +
      el.querySelector("h2").textContent +
      "</h2><p>" +
      t.more[i] +
      '</p><button class="btn primary">' +
      t.show +
      " " +
      icon("out") +
      "</button>";
    $("#details button").onclick = async () => {
      await dismiss();
      page = i;
      draw();
      scene.scrollIntoView({ block: "center" });
    };
    present(el);
  };
});
document.addEventListener("pointerdown", (e) => {
  const target = e.target.closest(
    ".btn,.git,.actions button,#list button,.links a,.expand,#close",
  );
  if (!target || reduce.matches || e.button !== 0) return;
  const r = target.getBoundingClientRect(),
    ink = document.createElement("span");
  ink.className = "ink";
  const diameter = 2 * Math.hypot(r.width, r.height);
  ink.style.cssText =
    "width:" +
    diameter +
    "px;height:" +
    diameter +
    "px;left:" +
    (e.clientX - r.left) +
    "px;top:" +
    (e.clientY - r.top) +
    "px";
  target.append(ink);
  ink
    .animate(
      [
        { transform: "scale(0)", opacity: 0.23 },
        { transform: "scale(1)", opacity: 0 },
      ],
      { duration: 610, easing: "cubic-bezier(.2,0,0,1)" },
    )
    .finished.then(() => ink.remove());
});
// A dot field that responds to the pointer and the phone carousel.
const field = document.createElement("canvas"),
  grid = $(".grid");
grid.append(field);
const ctx = field.getContext("2d");
let frame = 0,
  epoch = -5000,
  px = -500,
  py = -500,
  w,
  h;
function requestPaint() {
  if (!frame) frame = requestAnimationFrame(paint);
}
function paint(now) {
  frame = 0;
  ctx.clearRect(0, 0, w, h);
  const age = (now - epoch) / 1450;
  ctx.fillStyle = systemTheme.matches
    ? "#c4bcff"
    : "#42398a";
  for (let y = 8; y < h; y += 15)
    for (let x = 8; x < w; x += 15) {
      const d = Math.hypot(x - w / 2, y - h / 2);
      const wave = reduce.matches
        ? 0
        : Math.exp(-(((d - age * w * 0.82) / 42) ** 2));
      const focus = reduce.matches
        ? 0
        : Math.exp(-((x - px) ** 2 + (y - py) ** 2) / 6400);
      ctx.globalAlpha = Math.min(1, 0.32 + wave * 0.6 + focus * 0.68);
      ctx.beginPath();
      ctx.arc(x, y, 1 + wave * 2.7 + focus * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  if (age < 1 && !reduce.matches) requestPaint();
}
new ResizeObserver(() => {
  w = grid.clientWidth;
  h = grid.clientHeight;
  field.width = w * 2;
  field.height = h * 2;
  ctx.scale(2, 2);
  requestPaint();
}).observe(grid);
scene.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || reduce.matches) return;
  const r = grid.getBoundingClientRect();
  px = e.clientX - r.left;
  py = e.clientY - r.top;
  requestPaint();
});
scene.addEventListener("pointerleave", () => {
  px = py = -500;
  requestPaint();
});
function wave() {
  epoch = performance.now();
  requestPaint();
}
scene.addEventListener("screenchange", wave);
const systemTheme=matchMedia("(prefers-color-scheme: dark)");systemTheme.addEventListener("change",requestPaint);
wave();
const fileSize = (size) =>
  Number(size.replace(",", ".")).toLocaleString(lang, {
    minimumFractionDigits: 2,
  }) +
  " " +
  t.unit;
const releaseDate = () =>
  new Date(2026, 11, 28).toLocaleDateString(lang, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
function renderLanguage() {
  document.documentElement.lang = lang;
  document.title = "Synkaeon — " + t.title;
  $("meta[name=description]").content = t.meta;
  options.forEach((option) =>
    option.setAttribute("aria-checked", option.lang === lang),
  );
  $(".locale span").textContent = lang.toUpperCase();
  all("nav a").forEach((a, i) => (a.textContent = t.nav[i]));
  $(".copy p").innerHTML = t.intro;
  $(".copy .primary").innerHTML = icon("download") + t.download;
  $(".copy .btn:last-child").innerHTML = t.nav[1] + icon("down");
  $(".date").textContent =
    new Date(2026, 11, 28).toLocaleDateString(lang, {
      weekday: "short",
      day: "numeric",
      month: "short",
    }) + "  ☀ 18°";
  all(".panel:not(.update) small,.panel div").forEach(
    (el, i) => (el.textContent = t.phone[i]),
  );
  $("article:last-child h2").textContent = t.updates;
  all("article p").forEach((el, i) => (el.textContent = t.cards[i]));
  all(".expand").forEach((el) =>
    el.setAttribute(
      "aria-label",
      t.details + " — " + el.parentNode.querySelector("h2").textContent,
    ),
  );
  $("#devices h2").textContent = t.nav[2];
  $("#devices .badge").innerHTML =
    "<b></b>" + t.downloads.toLocaleUpperCase(lang);
  $("#community h2").textContent = t.nav[3];
  all("#list button:not([data-release]) small").forEach(
    (el, i) =>
      (el.textContent =
        builds[i][1] + " · Android 17 · " + fileSize(builds[i][2])),
  );
  all(".links a").forEach((a, i) => (a.innerHTML = t.links[i] + icon("out")));
  $("footer a:last-child").textContent = t.top + " ↑";
  for (const [selector, label] of Object.entries({
    "#lang": t.language + " · " + names[lang],
    "#languages": t.language,
    "#close": t.close,
    "#menu": t.menu,
    ".scene": t.scene,
    ".pager button:first-child": t.home,
    ".pager button:last-child": t.updates,
    "#features": t.nav[1],
  }))
    $(selector).setAttribute("aria-label", label);

  renderAdded();
}
const names = { en: "English", fr: "Français", de: "Deutsch", ru: "Русский" };
const trigger = $("#lang"),
  popup = $("#languages"),
  locale = $(".locale");
const options = Object.entries(names).map(([code, name]) => {
  const item = document.createElement("button");
  item.lang = code;
  item.tabIndex = -1;
  item.setAttribute("role", "menuitemradio");
  item.innerHTML =
    '<small aria-hidden="true">' +
    code.toUpperCase() +
    "</small>" +
    name +
    icon("check");
  item.onclick = () => {
    lang = code;
    localStorage.language = code;
    t = translations[code];
    renderLanguage();
    closeLanguages(true);
  };
  popup.append(item);
  return item;
});
function closeLanguages(focus = false) {
  popup.hidden = true;
  trigger.setAttribute("aria-expanded", "false");
  if (focus) trigger.focus({ preventScroll: true });
}
function openLanguages(index = options.findIndex((o) => o.lang === lang)) {
  menu(false);
  popup.hidden = false;
  trigger.setAttribute("aria-expanded", "true");
  options[index].focus({ preventScroll: true });
}
trigger.onclick = () => (popup.hidden ? openLanguages() : closeLanguages());
locale.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !popup.hidden) {
    closeLanguages(true);
    return;
  }
  const i = options.indexOf(document.activeElement);
  const next = {
    ArrowDown: (i + 1) % 4,
    ArrowUp: i <= 0 ? 3 : i - 1,
    Home: 0,
    End: 3,
  };
  if (Object.hasOwn(next, e.key)) {
    e.preventDefault();
    openLanguages(next[e.key]);
  }
});
document.addEventListener("pointerdown", (e) => {
  if (!locale.contains(e.target)) closeLanguages();
});
locale.addEventListener("focusout", (e) => {
  if (e.relatedTarget && !locale.contains(e.relatedTarget)) closeLanguages();
});

function updateMotion() {
  syncMotion();

  tilt.style.transform = "";
  wave();
}
systemMotion.addEventListener("change", updateMotion);
let added = [];
renderLanguage();
function renderAdded() {
  all("#list [data-release]").forEach((el) => el.remove());
  for (const r of [...added].reverse()) {
    const row = document.createElement("button");
    row.dataset.release = r.id;
    row.innerHTML = "<span><b></b><small></small></span>" + icon("download");
    row.querySelector("b").textContent = r.name + " · " + r.version;
    const date = new Date(r.date + "T12:00Z").toLocaleDateString(lang, {
      dateStyle: "medium",
      timeZone: "UTC",
    });
    const details =
      "Android " + r.android + " · " + date + " · " + fileSize(String(r.size));
    row.querySelector("small").textContent = r.code + " · " + details;
    row.onclick = () => {
      const body = $("#details");
      body.innerHTML =
        '<div class="badge"><b></b><span class="releaseName"></span></div><h2></h2><p></p><p></p><div class="buttons"><a class="btn primary"></a></div>';
      body.querySelector(".releaseName").textContent = "SYNKAEON " + r.version;
      body.querySelector("h2").textContent = r.name;
      body.querySelector("p").textContent =
        details + (r.apps ? " · " + t.apps : "");
      body.querySelector("p+p").textContent = t.check.replace("{code}", r.code);
      const link = body.querySelector("a");
      link.href = "/download/" + r.id;
      link.innerHTML = t.download + " " + icon("out");
      if (r.notes) {
        const notes = document.createElement("a");
        notes.href = r.notes;
        notes.className = "btn";
        notes.textContent = t.release;
        link.after(notes);
      }
      present(row);
    };
    $("#list").prepend(row);
    observer.observe(row);
  }
}
if (location.protocol !== "file:") {
  fetch("/releases.json", { cache: "no-store" })
    .then((r) => r.json())
    .then((items) => {
      if (Array.isArray(items)) {
        added = items;
        renderAdded();
      }
    })
    .catch(() => {});
}
