const folder = "https://disk.yandex.ru/d/4D0EzENZ_50gvg";
const headers = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
};
const json = (data, status = 200, extra = {}) =>
  Response.json(data, { status, headers: { ...headers, ...extra } });
const hex = (bytes) =>
  Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
const digest = async (value) =>
  hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
const cookie = (key = "", ttl = 0) => ({
  "Set-Cookie":
    "__Host-admin=" +
    key +
    "; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=" +
    ttl,
});
async function disk() {
  const response = await fetch(
    "https://cloud-api.yandex.net/v1/disk/public/resources?public_key=" +
      encodeURIComponent(folder),
    { signal: AbortSignal.timeout(6000) },
  );
  if (!response.ok) throw Error("Disk unavailable");
  const items = (await response.json())._embedded.items;
  const links = {};
  for (const [code, build] of Object.entries(builds)) {
    const f = items.find(
      (f) =>
        f.name === build.name &&
        f.size === build.size &&
        f.sha256 === build.hash_sha256,
    );
    if (!f?.file) continue;
    const url = new URL(f.file);
    if (
      url.protocol === "https:" &&
      /\.yandex\.(ru|net|com)$/.test(url.hostname)
    )
      links[code] = url.href;
  }
  return links;
}
function asset(path, status = 200) {
  const item = files[path];
  if (!item) return new Response("Not found", { status: 404, headers });
  const [mime, body] = item;
  return new Response(
    Uint8Array.fromBase64
      ? Uint8Array.fromBase64(body)
      : Uint8Array.from(atob(body), (c) => c.charCodeAt(0)),
    {
      status,
      headers: {
        ...headers,
        "Content-Type": mime,
        "Cache-Control": mime.startsWith("text/html")
          ? "no-store"
          : "public,max-age=0,must-revalidate",
        ...(status === 503 ? { "Retry-After": "600" } : {}),
      },
    },
  );
}
async function route(req, env, ctx) {
  const url = new URL(req.url),
    path = url.pathname,
    db = env.DB,
    post = req.method === "POST";
  if (
    post &&
    (req.headers.get("Origin") !== url.origin ||
      req.headers.get("Content-Type") !== "application/json")
  )
    return json({}, 403);
  if (!["GET", "HEAD", "POST"].includes(req.method)) return json({}, 405);
  if (path === "/admin" || path === "/admin/") return asset("/admin.html");
  if (path.startsWith("/api/")) {
    if (!post || Number(req.headers.get("Content-Length")) > 8192)
      return json({}, 400);
    const data = await req.json();
    if (path === "/api/login") {
      if (
        typeof data.key !== "string" ||
        data.key.length !== 48 ||
        !(await db
          .prepare("SELECT id FROM settings WHERE id=1 AND auth=?")
          .bind(await digest(data.key))
          .first())
      )
        return json({}, 401);
      const token = hex(crypto.getRandomValues(new Uint8Array(32)));
      await db.batch([
        db.prepare("DELETE FROM sessions WHERE expires<=unixepoch()"),
        db
          .prepare("INSERT INTO sessions VALUES (?,unixepoch()+28800)")
          .bind(await digest(token)),
      ]);
      return json({ ok: true }, 200, cookie(token, 28800));
    }
    const token = req.headers
      .get("Cookie")
      ?.match(/(?:^|; *)__Host-admin=([a-f0-9]{64})(?:;|$)/)?.[1];
    const key = token && (await digest(token));
    if (
      !key ||
      !(await db
        .prepare("SELECT 1 FROM sessions WHERE key=? AND expires>unixepoch()")
        .bind(key)
        .first())
    )
      return json({}, 401);
    if (path === "/api/logout") {
      await db.prepare("DELETE FROM sessions WHERE key=?").bind(key).run();
      return json({}, 200, cookie());
    }

    if (path === "/api/save") {
      let doc;
      try {
        doc = releaseDoc(data);
      } catch {
        return json(
          {
            error:
              "Проверьте поля и ссылки HTTPS. Укажите хотя бы один источник загрузки.",
          },
          400,
        );
      }
      if (data.id) {
        const exists = await db
          .prepare("SELECT id FROM releases WHERE id=?")
          .bind(data.id)
          .first();
        if (!exists) return json({ error: "Сборка не найдена" }, 404);
        await db
          .prepare("UPDATE releases SET doc=? WHERE id=?")
          .bind(JSON.stringify(doc), data.id)
          .run();
      } else {
        await db
          .prepare("INSERT INTO releases VALUES(?,?,unixepoch())")
          .bind(crypto.randomUUID(), JSON.stringify(doc))
          .run();
      }
      return json({ ok: true });
    }
    if (path === "/api/change") {
      if (
        !["maintenance", "own"].includes(data.setting) ||
        typeof data.enabled !== "boolean"
      )
        return json({}, 400);
      if (data.setting === "own" && data.enabled) {
        const found = await disk().catch(() => ({}));
        if (Object.keys(found).length !== 3)
          return json(
            {
              error:
                "Диск ещё не подтвердил все три архива. Проверьте синхронизацию.",
            },
            409,
          );
      }
      await db
        .prepare("UPDATE settings SET " + data.setting + "=? WHERE id=1")
        .bind(+data.enabled)
        .run();
      return json({ ok: true });
    }
    if (path === "/api/disk") {
      const links = await disk().catch(() => null);
      return json({ ready: links ? Object.keys(links) : null, folder });
    }
    if (path === "/api/stats") {
      const settings = await db
        .prepare("SELECT maintenance,own FROM settings WHERE id=1")
        .first();
      const rows = await db
        .prepare(
          "SELECT * FROM stats WHERE day>=date('now','-29 days') ORDER BY day",
        )
        .all();
      return json({
        ...settings,
        rows: rows.results,
        releases: await releases(db),
        clicks: (
          await db
            .prepare("SELECT * FROM clicks WHERE day>=date('now','-29 days')")
            .all()
        ).results,
        today: new Date().toISOString().slice(0, 10),
      });
    }
    return json({}, 404);
  }
  if (post) return json({}, 405);
  const home = path === "/" || path === "/index.html";
  const code = path.match(/^\/download\/(marble|myron|mumba)$/)?.[1];
  const custom = path.match(/^\/download\/([0-9a-f-]{36})$/)?.[1];
  if (!home && !code && !custom && path !== "/releases.json")
    return asset(path);
  const settings = await db
    .prepare("SELECT maintenance,own FROM settings WHERE id=1")
    .first();
  if (settings.maintenance) return asset("/maintenance.html", 503);
  if (custom) return customDownload(req, db, ctx, custom, settings.own);
  if (path === "/releases.json")
    return json(
      (await releases(db))
        .filter((r) => r.published)
        .map(({ disk, direct, published, ...r }) => r),
    );
  let target;
  if (code && settings.own) target = (await disk().catch(() => ({})))[code];
  const col = code || "views";
  if (
    req.method === "GET" &&
    !req.headers.get("Sec-Purpose")?.includes("prefetch")
  ) {
    ctx.waitUntil(
      db
        .prepare(
          "INSERT INTO stats(day," +
            col +
            ",disk) VALUES(date('now'),1,?) ON CONFLICT(day) DO UPDATE SET " +
            col +
            "=" +
            col +
            "+1,disk=disk+excluded.disk",
        )
        .bind(target ? 1 : 0)
        .run(),
    );
  }
  if (code)
    return new Response(null, {
      status: 302,
      headers: {
        ...headers,
        Location:
          target ||
          "https://pixeldrain.com/api/file/" + builds[code].id + "?download",
      },
    });
  return asset("/index.html");
}
export default {
  async fetch(req, env, ctx) {
    try {
      return await route(req, env, ctx);
    } catch {
      return json({ error: "Сервис временно недоступен" }, 503);
    }
  },
};
async function releases(db) {
  const { results } = await db
    .prepare("SELECT id,doc FROM releases ORDER BY created DESC")
    .all();
  return results
    .map((r) => ({ ...JSON.parse(r.doc), id: r.id }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
function releaseDoc(input) {
  const doc = {};
  for (const k of [
    "name",
    "code",
    "version",
    "android",
    "date",
    "direct",
    "disk",
    "notes",
  ]) {
    if (
      typeof input[k] !== "string" ||
      input[k].length > (["direct", "disk", "notes"].includes(k) ? 1800 : 96)
    )
      throw Error();
    doc[k] = input[k].trim();
  }
  if (
    !doc.name ||
    !/^[-a-zA-Z0-9_]{1,48}$/.test(doc.code) ||
    !doc.version ||
    !doc.android ||
    !/^\d{4}-\d{2}-\d{2}$/.test(doc.date) ||
    new Date(doc.date).toISOString().slice(0, 10) !== doc.date
  )
    throw Error();
  doc.size = Number(input.size);
  if (!(doc.size > 0 && doc.size <= 1000) || (!doc.disk && !doc.direct))
    throw Error();
  for (const field of ["direct", "disk", "notes"]) {
    if (!doc[field]) continue;
    const url = new URL(doc[field]);
    if (url.protocol !== "https:" || url.password || url.username)
      throw Error();
    if (
      field === "disk" &&
      ![
        "disk.yandex.ru",
        "disk.yandex.com",
        "yadi.sk",
        "disk.360.yandex.ru",
      ].includes(url.hostname)
    )
      throw Error();
    doc[field] = url.href;
  }
  doc.apps = !!input.apps;
  doc.published = !!input.published;
  return doc;
}
async function customDownload(request, db, ctx, id, own) {
  const row = await db
    .prepare("SELECT doc FROM releases WHERE id=?")
    .bind(id)
    .first();
  const doc = row && JSON.parse(row.doc);
  if (!doc?.published) return json({}, 404);
  const useDisk = !!doc.disk && (own || !doc.direct);
  if (
    request.method === "GET" &&
    !request.headers.get("Sec-Purpose")?.includes("prefetch")
  ) {
    ctx.waitUntil(
      db
        .prepare(
          "INSERT INTO clicks(day,id,hits,disk) VALUES(date('now'),?,1,?) ON CONFLICT(day,id) DO UPDATE SET hits=hits+1,disk=disk+excluded.disk",
        )
        .bind(id, +useDisk)
        .run(),
    );
  }
  return new Response(null, {
    status: 302,
    headers: { ...headers, Location: useDisk ? doc.disk : doc.direct },
  });
}
