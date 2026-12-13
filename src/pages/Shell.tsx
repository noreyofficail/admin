import { useEffect, useRef, useState } from "react";
import { isRouteErrorResponse, Link, Outlet, useLoaderData, useLocation, useNavigate, useRouteError, useRouteLoaderData, useSearchParams } from "react-router";
import { api, ApiError } from "../api";
import { env } from "../env";
import { Icon, type IconName } from "../icons";
import type { panelLoader } from "../loaders";
import { errorText } from "../format";
import { ApiForm, Mark, Submit } from "../ui";

const NAV: [string, string, IconName][] = [
  ["/", "Bookings", "bookings"],
  ["/calendar", "Calendar", "calendar"],
  ["/packages", "Packages", "packages"],
  ["/photos", "Photos", "photos"],
  ["/text", "Site text", "text"],
];

/** Only same-site paths, so a crafted sign-in link can't send the browser elsewhere. */
const safeNext = (next: string | null) => (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/");

/**
 * The app frame. Wide screens: a macOS-style glass sidebar. Phones: an iOS-style floating tab bar
 * at the bottom and the account menu at the top right. Both are always in the page; CSS shows one.
 */
export function Panel() {
  const { me, summary } = useLoaderData<typeof panelLoader>();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  // The phone's account menu closes on Escape, on a tap anywhere else, and when the page changes.
  const acct = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = () => acct.current?.removeAttribute("open");
    const onDown = (e: PointerEvent) => { if (!acct.current?.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !acct.current?.open) return;
      close();
      acct.current.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, []);
  useEffect(() => { acct.current?.removeAttribute("open"); }, [pathname]);
  const current = (href: string) => (href === "/" ? pathname === "/" || pathname.startsWith("/bookings") : pathname.startsWith(href));
  const badge = (href: string) =>
    href === "/" && summary.newCount > 0 ? <span className="count" aria-label={`${summary.newCount} new`}>{summary.newCount}</span> : null;

  const signOut = async () => {
    setSigningOut(true);
    setSignOutError("");
    try {
      await api("/v1/auth/logout", { method: "POST" });
      navigate("/login", { replace: true });
    } catch (e) {
      // still signed in on the server: say so rather than pretend
      setSignOutError(`Not signed out: ${errorText(e)}`);
      setSigningOut(false);
    }
  };

  const account = (
    <>
      <a href={env.webUrl} target="_blank" rel="noopener"><Icon name="external" />View website</a>
      <Link to="/account"><Icon name="key" />Password</Link>
      <button type="button" disabled={signingOut} onClick={signOut}><Icon name="signout" />{signingOut ? "Signing out…" : "Sign out"}</button>
    </>
  );

  return (
    <div className="app">
      <aside className="side" aria-label="Norey admin">
        <Link className="side__brand" to="/"><span className="appicon"><Mark /></span><b>Norey</b></Link>
        <nav className="side__nav" aria-label="Sections">
          {NAV.map(([href, label, icon]) => (
            <Link key={href} to={href} aria-current={current(href) ? "page" : undefined}>
              <Icon name={icon} />
              <span>{label}</span>
              {badge(href)}
            </Link>
          ))}
        </nav>
        <div className="side__foot">
          <p className="side__who" title={me.email}>{me.email}</p>
          {account}
        </div>
      </aside>

      <header className="topbar">
        <Link className="topbar__brand" to="/" aria-label="Norey bookings"><span className="appicon appicon--sm"><Mark /></span></Link>
        <details className="acct" ref={acct}>
          <summary aria-label="Account">{me.email.slice(0, 1).toUpperCase()}</summary>
          {/* a click on any item closes the menu */}
          <div className="acct__menu" onClick={(e) => (e.currentTarget.parentElement as HTMLDetailsElement).removeAttribute("open")}>
            <p className="acct__who">{me.email}</p>
            {account}
          </div>
        </details>
      </header>

      <main className="content">
        {signOutError && <p className="msg msg--err" role="alert">{signOutError}</p>}
        <Outlet />
      </main>

      <nav className="tabbar" aria-label="Sections">
        {NAV.map(([href, label, icon]) => (
          <Link key={href} to={href} aria-current={current(href) ? "page" : undefined}>
            <span className="tabbar__icon"><Icon name={icon} />{badge(href)}</span>
            <span>{label === "Site text" ? "Text" : label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  return (
    <main className="login">
      <ApiForm
        onSubmit={async (fd) => {
          await api("/v1/auth/login", { method: "POST", json: { email: fd.get("email"), password: fd.get("password") } });
          navigate(safeNext(params.get("next")), { replace: true });
          return "Signed in.";
        }}
      >
        <div className="appicon appicon--lg"><Mark /></div>
        <h1>Norey admin</h1>
        <p className="sub">Sign in to manage bookings and the website.</p>
        <label className="field"><span>Email</span><input type="email" name="email" autoComplete="username" required /></label>
        <label className="field"><span>Password</span><input type="password" name="password" autoComplete="current-password" required /></label>
        <Submit className="btn btn--gold">Sign in</Submit>
      </ApiForm>
    </main>
  );
}

export function Account() {
  const { me } = useRouteLoaderData<typeof panelLoader>("panel")!;
  return (
    <>
      <h1>Password</h1>
      <p className="sub">Signed in as {me.email}. Changing the password signs out every other phone and computer.</p>
      <div className="card card--narrow">
        <ApiForm
          onSubmit={async (fd) => {
            if (fd.get("next") !== fd.get("again")) throw new ApiError(400, "The two new passwords are different.");
            await api("/v1/auth/password", { method: "POST", json: { current: fd.get("current"), next: fd.get("next") } });
            return "Password changed.";
          }}
        >
          <label className="field"><span>Current password</span><input type="password" name="current" autoComplete="current-password" required /></label>
          <label className="field"><span>New password</span><input type="password" name="next" autoComplete="new-password" minLength={12} required /><small>At least 12 characters.</small></label>
          <label className="field"><span>New password again</span><input type="password" name="again" autoComplete="new-password" minLength={12} required /></label>
          <Submit>Change password</Submit>
        </ApiForm>
      </div>
    </>
  );
}

export function NotFound() {
  return (
    <>
      <h1>Not found</h1>
      <p className="sub">This page doesn&apos;t exist. <Link to="/">Back to bookings</Link></p>
    </>
  );
}

/** Shown when a page's data can't be loaded. */
export function RouteError() {
  const e = useRouteError();
  const notFound = (e instanceof ApiError && e.status === 404) || (isRouteErrorResponse(e) && e.status === 404);
  return (
    <div className="content content--solo">
      <h1>{notFound ? "Not found" : "Couldn't load this page"}</h1>
      <p className="sub">{notFound ? "It may have been deleted." : errorText(e)}</p>
      <div className="row">
        <button className="btn" type="button" onClick={() => window.location.reload()}>Try again</button>
        <Link className="btn btn--light" to="/">Bookings</Link>
      </div>
    </div>
  );
}
