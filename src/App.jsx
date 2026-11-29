import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Search, Bell, Plus, LayoutDashboard, PackageSearch,
  PackageCheck, ClipboardList, Menu, X, MapPin,
  ArrowRight, ArrowUpRight, Sparkles, LogOut,
  UserRound, CheckCircle2, RefreshCw, Trash2, Eye,
  Handshake, SlidersHorizontal, AlertCircle, Wallet,
  KeyRound, Headphones, BookOpen, Lock
} from "lucide-react";

import {
  authAPI,
  reportAPI,
  claimAPI,
  getToken,
  clearToken
} from "./api";

import Login from "./Login";
import "./login.css";

const cats = [
  "Electronics",
  "Accessories",
  "Documents",
  "Books & notes",
  "Personal items",
  "Clothing",
  "Other"
];

const nav = [
  ["Overview", LayoutDashboard],
  ["Lost items", PackageSearch],
  ["Found items", PackageCheck],
  ["My reports", ClipboardList],
  ["Claims", Handshake]
];

const pretty = s =>
  String(s ?? "")
    .replaceAll("-", " ")
    .replace(/\b\w/g, c => c.toUpperCase());

const fmt = d =>
  d
    ? new Date(String(d).slice(0, 10) + "T00:00:00")
        .toLocaleDateString(undefined, {
          day: "numeric",
          month: "short",
          year: "numeric"
        })
    : "Date not specified";

const iconFor = c =>
  c === "Electronics" ? Headphones :
  c === "Documents" ? KeyRound :
  c === "Books & notes" ? BookOpen :
  c === "Accessories" ? Wallet :
  PackageSearch;

export default function App() {

  const [page, P] = useState("Overview");
  const [items, I] = useState([]);
  const [mine, M] = useState([]);
  const [claims, C] = useState([]);
  const [user, U] = useState(null);

  const [query, Q] = useState("");
  const [cat, Cat] = useState("All categories");

  const [loading, L] = useState(false);
  const [busy, B] = useState(false);

  const [error, E] = useState("");
  const [toast, T] = useState("");

  const [modal, D] = useState("");
  const [selected, S] = useState(null);
  const [matches, Matches] = useState([]);

  const [mobile, Mobile] = useState(false);
  const [server, Server] = useState("checking");
  const [booting, Boot] = useState(true);

  const note = m => {
    T(m);
    setTimeout(() => T(""), 3200);
  };

  const load = useCallback(async () => {
    L(true);

    try {
      let d = await reportAPI.getAll();

      I(Array.isArray(d) ? d : []);
      Server("connected");
      E("");

    } catch (e) {
      Server("offline");
      E(e.message);

    } finally {
      L(false);
    }
  }, []);

  const privateLoad = useCallback(async () => {

    if (!getToken()) {
      M([]);
      C([]);
      return;
    }

    try {
      let [a, b] = await Promise.all([
        reportAPI.getMine(),
        claimAPI.getAll()
      ]);

      M(Array.isArray(a) ? a : []);
      C(Array.isArray(b) ? b : []);

    } catch (e) {
      E(e.message);
    }

  }, []);

  // AUTOMATIC LOGIN CHECK
  useEffect(() => {

    load();

    if (getToken()) {

      authAPI.me()
        .then(U)
        .catch(() => {
          clearToken();
          U(null);
        })
        .finally(() => Boot(false));

    } else {

      Boot(false);

    }

  }, [load]);

  useEffect(() => {

    if (user) {
      privateLoad();
    } else {
      M([]);
      C([]);
    }

  }, [user, privateLoad]);

  const shown = useMemo(() => {

    return items.filter(x => {

      let t = String(x.type || "").toLowerCase();

      if (page === "Lost items" && t !== "lost")
        return false;

      if (page === "Found items" && t !== "found")
        return false;

      if (cat !== "All categories" && x.category !== cat)
        return false;

      let q = query.toLowerCase();

      return !q || [
        x.name,
        x.location,
        x.category,
        x.description,
        x.features,
        x.reporterName
      ].some(v =>
        String(v || "").toLowerCase().includes(q)
      );

    });

  }, [items, page, cat, query]);

  // LOGIN AND SIGNUP
  async function auth(data, mode) {

    B(true);
    E("");

    try {

      let r = mode === "login"
        ? await authAPI.login(data)
        : await authAPI.signup(data);

      U(r.user);
      D("");

      note("Welcome to CampusFind!");

    } catch (e) {

      E(e.message);

    } finally {

      B(false);

    }
  }

  async function report(data) {

    B(true);
    E("");

    try {

      await reportAPI.create(data);

      D("");
      note("Report submitted successfully.");

      await load();
      await privateLoad();

      P(data.type === "lost" ? "Lost items" : "Found items");

    } catch (e) {

      E(e.message);

    } finally {

      B(false);

    }
  }

  async function claim(data) {

    B(true);
    E("");

    try {

      await claimAPI.create(data);

      D("");
      note("Claim submitted successfully.");

      await privateLoad();

    } catch (e) {

      E(e.message);

    } finally {

      B(false);

    }
  }

  async function decideClaim(id, status) {

    const action = status === "approved" ? "accept" : "reject";
    if (!confirm(`Are you sure you want to ${action} this claim?`)) return;

    B(true);
    E("");

    try {

      await claimAPI.updateStatus(id, status);
      note(`Claim ${status === "approved" ? "accepted" : "rejected"} successfully.`);

      await Promise.all([load(), privateLoad()]);

    } catch (e) {

      E(e.message);

    } finally {

      B(false);

    }
  }

  async function logout() {

    try {
      await authAPI.logout();
    } catch {}

    U(null);
    D("");
    P("Overview");

    note("Signed out.");

  }

  async function withdraw(id) {

    if (!confirm("Withdraw this report?")) return;

    try {

      await reportAPI.delete(id);

      note("Report withdrawn.");

      await load();
      await privateLoad();

    } catch (e) {

      E(e.message);

    }
  }

  async function findMatches(item) {

    S(item);
    D("matches");
    B(true);

    try {

      let d = await reportAPI.getMatches(item.id);

      Matches(Array.isArray(d) ? d : []);

    } catch (e) {

      E(e.message);
      Matches([]);

    } finally {

      B(false);

    }
  }

  let lost = items.filter(
    x => String(x.type).toLowerCase() === "lost"
  ).length;

  let found = items.filter(
    x => String(x.type).toLowerCase() === "found"
  ).length;

  let returned = items.filter(
    x => String(x.status).toLowerCase() === "returned"
  ).length;

  // LOGIN PAGE GATE
  if (booting) {
    return <div className="lg-boot">Loading CampusFind…</div>;
  }

  if (!user) {
    return (
      <>
        <Login
          submit={auth}
          busy={busy}
          error={error}
          clearError={() => E("")}
        />
        {toast && <div className="toast">{toast}</div>}
      </>
    );
  }

  return (

    <div className="shell">

      <aside className={`sidebar ${mobile ? "open" : ""}`}>

        <div className="brand">
          <b className="mark"><Search /></b>
          campus<span>find</span>

          <button
            className="close mobile"
            onClick={() => Mobile(false)}
          >
            <X />
          </button>
        </div>

        <small className="muted label">CAMPUS SPACE</small>

        <nav>

          {nav.map(([n, Icon]) => (

            <button
              className={page === n ? "active" : ""}
              key={n}
              onClick={() => {
                P(n);
                Mobile(false);
                E("");
              }}
            >

              <Icon size={18} />

              {n}

              {n === "My reports" && user && (
                <i>{mine.length}</i>
              )}

            </button>

          ))}

        </nav>

        <div className="sidebottom">

          <div className="help">
            <b>Need a hand?</b>
            <p>
              Helping campus belongings find their way home.
            </p>
          </div>

          {user ? (

            <>
              <button onClick={logout}>
                <LogOut size={17} />
                Sign out
              </button>

              <div className="profile">
                <b>{user.name?.[0] || "S"}</b>

                <span>
                  <strong>{user.name}</strong>
                  <small>{user.rollNo || "Student account"}</small>
                </span>
              </div>
            </>

          ) : (

            <button onClick={() => D("auth")}>
              <UserRound size={17} />
              Sign in
            </button>

          )}

        </div>

      </aside>

      {mobile && (
        <button
          className="scrim"
          onClick={() => Mobile(false)}
        />
      )}

      <main>

        <header>

          <button
            className="mobile menu"
            onClick={() => Mobile(true)}
          >
            <Menu />
          </button>

          <div className="crumb">
            Workspace <span>/</span> <b>{page}</b>
          </div>

          <div className="right">

            <small className="server">
              <i className={server} />

              {server === "connected"
                ? "Backend connected"
                : server === "offline"
                ? "Backend unavailable"
                : "Connecting…"}
            </small>

            <button
              className="refresh"
              onClick={() => {
                load();
                if (user) privateLoad();
              }}
            >
              <RefreshCw size={17} />
            </button>

            <b className="userdot">
              {user?.name?.[0] || "G"}
            </b>

          </div>

        </header>

        <div className="content">

          <section className="welcome">

            <div>

              <small className="eyebrow">
                <Sparkles size={13} />
                YOUR CAMPUS, CONNECTED
              </small>

              <h1>
                {page === "Overview"
                  ? user
                    ? `Welcome back, ${user.name.split(" ")[0]}`
                    : "Welcome to CampusFind"
                  : page}
              </h1>

              <p>
                {page === "Overview"
                  ? "One campus community. A better chance of finding what matters."
                  : `Browse and manage ${page.toLowerCase()} from your campus community.`}
              </p>

            </div>

            <button
              className="primary"
              onClick={() => user ? D("report") : D("auth")}
            >
              <Plus size={17} />
              Report an item
            </button>

          </section>

          {page === "Overview" && (

            <>

              <section className="hero">

                <div>

                  <small>✦ THE CAMPUS LOST & FOUND HUB</small>

                  <h2>
                    Lost something?
                    <br />
                    <em>Let’s find it.</em>
                  </h2>

                  <p>
                    Report a missing item or help a fellow
                    student reunite with something they found.
                  </p>

                  <button onClick={() => P("Lost items")}>
                    Explore lost items
                    <ArrowRight size={15} />
                  </button>

                </div>

                <div className="hero-art">
                  <div>🎧</div>
                  <div>🎒</div>
                  <span>✓</span>
                </div>

              </section>

              <section className="stats">

                <Stat
                  label="Lost reports"
                  value={lost}
                  icon={<PackageSearch />}
                />

                <Stat
                  label="Found reports"
                  value={found}
                  icon={<PackageCheck />}
                />

                <Stat
                  label="Returned"
                  value={returned}
                  icon={<CheckCircle2 />}
                />

              </section>

            </>

          )}

          {error && (

            <div className="error">

              <AlertCircle size={16} />
              {error}

              <button onClick={() => E("")}>×</button>

            </div>

          )}

          {page === "My reports" ? (

            <section className="section">

              <h2>Your reports ({mine.length})</h2>

              {!user ? (

                <Prompt onClick={() => D("auth")} />

              ) : mine.length ? (

                mine.map(r => (

                  <div className="row" key={r.id}>

                    <b>{r.name}</b>

                    <span>
                      {pretty(r.type)} · {r.location} · {fmt(r.date)}
                    </span>

                    <small>
                      {r.id} · {pretty(r.status)}
                    </small>

                    <button
                      className="tiny danger"
                      onClick={() => withdraw(r.id)}
                    >
                      <Trash2 size={15} />
                      Withdraw
                    </button>

                    <button
                      className="tiny"
                      onClick={() => findMatches(r)}
                    >
                      <Eye size={15} />
                      Matches
                    </button>

                  </div>

                ))

              ) : (

                <p className="empty">
                  No reports submitted yet.
                </p>

              )}

            </section>

          ) : page === "Claims" ? (

            <section className="section">

              <h2>Claims ({claims.length})</h2>

              {!user ? (

                <Prompt onClick={() => D("auth")} />

              ) : claims.length ? (

                claims.map((c, i) => (

                  <div className="row" key={c.id || i}>

                    <b>
                      Claim · {items.find(x => x.id === (c.reportId || c.itemReportId))?.name || c.reportId || c.itemReportId || c.id || "Report"}
                    </b>

                    <span>
                      {c.claimantName || "Claimant"} · {c.claimantEmail || ""}
                    </span>

                    <small>
                      Identifying detail: {c.secretDetail || "Not provided"}
                    </small>

                    {c.message && <small>Message: {c.message}</small>}

                    <em>{pretty(c.status || "submitted")}</em>

                    {c.status === "pending" && (
                      <div className="actions">
                        <button
                          type="button"
                          className="tiny"
                          disabled={busy}
                          onClick={() => decideClaim(c.id, "approved")}
                        >
                          <CheckCircle2 size={14} />
                          Accept
                        </button>

                        <button
                          type="button"
                          className="tiny danger"
                          disabled={busy}
                          onClick={() => decideClaim(c.id, "declined")}
                        >
                          <X size={14} />
                          Reject
                        </button>
                      </div>
                    )}

                  </div>

                ))

              ) : (

                <p className="empty">
                  No claims available for your account.
                </p>

              )}

            </section>

          ) : (

            <section className="section">

              <div className="sectionhead">

                <div>

                  <small className="eyebrow">CAMPUS LISTINGS</small>

                  <h2>
                    {page === "Overview"
                      ? "Recently reported"
                      : page}
                  </h2>

                </div>

                <button
                  className="link"
                  onClick={() => {
                    P("Lost items");
                    Q("");
                    Cat("All categories");
                  }}
                >
                  View lost items
                  <ArrowRight size={14} />
                </button>

              </div>

              <div className="toolbar">

                <div className="search">

                  <Search size={16} />

                  <input
                    value={query}
                    onChange={e => Q(e.target.value)}
                    placeholder="Search items, locations, details…"
                  />

                </div>

                <select
                  value={cat}
                  onChange={e => Cat(e.target.value)}
                >

                  <option>All categories</option>

                  {cats.map(c => (
                    <option key={c}>{c}</option>
                  ))}

                </select>

                <button
                  className="tiny"
                  onClick={() => {
                    Q("");
                    Cat("All categories");
                  }}
                >
                  Reset
                </button>

              </div>

              {loading ? (

                <p className="empty">Loading reports…</p>

              ) : (

                <div className="grid">

                  {shown
                    .slice(0, page === "Overview" ? 6 : 100)
                    .map(item => (

                      <Item
                        key={item.id}
                        item={item}
                        claim={() => {
                          if (user) {
                            S(item);
                            D("claim");
                          } else {
                            D("auth");
                          }
                        }}
                        matches={() => findMatches(item)}
                      />

                    ))}

                  {!shown.length && (
                    <p className="empty">
                      No reports match your search.
                    </p>
                  )}

                </div>

              )}

            </section>

          )}

          <footer>
            © 2026 CampusFind
            <span>Made for campus communities ♥</span>
          </footer>

        </div>

      </main>

      {modal === "auth" && (
        <Auth
          close={() => D("")}
          submit={auth}
          busy={busy}
        />
      )}

      {modal === "report" && (
        <Report
          user={user}
          close={() => D("")}
          submit={report}
          busy={busy}
        />
      )}

      {modal === "claim" && selected && (
        <Claim
          item={selected}
          user={user}
          close={() => D("")}
          submit={claim}
          busy={busy}
        />
      )}

      {modal === "matches" && selected && (

        <Modal
          title="Possible matches"
          close={() => D("")}
        >

          <p className="muted">
            Matches for {selected.name}
          </p>

          {busy ? (
            "Searching…"
          ) : matches.length ? (

            matches.map((m, i) => {

              let r = m.report || m;

              return (

                <div className="match" key={r.id || i}>

                  <b>{r.name}</b>

                  <span>
                    {pretty(r.type)} · {r.location}
                  </span>

                  <small>
                    Score: {m.score ?? "—"} · {m.strength || ""}
                  </small>

                  {(m.reasons || []).map(x => (
                    <small key={x}>• {x}</small>
                  ))}

                </div>

              );

            })

          ) : (

            <p className="empty">
              No matching reports found.
            </p>

          )}

        </Modal>

      )}

      {toast && (
        <div className="toast">
          <CheckCircle2 size={17} />
          {toast}
        </div>
      )}

    </div>

  );

}

function Stat({ label, value, icon }) {

  return (

    <div className="stat">

      <div>{icon}</div>

      <small>{label}</small>

      <b>{value}</b>

    </div>

  );

}

function Item({ item, claim, matches }) {

  let found = String(item.type).toLowerCase() === "found";
  let Icon = iconFor(item.category);

  return (

    <article className="card">

      <div className={`visual ${found ? "found" : ""}`}>

        <span className="type">
          {found ? "✦ FOUND" : "● LOST"}
        </span>

        <span className="status">
          {pretty(item.status)}
        </span>

        {item.image ? (
          <img src={item.image} alt={item.name} />
        ) : (
          <Icon size={38} />
        )}

      </div>

      <div className="cardbody">

        <small>
          {item.category} · {fmt(item.date)} {item.time || ""}
        </small>

        <h3>{item.name}</h3>

        <p>{item.description}</p>

        <span className="location">
          <MapPin size={13} />
          {item.location}
        </span>

        <div className="cardfoot">

          <small>{item.reporterName || "Campus report"}</small>

          <div>

            <button className="tiny" onClick={matches}>
              <Eye size={14} />
            </button>

            <button className="claimbtn" onClick={claim}>
              {found ? "Claim item" : "I found this"}
              <ArrowUpRight size={13} />
            </button>

          </div>

        </div>

      </div>

    </article>

  );

}

function Prompt({ onClick }) {

  return (

    <div className="prompt">

      <Lock />

      <b>Sign in to view this section</b>

      <p>
        Your reports and claims are linked to your student account.
      </p>

      <button className="primary" onClick={onClick}>
        Sign in
      </button>

    </div>

  );

}

function Field({ label, children }) {

  return (
    <label className="field">
      {label}
      {children}
    </label>
  );

}

function Modal({ title, close, children }) {

  return (

    <div
      className="backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) close();
      }}
    >

      <div className="modal">

        <div className="modalhead">

          <div>

            <small className="eyebrow">CAMPUSFIND</small>

            <h2>{title}</h2>

          </div>

          <button onClick={close}>
            <X />
          </button>

        </div>

        {children}

      </div>

    </div>

  );

}

function Auth({ close, submit, busy }) {

  const [mode, Mode] = useState("login");

  const [f, F] = useState({
    name: "",
    rollNo: "",
    department: "",
    email: "",
    password: ""
  });

  let set = (k, v) =>
    F(s => ({ ...s, [k]: v }));

  return (

    <Modal
      title={mode === "login"
        ? "Welcome to CampusFind"
        : "Create student account"}
      close={close}
    >

      <form
        onSubmit={e => {
          e.preventDefault();
          submit(f, mode);
        }}
      >

        {mode === "signup" && (

          <>

            <Field label="Full name">
              <input
                required
                value={f.name}
                onChange={e => set("name", e.target.value)}
              />
            </Field>

            <Field label="Roll number">
              <input
                required
                value={f.rollNo}
                onChange={e => set("rollNo", e.target.value)}
              />
            </Field>

            <Field label="Department">
              <input
                required
                value={f.department}
                onChange={e => set("department", e.target.value)}
              />
            </Field>

          </>

        )}

        <Field label="Email">

          <input
            required
            type="email"
            value={f.email}
            onChange={e => set("email", e.target.value)}
          />

        </Field>

        <Field label="Password">

          <input
            required
            type="password"
            minLength={mode === "signup" ? 8 : 1}
            value={f.password}
            onChange={e => set("password", e.target.value)}
          />

        </Field>

        <button
          className="primary full"
          disabled={busy}
        >
          {busy
            ? "Please wait…"
            : mode === "login"
            ? "Sign in"
            : "Sign up"}
        </button>

        <p className="switch">

          {mode === "login"
            ? "New to CampusFind?"
            : "Already registered?"}

          {" "}

          <button
            type="button"
            onClick={() =>
              Mode(mode === "login" ? "signup" : "login")
            }
          >
            {mode === "login"
              ? "Create account"
              : "Sign in"}
          </button>

        </p>

      </form>

    </Modal>

  );

}

function Report({ user, close, submit, busy }) {

  const [f, F] = useState({

    type: "lost",
    name: "",
    category: "Electronics",
    description: "",
    date: new Date().toISOString().slice(0, 10),
    time: "",
    location: "",
    features: "",
    image: "",
    status: "open",
    contact: user?.email || "",
    handover: ""

  });

  let set = (k, v) =>
    F(s => ({ ...s, [k]: v }));

  return (

    <Modal title="Report an item" close={close}>

      <form
        onSubmit={e => {
          e.preventDefault();

          submit({
            ...f,
            handover: f.type === "found"
              ? (f.handover || "with-student")
              : ""
          });

        }}
      >

        <div className="toggle">

          <button
            type="button"
            className={f.type === "lost" ? "chosen" : ""}
            onClick={() => set("type", "lost")}
          >
            I lost it
          </button>

          <button
            type="button"
            className={f.type === "found" ? "chosen" : ""}
            onClick={() => set("type", "found")}
          >
            I found it
          </button>

        </div>

        <Field label="Item name">
          <input
            required
            maxLength="150"
            value={f.name}
            onChange={e => set("name", e.target.value)}
          />
        </Field>

        <Field label="Category">
          <select
            value={f.category}
            onChange={e => set("category", e.target.value)}
          >
            {cats.map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>

        <Field label="Description">
          <textarea
            required
            maxLength="1000"
            value={f.description}
            onChange={e => set("description", e.target.value)}
          />
        </Field>

        <div className="two">

          <Field label="Date">
            <input
              required
              type="date"
              value={f.date}
              onChange={e => set("date", e.target.value)}
            />
          </Field>

          <Field label="Time">
            <input
              type="time"
              value={f.time}
              onChange={e => set("time", e.target.value)}
            />
          </Field>

        </div>

        <Field label="Campus location">
          <input
            required
            maxLength="180"
            value={f.location}
            onChange={e => set("location", e.target.value)}
          />
        </Field>

        <Field label="Identifying features">
          <textarea
            required
            maxLength="1000"
            value={f.features}
            onChange={e => set("features", e.target.value)}
            placeholder="Colour, brand, sticker, scratches…"
          />
        </Field>

        <Field label="Contact email">
          <input
            required
            type="email"
            maxLength="190"
            value={f.contact}
            onChange={e => set("contact", e.target.value)}
          />
        </Field>

        <Field label="Image URL (optional)">
          <input
            value={f.image}
            onChange={e => set("image", e.target.value)}
            placeholder="https://…"
          />
        </Field>

        {f.type === "found" && (

          <Field label="Handover details (optional)">
            <input
              value={f.handover}
              onChange={e => set("handover", e.target.value)}
            />
          </Field>

        )}

        <div className="actions">

          <button
            type="button"
            className="secondary"
            onClick={close}
          >
            Cancel
          </button>

          <button
            className="primary"
            disabled={busy}
          >
            {busy ? "Submitting…" : "Submit report"}
          </button>

        </div>

      </form>

    </Modal>

  );

}

function Claim({ item, user, close, submit, busy }) {

  const [f, F] = useState({

    reportId: item.id,
    claimantName: user?.name || "",
    claimantEmail: user?.email || "",
    secretDetail: "",
    message: ""

  });

  let set = (k, v) =>
    F(s => ({ ...s, [k]: v }));

  return (

    <Modal title="Submit a claim" close={close}>

      <p className="muted">
        Tell us how you can identify “{item.name}”.
      </p>

      <form
        onSubmit={e => {
          e.preventDefault();
          submit(f);
        }}
      >

        <Field label="Your name">
          <input
            required
            value={f.claimantName}
            onChange={e => set("claimantName", e.target.value)}
          />
        </Field>

        <Field label="Your email">
          <input
            required
            type="email"
            value={f.claimantEmail}
            onChange={e => set("claimantEmail", e.target.value)}
          />
        </Field>

        <Field label="Private identifying detail">
          <textarea
            required
            maxLength="1000"
            value={f.secretDetail}
            onChange={e => set("secretDetail", e.target.value)}
            placeholder="A unique mark or detail only the owner knows…"
          />
        </Field>

        <Field label="Message (optional)">
          <textarea
            maxLength="1000"
            value={f.message}
            onChange={e => set("message", e.target.value)}
          />
        </Field>

        <div className="actions">

          <button
            type="button"
            className="secondary"
            onClick={close}
          >
            Cancel
          </button>

          <button
            className="primary"
            disabled={busy}
          >
            Submit claim
          </button>

        </div>

      </form>

    </Modal>

  );

}