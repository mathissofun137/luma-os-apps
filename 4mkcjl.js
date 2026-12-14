navigator.userAgent.includes("Firefox") && Object.defineProperty(globalThis, "crossOriginIsolated", { value: true, writable: false });

function skipProxy(o) {
  try {
    const l = new URL(o).hostname;
    return (
      l === "cdn.jsdelivr.net" ||
      l.endsWith(".jsdelivr.net") ||
      l === "luminsdk.com" ||
      l.endsWith(".luminsdk.com") ||
      l === "cdnjs.cloudflare.com" ||
      l.endsWith(".cdnjs.cloudflare.com") ||
      l === "fonts.googleapis.com" ||
      l === "fonts.gstatic.com" ||
      l === "www.googletagmanager.com"
    );
  } catch {
    return false;
  }
}

// ===================== Sapphire Extensions =====================
(() => {
  var o = "sapphire_extensions",
    l = 1,
    w = "extensions",
    g = "extension_files",
    h = "extension_storage",
    m = null;

  function v() {
    return (
      m ||
      (m = new Promise((c, a) => {
        const e = indexedDB.open(o, l);
        e.onupgradeneeded = () => {
          const t = e.result;
          t.objectStoreNames.contains(w) || t.createObjectStore(w, { keyPath: "id" });
          t.objectStoreNames.contains(g) || t.createObjectStore(g);
          t.objectStoreNames.contains(h) || t.createObjectStore(h);
        };
        e.onsuccess = () => c(e.result);
        e.onerror = () => a(e.error);
      })),
      m
    );
  }

  async function R(c, a) {
    const e = await v();
    return new Promise((t, r) => {
      const f = e.transaction(c, "readonly").objectStore(c).get(a);
      f.onsuccess = () => t(f.result);
      f.onerror = () => r(f.error);
    });
  }

  async function j(c) {
    const a = await v();
    return new Promise((e, t) => {
      const i = a.transaction(c, "readonly").objectStore(c).getAllKeys();
      i.onsuccess = () => e(i.result);
      i.onerror = () => t(i.error);
    });
  }

  var b = {
    js: "application/javascript",
    mjs: "application/javascript",
    css: "text/css",
    html: "text/html",
    htm: "text/html",
    json: "application/json",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    svg: "image/svg+xml",
    webp: "image/webp",
    ico: "image/x-icon",
    woff: "font/woff",
    woff2: "font/woff2",
    ttf: "font/ttf"
  };

  function n(c) {
    const a = c.split(".").pop()?.toLowerCase() ?? "";
    return b[a] ?? "application/octet-stream";
  }

  var s = "/~/sx/";

  function d(c) {
    if (!c.startsWith(s)) return null;
    const a = c.slice(s.length),
      e = a.indexOf("/");
    if (e === -1) return null;
    const t = a.slice(0, e),
      r = decodeURIComponent(a.slice(e + 1));
    return !t || !r ? null : { extId: t, path: r };
  }

  var p = new Map();

  function u(c) {
    return { "Cross-Origin-Resource-Policy": "same-origin", ...c };
  }

  function y(c) {
    const a = c.match(/^\/~\/sx\/([^/]+)\/__bootstrap__$/);
    return a ? a[1] : null;
  }

  function $(c) {
    try {
      const a = new URL(c.request.url);
      return a.pathname.startsWith(s)
        ? true
        : a.origin !== self.location.origin
        ? false
        : !!(c.clientId && p.has(c.clientId));
    } catch {
      return false;
    }
  }

  async function k(c, a) {
    const e = await R(g, `${c}/${a}`);
    return e
      ? new Response(e, { status: 200, headers: u({ "Content-Type": n(a) }) })
      : null;
  }

  async function T(c) {
    const a = new URL(c.request.url),
      e = y(a.pathname);
    if (e) {
      const r = c.resultingClientId;
      return (
        r && p.set(r, e),
        new Response("<!DOCTYPE html><html><head></head><body></body></html>", {
          status: 200,
          headers: u({ "Content-Type": "text/html" })
        })
      );
    }
    if (a.pathname.startsWith(s)) {
      const r = d(a.pathname);
      if (!r)
        return new Response("sapphire: malformed extension resource URL", {
          status: 400,
          headers: u()
        });
      const i = await k(r.extId, r.path);
      if (i) return i;
      const f = await j(g),
        x = `${r.extId}/`,
        P = f
          .filter((E) => typeof E == "string" && E.startsWith(x))
          .map((E) => E.slice(x.length));
      return new Response(
        `sapphire: no such extension file: "${r.path}"\n\nFiles actually stored for this extension:\n${P.join("\n") || "(none)"}`,
        { status: 404, headers: u({ "Content-Type": "text/plain" }) }
      );
    }
    const t = c.clientId ? p.get(c.clientId) : void 0;
    if (t) {
      const r = await k(t, a.pathname.replace(/^\//, ""));
      if (r) return r;
    }
    return fetch(c.request);
  }

  self._m95eox1 = { shouldRoute: $, route: T };
})();

// ===================== Scramjet / Controller =====================
var _6uyh36n;
(() => {
  var o = {
    805(h, m, v) {
      v.d(m, { C: () => R });
      class R {
        methods;
        id;
        sendRaw;
        counter = 0;
        promiseCallbacks = new Map();
        constructor(b, n, s) {
          this.methods = b;
          this.id = n;
          this.sendRaw = s;
        }
        recieve(b) {
          if (b == null || typeof b != "object") return;
          let n = b[this.id];
          if (n == null || typeof n != "object") return;
          let s = n.$type;
          if (s === "response") {
            let d = n.$token,
              p = n.$data,
              u = n.$error,
              y = this.promiseCallbacks.get(d);
            if (!y) return;
            this.promiseCallbacks.delete(d);
            u !== void 0 ? y.reject(Error(u)) : y.resolve(p);
          } else if (s === "request") {
            let d = n.$method,
              p = n.$args;
            this.methods[d](p)
              .then((u) => {
                this.sendRaw(
                  { [this.id]: { $type: "response", $token: n.$token, $data: u?.[0] } },
                  u?.[1]
                );
              })
              .catch((u) => {
                console.error(u);
                this.sendRaw(
                  {
                    [this.id]: {
                      $type: "response",
                      $token: n.$token,
                      $error: u?.toString() || "Unknown error"
                    }
                  },
                  []
                );
              });
          }
        }
        call(b, n, s = []) {
          let d = this.counter++;
          return new Promise((p, u) => {
            this.promiseCallbacks.set(d, { resolve: p, reject: u });
            this.sendRaw(
              { [this.id]: { $type: "request", $method: b, $args: n, $token: d } },
              s
            );
          });
        }
      }
    }
  };
  var l = {};
  function w(h) {
    var m = l[h];
    if (m !== void 0) return m.exports;
    var v = (l[h] = { exports: {} });
    return o[h](v, v.exports, w), v.exports;
  }
  w.d = (h, m) => {
    for (var v in m)
      w.o(m, v) &&
        !w.o(h, v) &&
        Object.defineProperty(h, v, { enumerable: true, get: m[v] });
  };
  w.o = (h, m) => Object.prototype.hasOwnProperty.call(h, m);
  w.r = (h) => {
    typeof Symbol < "u" &&
      Symbol.toStringTag &&
      Object.defineProperty(h, Symbol.toStringTag, { value: "Module" });
    Object.defineProperty(h, "__esModule", { value: true });
  };

  var g = {};
  (() => {
    w.r(g);
    w.d(g, { route: () => b, shouldRoute: () => j });
    var h = w(805);
    let m = {};

    addEventListener("message", (n) => {
      if (n.data && typeof n.data == "object") {
        if (n.data.$sw$setCookieDone && typeof n.data.$sw$setCookieDone == "object") {
          let s = n.data.$sw$setCookieDone,
            d = m[s.id];
          d && (d(), delete m[s.id]);
        }
        if (
          n.data.$sw$initRemoteTransport &&
          typeof n.data.$sw$initRemoteTransport == "object"
        ) {
          let { port: s, prefix: d } = n.data.$sw$initRemoteTransport,
            p = R.find((u) => new URL(d).pathname.startsWith(u.prefix));
          if (!p)
            return void console.error("No relevant controller found for transport init");
          p.rpc.call("initRemoteTransport", s, [s]);
        }
      }
    });

    class v {
      prefix;
      id;
      rpc;
      constructor(s, d, p) {
        this.prefix = s;
        this.id = d;
        this.rpc = new h.C(
          {
            sendSetCookie: async ({ cookies: u, options: y }) => {
              let $ = await self.clients.matchAll(),
                k = [],
                T = [],
                c = y?.destination === "document" || y?.destination === "iframe";
              for (let a of $) {
                let e = Math.random().toString(36).substring(2, 10);
                k.push(e);
                a.postMessage({ $controller$setCookie: { cookies: u, options: y, id: e } });
                c || T.push(new Promise((t) => { m[e] = () => t(e); }));
              }
              if (T.length > 0) {
                let a,
                  e = false,
                  t = new Promise((r) => {
                    a = setTimeout(() => {
                      if (!e) {
                        let i = k.filter((f) => m[f] !== void 0);
                        console.error(
                          `timed out waiting for set cookie response (deadlock?): cookies=${u.length} clients=${$.length} pending=${i.length}/${k.length} clientUrls=${$.map((f) => f.url).join(",")}`
                        );
                      }
                      r();
                    }, 1000);
                  });
                try {
                  await Promise.race([
                    t,
                    Promise.any(T).then(() => { e = true; }).catch(() => {})
                  ]);
                } finally {
                  for (let r of (a !== void 0 && clearTimeout(a), k)) delete m[r];
                }
              }
            }
          },
          "tabchannel-" + d,
          (u, y) => {
            p.postMessage(u, y);
          }
        );
        p.onmessage = (u) => {
          this.rpc.recieve(u.data);
        };
        p.onmessageerror = console.error;
        this.rpc.call("ready", void 0);
      }
    }

    let R = []; // controller list (lost when SW is killed)

    function j(n) {
      let s = new URL(n.request.url);
      return R.find((d) => s.pathname.startsWith(d.prefix)) !== void 0;
    }

    async function b(n) {
      try {
        let s = new URL(n.request.url),
          d = R.find(($) => s.pathname.startsWith($.prefix)),
          p = await clients.get(n.clientId),
          u = [...n.request.headers],
          y = await d.rpc.call(
            "request",
            {
              rawUrl: n.request.url,
              rawReferrer: n.request.referrer,
              destination: n.request.destination,
              mode: n.request.mode,
              referrer: n.request.referrer,
              method: n.request.method,
              body: n.request.body,
              cache: n.request.cache,
              forceCrossOriginIsolated: false,
              initialHeaders: u,
              rawClientUrl: p ? p.url : void 0,
              clientId: n.clientId || n.resultingClientId
            },
            n.request.body instanceof ReadableStream || n.request.body instanceof ArrayBuffer
              ? [n.request.body]
              : void 0
          );
        return new Response(y.body, {
          status: y.status,
          statusText: y.statusText,
          headers: y.headers
        });
      } catch (s) {
        console.error("Service Worker error:", s);
        return new Response("Internal Service Worker Error: " + s.message, { status: 500 });
      }
    }

    // Register new controller from client
    addEventListener("message", (n) => {
      if (
        !n.data ||
        typeof n.data != "object" ||
        !n.data.$controller$init ||
        typeof n.data.$controller$init != "object"
      )
        return;
      let s = n.data.$controller$init,
        d = R.findIndex((p) => p.id === s.id);
      d !== -1 && R.splice(d, 1);
      R.push(new v(s.prefix, s.id, n.ports[0]));
      console.log("[sw] controller registered, total:", R.length);
    });

    // ===== HARDENED LIFECYCLE =====
    addEventListener("install", (e) => {
      self.skipWaiting();
      console.log("[sw] install → skipWaiting");
    });

    addEventListener("activate", (n) => {
      n.waitUntil(
        clients.claim().then(() => {
          console.log("[sw] activate → clients.claim done");
          // Immediately tell every client to re-attach
          return clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
            list.forEach((c) => c.postMessage({ $controller$swrevive: {} }));
            console.log("[sw] sent revive to", list.length, "clients");
          });
        })
      );
    });

    // ===== PERIODIC REVIVE (main fix for random breakage) =====
    // Browser kills idle SWs. When they come back, R is empty.
    // This keeps asking clients to re-register their controllers.
    setInterval(async () => {
      try {
        const list = await clients.matchAll({ type: "window", includeUncontrolled: true });
        if (list.length === 0) return;
        list.forEach((c) => c.postMessage({ $controller$swrevive: {} }));
        // optional: only log when empty
        if (R.length === 0) {
          console.log("[sw] periodic revive sent (controllers empty)");
        }
      } catch (err) {
        console.warn("[sw] periodic revive failed", err);
      }
    }, 20000); // every 20 seconds

  })();
  _6uyh36n = g;
})();

// ===================== Main fetch + shell =====================
addEventListener("install", () => self.skipWaiting());
addEventListener("activate", (o) => o.waitUntil(self.clients.claim()));

addEventListener("fetch", (o) => {
  if (_m95eox1.shouldRoute(o)) {
    o.respondWith(_m95eox1.route(o));
    return;
  }
  if (_6uyh36n.shouldRoute(o)) {
    o.respondWith(_6uyh36n.route(o));
    return;
  }
  skipProxy(o.request.url);
});

addEventListener("push", (o) => {
  let l = {};
  try {
    l = o.data ? o.data.json() : {};
  } catch {
    l = { title: "Raplon", body: o.data ? o.data.text() : "" };
  }
  const w = typeof l.url == "string" ? l.url : "/chat";
  o.waitUntil(
    self.registration.showNotification(l.title || "Raplon", {
      body: l.body || "",
      tag: l.tag || void 0,
      data: { url: w }
    })
  );
});

addEventListener("notificationclick", (o) => {
  o.notification.close();
  const l = new URL(
    (o.notification.data && o.notification.data.url) || "/chat",
    self.location.origin
  ).href;
  o.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((w) => {
      for (const g of w)
        if (new URL(g.url).origin === self.location.origin && "focus" in g)
          return g.navigate(l).catch(() => {}), g.focus();
      return self.clients.openWindow(l);
    })
  );
});

(function (o) {
  var l = "raplon-shell",
    w = 36e5,
    g = new URL(self.registration.scope),
    h = new URL("index.html", g).href,
    m = (o.cdn.match(/@([^/]+)\/$/) || [])[1] || "",
    v = o.cdn
      ? [o.cdn].concat(o.mirrors.map(function (e) { return e.replace("{ref}", m); }))
      : [],
    R = new URL("cdn-down", g).href,
    j = null;

  function b(e, t, r) {
    var i = new AbortController,
      f = setTimeout(function () { i.abort(); }, r);
    return (t.signal = i.signal), fetch(e, t).finally(function () { clearTimeout(f); });
  }

  function n(e) {
    var t = e.match(/"stamp":"([0-9a-f]+)"/);
    return t ? t[1] : "";
  }

  function s(e, t, r) {
    return e.put(
      h,
      new Response(t, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Checked": String(Date.now()),
          "X-Fetched": String(r)
        }
      })
    );
  }

  function d(e, t, r) {
    return fetch(t).then(function (i) {
      return i.ok
        ? i.text().then(function (f) {
            var x = n(f) ? s(e, f, r ? Date.now() : 0) : Promise.resolve();
            return x.then(function () {
              return new Response(f, {
                headers: { "Content-Type": "text/html; charset=utf-8" }
              });
            });
          })
        : i;
    });
  }

  function p(e) {
    return o.latest
      ? e
          .clone()
          .text()
          .then(function (t) {
            return b(o.latest, { cache: "no-store" }, 2500)
              .then(function (r) {
                return r.ok ? r.text() : Promise.reject();
              })
              .then(
                function (r) {
                  return r.trim() === n(t);
                },
                function () {
                  return y(0), null;
                }
              );
          })
          .catch(function () {
            return null;
          })
      : Promise.resolve(null);
  }

  function u() {
    return j
      ? Promise.resolve(j)
      : caches
          .open(l)
          .then(function (e) {
            return e.match(R);
          })
          .then(function (e) {
            return e ? e.json() : null;
          })
          .catch(function () {
            return null;
          })
          .then(function (e) {
            return (j =
              e && e.down && Date.now() - e.at < 6 * w
                ? e
                : { at: Date.now(), down: [] }),
              j;
          });
  }

  function y(e) {
    return u().then(function (t) {
      if (!(t.down.indexOf(e) >= 0))
        return (
          t.down.push(e),
          caches.open(l).then(function (r) {
            return r.put(R, new Response(JSON.stringify(t)));
          })
        );
    });
  }

  function $(e, t) {
    return t.clone().text().then(function (r) {
      return s(e, r, Number(t.headers.get("X-Fetched")) || 0);
    });
  }

  function k(e) {
    return caches.open(l).then(function (t) {
      return t.match(h).then(function (r) {
        if (!r) return d(t, e.request);
        var i = Date.now() - Number(r.headers.get("X-Checked")),
          f = Date.now() - Number(r.headers.get("X-Fetched"));
        return i < 24 * w
          ? (e.waitUntil(
              p(r).then(function (x) {
                if (x) return $(t, r);
                if (x === false ? f > w / 6 : i > w)
                  return d(t, new Request(h, { cache: "no-cache" }), x === false).catch(
                    function () {}
                  );
              })
            ),
            r)
          : p(r).then(function (x) {
              return x
                ? $(t, r).then(function () {
                    return r;
                  })
                : d(t, e.request).catch(function () {
                    return r;
                  });
            });
      });
    });
  }

  function T(e, t) {
    return u().then(function (r) {
      return (function i(f) {
        return f >= v.length
          ? fetch(e)
          : r.down.indexOf(f) >= 0
          ? i(f + 1)
          : b(v[f] + t, { integrity: o.files[t], mode: "cors", credentials: "omit" }, 8e3)
              .then(function (x) {
                if (!x.ok) throw new Error(String(x.status));
                return new Response(x.body, {
                  status: 200,
                  headers: { "Content-Type": x.headers.get("Content-Type") || "" }
                });
              })
              .catch(function () {
                return y(f), i(f + 1);
              });
      })(0);
    });
  }

  self.addEventListener("install", function (e) {
    if (
      (e.waitUntil(
        caches.open(l).then(function (r) {
          return fetch(h, { cache: "force-cache" })
            .then(function (i) {
              return i.ok ? i.text() : "";
            })
            .then(function (i) {
              if (n(i)) return s(r, i, 0);
            })
            .catch(function () {});
        })
      ),
      e.addRoutes && self.URLPattern)
    ) {
      var t = function (r) {
        return r.replace(/[:*?+(){}\\]/g, "\\$&");
      };
      e.waitUntil(
        e
          .addRoutes([
            {
              condition: {
                urlPattern: new URLPattern({ pathname: t(new URL(h).pathname) }),
                requestMode: "navigate"
              },
              source: "fetch-event"
            },
            {
              condition: {
                urlPattern: new URLPattern({
                  pathname: t(g.pathname + o.prefix) + "*"
                })
              },
              source: "fetch-event"
            }
          ])
          .catch(function () {})
      );
    }
  });

  function c(e) {
    var t = self[o.controller],
      r = 0;
    return new Promise(function (i) {
      (function f() {
        if (t && t.shouldRoute(e)) return i(t.route(e));
        if ((r += 50) > 5e3) return i(a());
        setTimeout(f, 50);
      })();
    });
  }

  function a() {
    return new Response(
      '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><title>raplon</title><p style="font:14px system-ui">This proxied page is not open in raplon. <a href="' +
        h +
        '" target="_top">Open raplon</a></p>',
      {
        status: 503,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      }
    );
  }

  self.addEventListener("fetch", function (e) {
    var t = e.request,
      r = new URL(t.url);
    if (!(r.origin !== g.origin || r.pathname.indexOf(g.pathname) !== 0)) {
      var i = r.pathname.slice(g.pathname.length);
      if (i.indexOf(o.prefix) === 0) e.respondWith(c(e));
      else {
        if (t.method !== "GET") return;
        i === "favicon.ico"
          ? e.respondWith(new Response(null, { status: 404 }))
          : t.mode === "navigate" && i === "index.html"
          ? e.respondWith(k(e))
          : o.files[i] && e.respondWith(T(t, i));
      }
    }
  });
})({
  cdn: "",
  mirrors: [],
  latest: "",
  files: {},
  prefix: "qmehun/",
  controller: "_6uyh36n"
});
