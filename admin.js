const $ = (q) => document.querySelector(q);
const devices = {
  marble: "POCO F5 / Redmi Note 12 Turbo",
  myron: "POCO F8 Ultra / Redmi K90 Pro Max",
  mumba: "Moto G57 Power",
};
let data, ready;
function notice(s) {
  $("#notice").textContent = s;
}
function signedIn(ok) {
  $("#login").hidden = ok;
  $("#dash").hidden = $("#logout").hidden = !ok;
}
async function api(action, body = {}) {
  const res = await fetch("/api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 401) {
    signedIn(false);
    throw Error(action === "login" ? "Неверный ключ" : "");
  }
  const out = await res.json();
  if (!res.ok) throw Error(out.error || "Ошибка сервера");
  return out;
}
function draw() {
  const n = Number($("#period").value);
  const days = Array.from({ length: n }, (_, i) =>
    new Date(Date.parse(data.today) - (n - i - 1) * 86400000)
      .toISOString()
      .slice(0, 10),
  );
  const rows = days.map(
    (day) => data.rows.find((r) => r.day === day) || { day },
  );
  const total = (k) => rows.reduce((s, r) => s + (r[k] || 0), 0);
  const extra = data.clicks.filter((r) => days.includes(r.day));
  const sum = (field, id) =>
    extra.reduce((n, r) => n + (!id || r.id === id ? r[field] : 0), 0);
  renderReleases(sum);
  const clicks =
    sum("hits") + Object.keys(devices).reduce((s, k) => s + total(k), 0);
  $("#counts").innerHTML = ["Просмотры", "Нажатия", "Через Диск"]
    .map(
      (l, i) =>
        '<div class="card">' +
        l +
        "<strong>" +
        [total("views"), clicks, total("disk") + sum("disk")][i].toLocaleString(
          "ru",
        ) +
        "</strong></div>",
    )
    .join("");
  const max = Math.max(1, ...rows.map((r) => r.views || 0));
  const date = (s) => s.slice(5).split("-").reverse().join(".");
  $("#chart").innerHTML = rows
    .map(
      (r) =>
        '<div tabindex="0" aria-label="' +
        date(r.day) +
        " · " +
        (r.views || 0) +
        '" style="height:' +
        ((r.views || 0) * 100) / max +
        '%"></div>',
    )
    .join("");
  $("#axis").innerHTML =
    "<span>" +
    date(days[0]) +
    "</span><span>" +
    (n > 1 ? date(data.today) : "") +
    "</span>";
  $("#rows").innerHTML = Object.entries(devices)
    .map(
      ([k, name]) =>
        '<div class="device"><div>' +
        name +
        "<br><small>" +
        k +
        "</small></div><span>" +
        (ready === undefined
          ? "Проверка…"
          : ready === null
            ? "Нет связи"
            : ready.includes(k)
              ? "Проверена"
              : "Не готова") +
        "</span><b>" +
        total(k) +
        "</b></div>",
    )
    .join("");
  $("#maintenance").setAttribute("aria-checked", !!data.maintenance);
  $("#status").textContent = data.maintenance
    ? "Сайт закрыт для посетителей. Панель доступна."
    : "Сайт доступен. При включении посетители увидят страницу техработ.";
  $("#disk").setAttribute("aria-pressed", !!data.own);
  $("#direct").setAttribute("aria-pressed", !data.own);
  $("#hint").textContent = data.own
    ? "Основной источник — Яндекс Диск. При сбое используется Pixeldrain."
    : "Для исходных сборок используется Pixeldrain. Для новых — указанная прямая ссылка.";
}
async function refresh() {
  data = await api("stats");
  signedIn(true);
  ready = undefined;
  draw();
  ready = (await api("disk")).ready;
  draw();
}
async function run(fn) {
  notice("");
  const buttons = [...document.querySelectorAll("button")];
  buttons.forEach((b) => (b.disabled = true));
  try {
    await fn();
  } catch (err) {
    notice(err.message);
  } finally {
    buttons.forEach((b) => (b.disabled = false));
  }
}
$("#login").onsubmit = (e) => {
  e.preventDefault();
  run(async () => {
    await api("login", { key: $("#key").value.trim() });
    $("#key").value = "";
    await refresh();
  });
};
$("#logout").onclick = () =>
  run(async () => {
    await api("logout");
    signedIn(false);
    data = null;
  });
$("#reload").onclick = () => run(refresh);
$("#period").onchange = draw;
function change(setting, enabled) {
  if (Boolean(data[setting]) === enabled) return;
  if (
    setting === "maintenance" &&
    enabled &&
    !confirm("Закрыть сайт и скачивание прошивок на время технических работ?")
  )
    return;
  run(async () => {
    await api("change", { setting, enabled });
    data[setting] = enabled;
    draw();
    notice("Настройки сохранены");
  });
}
$("#maintenance").onclick = () => change("maintenance", !data.maintenance);
$("#disk").onclick = () => change("own", true);
$("#direct").onclick = () => change("own", false);
run(refresh);
const editor = $("#editor");
function editRelease(r = {}) {
  editor.reset();
  for (const field of editor.elements) {
    if (!field.name) continue;
    if (field.type === "checkbox") field.checked = !!r[field.name];
    else
      field.value = r[field.name] ?? (field.name === "date" ? data.today : "");
  }
  editor.hidden = false;
  editor.elements.namedItem("name").focus();
}
function renderReleases(sum) {
  const list = $("#releases");
  list.replaceChildren();
  $("#empty").hidden = !!data.releases.length;
  for (const r of data.releases) {
    const row = document.createElement("div"),
      label = document.createElement("div"),
      btn = document.createElement("button");
    row.className = "row entry";
    label.textContent = r.name + " · " + r.version;
    const sub = document.createElement("p");
    sub.textContent =
      (r.published ? "На сайте" : "Черновик") +
      " · " +
      r.date +
      " · Нажатия за период — " +
      sum("hits", r.id);
    label.append(sub);
    btn.textContent = "Изменить";
    btn.onclick = () => editRelease(r);
    row.append(label, btn);
    list.append(row);
  }
}
$("#newRelease").onclick = () => editRelease();
$("#cancel").onclick = () => {
  editor.hidden = true;
};
editor.onsubmit = (e) => {
  e.preventDefault();
  const values = Object.fromEntries(new FormData(editor));
  values.apps = editor.elements.namedItem("apps").checked;
  values.published = editor.elements.namedItem("published").checked;
  if (!values.direct && !values.disk) {
    notice("Добавьте ссылку на архив.");
    return;
  }
  run(async () => {
    await api("save", values);
    editor.hidden = true;
    await refresh();
    notice(
      values.published ? "Релиз опубликован" : "Релиз сохранён как черновик",
    );
  });
};
