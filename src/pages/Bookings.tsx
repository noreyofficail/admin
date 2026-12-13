import { Link, useLoaderData } from "react-router";
import { api } from "../api";
import type { bookingLoader, bookingsLoader } from "../loaders";
import { Icon } from "../icons";
import { STATUS_LABEL, STATUSES, type BookingStatus } from "../types";
import { addisTime, birr, longDate, whatsappDigits } from "../format";
import { ApiForm, Submit } from "../ui";

export function Bookings() {
  const { bookings, summary, status: raw } = useLoaderData<typeof bookingsLoader>();
  const status = STATUSES.find((s) => s === raw) as BookingStatus | undefined;
  return (
    <>
      <h1>Bookings</h1>
      <p className="sub">Requests from the website. Confirm a request to reserve its day in the calendar.</p>

      <div className="stats">
        <Link className="stat" to="/?status=new"><b>{summary.newCount}</b><span>New requests</span></Link>
        <Link className="stat" to="/calendar"><b>{summary.upcomingCount}</b><span>Upcoming weddings</span></Link>
        <div className="stat"><b>{summary.nextWedding ? longDate(summary.nextWedding) : "—"}</b><span>Next wedding</span></div>
      </div>

      <div className="seg" role="navigation" aria-label="Filter by status">
        <Link to="/" aria-current={!status ? "page" : undefined}>All</Link>
        {STATUSES.map((s) => (
          <Link key={s} to={`/?status=${s}`} aria-current={status === s ? "page" : undefined}>{STATUS_LABEL[s]}</Link>
        ))}
      </div>

      {bookings.length === 0 ? (
        <div className="group"><p className="empty">No {status ? STATUS_LABEL[status].toLowerCase() + " " : ""}bookings yet. New requests from the website appear here.</p></div>
      ) : (
        <div className="group list list--bookings">
          <div className="list__head" aria-hidden="true"><span>Name</span><span>Wedding</span><span>Package</span><span>Received</span><span>Status</span></div>
          {bookings.map((b) => {
            const failed = Object.entries(b.alerts).filter(([, v]) => v === "failed").map(([k]) => k);
            const flagged = b.adminNotes.startsWith("Possible spam");
            return (
              <Link className="row" key={b.id} to={`/bookings/${b.id}`}>
                <span className="row__main">
                  <b>{b.name}</b>
                  <span className="row__sub">{b.ref} · {b.role}<span className="narrow"> · {longDate(b.weddingDate)}</span></span>
                </span>
                <span className="wide">{longDate(b.weddingDate)}</span>
                <span className="wide">{b.packageName ?? <span className="muted">Help me choose</span>}</span>
                <span className="wide muted">{addisTime(b.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                <span className="row__end">
                  {flagged && <span className="badge badge--failed">Check</span>}
                  {failed.length > 0 && <span className="badge badge--failed">{failed.join(", ")} failed</span>}
                  <span className={`badge badge--${b.status}`}>{STATUS_LABEL[b.status]}</span>
                  <Icon name="chevron" className="row__chev" />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}

export function BookingDetail() {
  const b = useLoaderData<typeof bookingLoader>();
  const wa = whatsappDigits(b.phone);
  const greeting = `Hello ${b.name.split(/\s+/)[0]}, this is Yeron from Norey about your booking request ${b.ref}.`;

  const rows: [string, React.ReactNode][] = [
    ["Wedding date", longDate(b.weddingDate)],
    ["Package", b.packageName ? `${b.packageName} · ${birr(b.priceBirr ?? 0)} birr (price when requested)` : "Help me choose"],
    ["Venue", b.venue || "Not booked yet"],
    ["City", b.city || "—"],
    ["Who should sit down", b.whoSitsDown || "—"],
    ["Role", b.role],
    ["Phone", b.phone],
    ["Received", addisTime(b.createdAt, { dateStyle: "full", timeStyle: "short" })],
    ["Alerts", Object.entries(b.alerts).map(([k, v]) => `${k}: ${v}`).join(", ") || "—"],
  ];

  return (
    <>
      <Link className="back" to="/"><Icon name="back" />Bookings</Link>
      <h1>{b.name}</h1>
      <p className="sub">{b.ref} · <span className={`badge badge--${b.status}`}>{STATUS_LABEL[b.status]}</span></p>

      <div className="grid2">
        <div className="card">
          <h2>Request</h2>
          <dl className="kv">
            {rows.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <div className="row actions">
            <a className="btn btn--gold" href={`https://wa.me/${wa}?text=${encodeURIComponent(greeting)}`} target="_blank" rel="noopener"><Icon name="chat" />WhatsApp</a>
            <a className="btn btn--light" href={`tel:${b.phone.replace(/[^\d+]/g, "")}`}><Icon name="phone" />Call</a>
          </div>
        </div>

        <div className="card">
          <h2>Status and notes</h2>
          {/* key: a fresh form when another booking opens, so its fields show that booking */}
          <ApiForm key={b.id} onSubmit={(fd) => api(`/v1/admin/bookings/${b.id}`, { method: "PATCH", json: { status: fd.get("status"), adminNotes: fd.get("adminNotes") } }).then(() => undefined)}>
            <label className="field">
              <span>Status</span>
              <select name="status" defaultValue={b.status}>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
              <small>Confirmed weddings fill their day in the public calendar. Cancelled ones free it again.</small>
            </label>
            <label className="field">
              <span>Private notes</span>
              <textarea name="adminNotes" defaultValue={b.adminNotes} rows={6} maxLength={4000} placeholder="Deposit received, questions agreed, guests to interview…" />
              <small>Only you see these.</small>
            </label>
            <Submit>Save</Submit>
          </ApiForm>
        </div>
      </div>
    </>
  );
}
