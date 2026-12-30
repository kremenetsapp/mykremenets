const siteRoot = "https://avtobus.kremenetsapp.workers.dev/";
let authReady;
function connectAccount() {
  if (!authReady) authReady = new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "/auth.js";
    tag.onload = () => {
      try {
        const client = window.supabase.createClient("https://mvlbhpvgnvqzhrpliydv.supabase.co", "PUBLIC_KEY", { auth: { flowType: "pkce", storageKey: "km-auth-v5", storage: {
          getItem: (k) => (k.endsWith("code-verifier") ? localStorage : sessionStorage).getItem(k),
          setItem: (k, v) => (k.endsWith("code-verifier") ? localStorage : sessionStorage).setItem(k, v),
          removeItem: (k) => (k.endsWith("code-verifier") ? localStorage : sessionStorage).removeItem(k)
        }, detectSessionInUrl: false } });
        resolve(client);
      } catch (e) {
        reject(e);
      }
    };
    tag.onerror = reject;
    document.head.appendChild(tag);
  }).catch((e) => {
    authReady = null;
    throw e;
  });
  return authReady;
}
function AccountPanel({ name, setName, saved, setSaved }) {
  const [mode, change] = tn.useState("login"), [user, who] = tn.useState(null), [busy, lock] = tn.useState(false), [msg, say] = tn.useState(""), [email, setEmail] = tn.useState("");
  const [providers, setProviders] = tn.useState([]);
  const isLocal = location.protocol === "file:";
  const labels = { login: "\u0423\u0432\u0456\u0439\u0442\u0438", signup: "\u0417\u0430\u0440\u0435\u0454\u0441\u0442\u0440\u0443\u0432\u0430\u0442\u0438\u0441\u044F", reset: "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438 \u043B\u0438\u0441\u0442", change: "\u041E\u043D\u043E\u0432\u0438\u0442\u0438 \u043F\u0430\u0440\u043E\u043B\u044C" };
  const switchTo = (m) => {
    say("");
    change(m);
  };
  tn.useEffect(() => {
    if (isLocal) return;
    let sub, alive = true;
    const controller = new AbortController();
    fetch("https://mvlbhpvgnvqzhrpliydv.supabase.co/auth/v1/settings", { headers: { apikey: "PUBLIC_KEY" }, cache: "no-store", signal: controller.signal }).then((r) => r.ok ? r.json() : null).then((v) => {
      if (alive) setProviders(["google", "facebook"].filter((p) => v?.external?.[p]));
    }).catch(() => {
    });
    connectAccount().then(async (db) => {
      if (!alive) return;
      sub = db.auth.onAuthStateChange((ev, s) => {
        if (alive) who(s?.user || null);
      }).data.subscription;
      const query = new URLSearchParams(location.search);
      if (query.has("code") || query.has("error")) {
        const code = query.get("code");
        history.replaceState(null, "", "/");
        if (!code) {
          say("\u041F\u043E\u0441\u0438\u043B\u0430\u043D\u043D\u044F \u043D\u0435\u0434\u0456\u0439\u0441\u043D\u0435. \u0417\u0430\u043F\u0440\u043E\u0441\u0456\u0442\u044C \u043D\u043E\u0432\u0438\u0439 \u043B\u0438\u0441\u0442.");
          return;
        }
        const { data, error } = await db.auth.exchangeCodeForSession(code);
        if (error) {
          say("\u0412\u0456\u0434\u043A\u0440\u0438\u0439\u0442\u0435 \u043B\u0438\u0441\u0442 \u0443 \u0442\u043E\u043C\u0443 \u0436 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0456, \u0434\u0435 \u0437\u0440\u043E\u0431\u0438\u043B\u0438 \u0437\u0430\u043F\u0438\u0442. \u042F\u043A\u0449\u043E \u043F\u043E\u0448\u0442\u0443 \u0432\u0436\u0435 \u043F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0436\u0435\u043D\u043E, \u0443\u0432\u0456\u0439\u0434\u0456\u0442\u044C \u0456\u0437 \u043F\u0430\u0440\u043E\u043B\u0435\u043C.");
          return;
        }
        who(data.user);
        if (data.redirectType === "recovery" || data.redirectType === "PASSWORD_RECOVERY" || query.get("recover") === "1") change("change");
        say("\u0412\u0445\u0456\u0434 \u0432\u0438\u043A\u043E\u043D\u0430\u043D\u043E. \u0422\u0443\u0442 \u043C\u043E\u0436\u043D\u0430 \u0437\u043C\u0456\u043D\u0438\u0442\u0438 \u043F\u0430\u0440\u043E\u043B\u044C.");
      } else {
        const { data } = await db.auth.getSession();
        if (alive) who(data.session?.user || null);
      }
    }).catch(() => say("\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0432\u0445\u0456\u0434. \u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u0456\u043D\u0442\u0435\u0440\u043D\u0435\u0442."));
    return () => {
      alive = false;
      controller.abort();
      sub?.unsubscribe();
    };
  }, []);
  async function run(op, form) {
    if (busy) return;
    if (!navigator.onLine) {
      say("\u041F\u043E\u0442\u0440\u0456\u0431\u0435\u043D \u0456\u043D\u0442\u0435\u0440\u043D\u0435\u0442. \u0420\u043E\u0437\u043A\u043B\u0430\u0434 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0438\u0439 \u043E\u0444\u043B\u0430\u0439\u043D.");
      return;
    }
    lock(true);
    say("");
    try {
      const db = await connectAccount(), a = db.auth, pass = form?.elements.password?.value;
      const redirect = location.origin + "/";
      const ok = async (p) => {
        const { data, error } = await p;
        if (error) throw error;
        return data;
      };
      if (providers.includes(op)) {
        await ok(a.signInWithOAuth({ provider: op, options: { redirectTo: redirect } }));
      } else if (op === "signup") {
        const data = await ok(a.signUp({ email: email.trim(), password: pass, options: { emailRedirectTo: redirect } }));
        change("login");
        say(data.session ? "\u0412\u0445\u0456\u0434 \u0432\u0438\u043A\u043E\u043D\u0430\u043D\u043E." : "\u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u043F\u043E\u0448\u0442\u0443. \u0412\u0456\u0434\u043A\u0440\u0438\u0439\u0442\u0435 \u043B\u0438\u0441\u0442 \u043F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0436\u0435\u043D\u043D\u044F \u0443 \u0446\u044C\u043E\u043C\u0443 \u0436 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0456. \u042F\u043A\u0449\u043E \u0432\u0436\u0435 \u043C\u0430\u0454\u0442\u0435 \u0430\u043A\u0430\u0443\u043D\u0442, \u0443\u0432\u0456\u0439\u0434\u0456\u0442\u044C.");
      } else if (op === "login") {
        const data = await ok(a.signInWithPassword({ email: email.trim(), password: pass }));
        who(data.user);
        say("\u0412\u0438 \u0443\u0432\u0456\u0439\u0448\u043B\u0438.");
      } else if (op === "reset") {
        await ok(a.resetPasswordForEmail(email.trim(), { redirectTo: redirect + "?recover=1" }));
        change("login");
        say("\u042F\u043A\u0449\u043E \u0430\u043A\u0430\u0443\u043D\u0442 \u0456\u0441\u043D\u0443\u0454, \u043F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u043F\u043E\u0448\u0442\u0443 \u0432 \u0446\u044C\u043E\u043C\u0443 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0456.");
      } else if (op === "change") {
        await ok(a.updateUser({ password: pass }));
        change("login");
        say("\u041F\u0430\u0440\u043E\u043B\u044C \u043E\u043D\u043E\u0432\u043B\u0435\u043D\u043E.");
      } else if (op === "logout") {
        await ok(a.signOut({ scope: "local" }));
        who(null);
        setEmail("");
        change("login");
        say("\u0412\u0438 \u0432\u0438\u0439\u0448\u043B\u0438. \u041B\u043E\u043A\u0430\u043B\u044C\u043D\u0435 \u043E\u0431\u0440\u0430\u043D\u0435 \u0437\u0431\u0435\u0440\u0456\u0433\u0430\u0454\u0442\u044C\u0441\u044F \u043D\u0430 \u043F\u0440\u0438\u0441\u0442\u0440\u043E\u0457.");
      } else {
        const me = (await ok(a.getUser())).user;
        if (!me || me.id !== user.id) throw Error();
        const table = db.from("kremenets_preferences");
        if (op === "save") {
          if (!confirm("\u0417\u0430\u043C\u0456\u043D\u0438\u0442\u0438 \u0445\u043C\u0430\u0440\u043D\u0443 \u043A\u043E\u043F\u0456\u044E \u0456\u043C\u0435\u043D\u0456 \u0439 \u043E\u0431\u0440\u0430\u043D\u043E\u0433\u043E \u0434\u0430\u043D\u0438\u043C\u0438 \u0437 \u0446\u044C\u043E\u0433\u043E \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0430?")) return;
          await ok(table.upsert({ user_id: me.id, display_name: name.trim(), favorites: saved, updated_at: (/* @__PURE__ */ new Date()).toISOString() }));
          say("\u0417\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043E \u0432 \u0430\u043A\u0430\u0443\u043D\u0442\u0456.");
        } else if (op === "restore") {
          const data = await ok(table.select("display_name,favorites").eq("user_id", me.id).maybeSingle());
          if (!data) {
            say("\u0412 \u0430\u043A\u0430\u0443\u043D\u0442\u0456 \u0449\u0435 \u043D\u0435\u043C\u0430\u0454 \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043E\u0457 \u043A\u043E\u043F\u0456\u0457.");
            return;
          }
          if (!confirm("\u0417\u0430\u043C\u0456\u043D\u0438\u0442\u0438 \u0456\u043C\u2019\u044F \u0439 \u043E\u0431\u0440\u0430\u043D\u0435 \u043D\u0430 \u0446\u044C\u043E\u043C\u0443 \u043F\u0440\u0438\u0441\u0442\u0440\u043E\u0457 \u043A\u043E\u043F\u0456\u0454\u044E \u0437 \u0430\u043A\u0430\u0443\u043D\u0442\u0430?")) return;
          setName(data.display_name);
          setSaved(data.favorites.filter((f) => typeof f === "string" && f.length < 150));
          say("\u0406\u043C\u2019\u044F \u0442\u0430 \u043E\u0431\u0440\u0430\u043D\u0435 \u0432\u0456\u0434\u043D\u043E\u0432\u043B\u0435\u043D\u043E.");
        } else if (op === "erase" && confirm("\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u0445\u043C\u0430\u0440\u043D\u0443 \u043A\u043E\u043F\u0456\u044E \u0456\u043C\u0435\u043D\u0456 \u0442\u0430 \u043E\u0431\u0440\u0430\u043D\u043E\u0433\u043E? \u0410\u043A\u0430\u0443\u043D\u0442 \u0437\u0430\u043B\u0438\u0448\u0438\u0442\u044C\u0441\u044F.")) {
          await ok(table.delete().eq("user_id", me.id));
          say("\u0425\u043C\u0430\u0440\u043D\u0443 \u043A\u043E\u043F\u0456\u044E \u0432\u0438\u0434\u0430\u043B\u0435\u043D\u043E.");
        }
      }
      form?.reset();
    } catch (e) {
      say({ invalid_credentials: "\u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u043F\u043E\u0448\u0442\u0443 \u0442\u0430 \u043F\u0430\u0440\u043E\u043B\u044C.", email_not_confirmed: "\u0421\u043F\u0435\u0440\u0448\u0443 \u043F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u044C\u0442\u0435 \u043F\u043E\u0448\u0442\u0443.", weak_password: "\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u0441\u043A\u043B\u0430\u0434\u043D\u0456\u0448\u0438\u0439 \u043F\u0430\u0440\u043E\u043B\u044C.", over_email_send_rate_limit: "\u041B\u0456\u043C\u0456\u0442 \u043B\u0438\u0441\u0442\u0456\u0432 \u0432\u0438\u0447\u0435\u0440\u043F\u0430\u043D\u043E. \u0421\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u0456\u0437\u043D\u0456\u0448\u0435.", email_address_not_authorized: "\u041B\u0438\u0441\u0442\u0438 \u043D\u0430 \u0437\u043E\u0432\u043D\u0456\u0448\u043D\u0456 \u0430\u0434\u0440\u0435\u0441\u0438 \u043F\u043E\u043A\u0438 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0456.", same_password: "\u0412\u043A\u0430\u0436\u0456\u0442\u044C \u043D\u043E\u0432\u0438\u0439 \u043F\u0430\u0440\u043E\u043B\u044C." }[e.code] || (e.status === 429 ? "\u0417\u0430\u0431\u0430\u0433\u0430\u0442\u043E \u0441\u043F\u0440\u043E\u0431. \u0421\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u0456\u0437\u043D\u0456\u0448\u0435." : "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0432\u0438\u043A\u043E\u043D\u0430\u0442\u0438 \u0434\u0456\u044E. \u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u0437\u2019\u0454\u0434\u043D\u0430\u043D\u043D\u044F \u0430\u0431\u043E \u0441\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u0456\u0437\u043D\u0456\u0448\u0435."));
    } finally {
      lock(false);
    }
  }
  if (isLocal) return /* @__PURE__ */ tn.createElement("div", { className: "box" }, "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u0438\u0439 \u043F\u0435\u0440\u0435\u0433\u043B\u044F\u0434. \u0414\u043B\u044F \u0432\u0445\u043E\u0434\u0443 \u0432\u0456\u0434\u043A\u0440\u0438\u0439\u0442\u0435 \u0441\u0430\u0439\u0442 \u0447\u0435\u0440\u0435\u0437 HTTPS.");
  const action = (label, op) => /* @__PURE__ */ tn.createElement("button", { type: "button", disabled: busy, onClick: () => run(op) }, label);
  return /* @__PURE__ */ tn.createElement("section", { className: "box account" }, /* @__PURE__ */ tn.createElement("h2", null, user ? "\u041C\u0456\u0439 \u0430\u043A\u0430\u0443\u043D\u0442" : "\u0412\u0445\u0456\u0434 \u0456 \u0440\u0435\u0454\u0441\u0442\u0440\u0430\u0446\u0456\u044F"), user && /* @__PURE__ */ tn.createElement("p", null, user.email), user && mode !== "change" ? /* @__PURE__ */ tn.createElement("div", { className: "accountBtns" }, /* @__PURE__ */ tn.createElement("small", null, "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044F \u0432\u0440\u0443\u0447\u043D\u0443 \xB7 ", saved.length, " \u0432 \u043E\u0431\u0440\u0430\u043D\u043E\u043C\u0443 \u043D\u0430 \u043F\u0440\u0438\u0441\u0442\u0440\u043E\u0457"), action("\u0417\u0431\u0435\u0440\u0435\u0433\u0442\u0438 \u0456\u043C\u2019\u044F \u0439 \u043E\u0431\u0440\u0430\u043D\u0435", "save"), action("\u0412\u0456\u0434\u043D\u043E\u0432\u0438\u0442\u0438 \u0437 \u0430\u043A\u0430\u0443\u043D\u0442\u0430", "restore"), /* @__PURE__ */ tn.createElement("button", { onClick: () => switchTo("change") }, "\u0417\u043C\u0456\u043D\u0438\u0442\u0438 \u043F\u0430\u0440\u043E\u043B\u044C"), action("\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u0445\u043C\u0430\u0440\u043D\u0443 \u043A\u043E\u043F\u0456\u044E", "erase"), action("\u0412\u0438\u0439\u0442\u0438", "logout")) : /* @__PURE__ */ tn.createElement("form", { key: mode, onSubmit: (e) => {
    e.preventDefault();
    run(mode, e.currentTarget);
  } }, mode !== "change" && /* @__PURE__ */ tn.createElement("label", null, "\u0415\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u043D\u0430 \u043F\u043E\u0448\u0442\u0430", /* @__PURE__ */ tn.createElement("input", { autoComplete: "email", type: "email", maxLength: "254", required: true, value: email, onChange: (e) => setEmail(e.target.value) })), mode !== "reset" && /* @__PURE__ */ tn.createElement("label", null, mode === "login" ? "\u041F\u0430\u0440\u043E\u043B\u044C" : "\u041F\u0430\u0440\u043E\u043B\u044C \xB7 \u0432\u0456\u0434 10 \u0441\u0438\u043C\u0432\u043E\u043B\u0456\u0432", /* @__PURE__ */ tn.createElement("input", { name: "password", type: "password", required: true, minLength: mode === "login" ? 1 : 10, maxLength: "128", autoComplete: mode === "login" ? "current-password" : "new-password" })), /* @__PURE__ */ tn.createElement("button", { className: "primary", disabled: busy }, busy ? "\u0417\u0430\u0447\u0435\u043A\u0430\u0439\u0442\u0435\u2026" : labels[mode]), mode === "login" ? /* @__PURE__ */ tn.createElement("div", { className: "actions" }, /* @__PURE__ */ tn.createElement("button", { type: "button", onClick: () => switchTo("signup") }, "\u0421\u0442\u0432\u043E\u0440\u0438\u0442\u0438 \u0430\u043A\u0430\u0443\u043D\u0442"), /* @__PURE__ */ tn.createElement("button", { type: "button", onClick: () => switchTo("reset") }, "\u0417\u0430\u0431\u0443\u043B\u0438 \u043F\u0430\u0440\u043E\u043B\u044C?")) : /* @__PURE__ */ tn.createElement("button", { type: "button", onClick: () => switchTo("login") }, "\u041D\u0430\u0437\u0430\u0434")), !user && mode === "login" && providers.map((p) => /* @__PURE__ */ tn.createElement("button", { type: "button", disabled: busy, key: p, onClick: () => run(p) }, "\u0423\u0432\u0456\u0439\u0442\u0438 \u0447\u0435\u0440\u0435\u0437 ", p === "google" ? "Google" : "Facebook")), msg && /* @__PURE__ */ tn.createElement("p", { role: "status" }, msg), /* @__PURE__ */ tn.createElement("small", null, "\u0422\u0440\u0430\u043D\u0441\u043F\u043E\u0440\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0438\u0439 \u0431\u0435\u0437 \u0432\u0445\u043E\u0434\u0443. \u0421\u0435\u0441\u0456\u044F \u0434\u0456\u0454 \u0443 \u0446\u0456\u0439 \u0432\u043A\u043B\u0430\u0434\u0446\u0456. ", /* @__PURE__ */ tn.createElement("a", { href: "/legal.html" }, "\u041F\u0440\u0438\u0432\u0430\u0442\u043D\u0456\u0441\u0442\u044C")));
}
async function sharePlace(e) {
  const url = new URL(location.protocol === "file:" ? siteRoot : location.origin + "/");
  url.searchParams.set("stop", e.selected);
  const link = url.href;
  if (navigator.share) try {
    await navigator.share({ title: e.selected + " \xB7 \u041C\u0456\u0439 \u041A\u0440\u0435\u043C\u0435\u043D\u0435\u0446\u044C", url: link });
    return;
  } catch (err) {
    if (err.name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(link);
    e.toast("\u041F\u043E\u0441\u0438\u043B\u0430\u043D\u043D\u044F \u0441\u043A\u043E\u043F\u0456\u0439\u043E\u0432\u0430\u043D\u043E");
  } catch {
    window.prompt("\u0421\u043A\u043E\u043F\u0456\u044E\u0439\u0442\u0435 \u043F\u043E\u0441\u0438\u043B\u0430\u043D\u043D\u044F \u043D\u0430 \u0437\u0443\u043F\u0438\u043D\u043A\u0443", link);
  }
}
