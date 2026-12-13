import { useState } from "react";
import { isRouteErrorResponse, Link, NavLink, Outlet, useLoaderData, useLocation, useNavigate, useRouteError, useRouteLoaderData, useSearchParams } from "react-router";
import { api, ApiError } from "../api";
import { env } from "../env";
import type { panelLoader } from "../loaders";
import { errorText } from "../format";
import { ApiForm, Mark, Submit } from "../ui";

const NAV: [string, string][] = [
  ["/", "Bookings"],
  ["/calendar", "Calendar"],
  ["/packages", "Packages"],
  ["/photos", "Photos"],
  ["/text", "Site text"],
];

/** Only same-site paths, so a crafted sign-in link can't send the browser elsewhere. */
const safeNext = (next: string | null) => (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/");

export function Panel() {
  const { me, summary } = useLoaderData<typeof panelLoader>();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const current = (href: string) => (href === "/" ? pathname === "/" || pathname.startsWith("/bookings") : pathname.startsWith(href));
  return (
    <div className="ad">
      <header className="ad__bar">
        <Link className="ad__brand" to="/"><Mark />Norey</Link>
        <nav className="ad__nav" aria-label="Admin">
          {NAV.map(([href, label]) => (
            <Link key={href} to={href} aria-current={current(href) ? "page" : undefined}>
              {label}
              {href === "/" && summary.newCount > 0 && <span className="ad__count" aria-label={`${summary.newCount} new`}>{summary.newCount}</span>}
            </Link>
          ))}
        </nav>
        <div className="ad__end">
          <a href={env.webUrl} target="_blank" rel="noopener" className="small">View site</a>
          <NavLink to="/account" className="small" title={me.email}>Password</NavLink>
          <button
            className="btn btn--light btn--sm"
            type="button"
            disabled={signingOut}
            onClick={async () => {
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
            }}
          >
            Sign out
          </button>
        </div>
      </header>
      <main className="ad__main">
        {signOutError && <p className="msg msg--err" role="alert">{signOutError}</p>}
        <Outlet />
      </main>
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
        <div className="login__mark"><Mark /></div>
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
      <div className="card" style={{ maxWidth: 480 }}>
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
    <div className="ad__main">
      <h1>{notFound ? "Not found" : "Couldn't load this page"}</h1>
      <p className="sub">{notFound ? "It may have been deleted." : errorText(e)}</p>
      <div className="row">
        <button className="btn" type="button" onClick={() => window.location.reload()}>Try again</button>
        <Link className="btn btn--light" to="/">Bookings</Link>
      </div>
    </div>
  );
}
