import { useState } from "react";
import { Link, useLoaderData, useRevalidator } from "react-router";
import { api } from "../api";
import type { calendarLoader } from "../loaders";
import { STATUS_LABEL } from "../types";
import { errorText } from "../format";
import { ApiForm, Submit } from "../ui";

const shiftMonth = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

export function Calendar() {
  const { bookings, blocked, today, month } = useLoaderData<typeof calendarLoader>();
  const revalidator = useRevalidator();
  const [unblockError, setUnblockError] = useState("");
  const [y, m] = month.split("-").map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const title = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const blockedMap = new Map(blocked.map((b) => [b.day, b.reason]));

  const unblock = async (day: string) => {
    setUnblockError("");
    try {
      await api(`/v1/admin/blocked/${day}`, { method: "DELETE" });
      await revalidator.revalidate();
    } catch (e) {
      setUnblockError(errorText(e));
    }
  };

  return (
    <>
      <h1>Calendar</h1>
      <p className="sub">Confirmed weddings and blocked days are shown as booked on the website. New requests don&apos;t block a day until you confirm them.</p>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
          <Link className="btn btn--light btn--sm" to={`/calendar?m=${shiftMonth(month, -1)}`}>← Previous</Link>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <Link className="btn btn--light btn--sm" to={`/calendar?m=${shiftMonth(month, 1)}`}>Next →</Link>
        </div>
        {unblockError && <p className="msg msg--err" role="alert">{unblockError}</p>}
        <div className="cal">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div className="cal__dow" key={d}>{d}</div>)}
          {Array.from({ length: lead }, (_, i) => <div key={`b${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const day = `${month}-${String(i + 1).padStart(2, "0")}`;
            const isBlocked = blockedMap.has(day);
            const list = bookings.filter((b) => b.weddingDate === day);
            const cls = ["cal__day", day < today && "cal__day--past", isBlocked && "cal__day--blocked", day === today && "cal__day--today"].filter(Boolean).join(" ");
            return (
              <div className={cls} key={day}>
                <div className="cal__n">
                  <span>{i + 1}</span>
                  {isBlocked && (
                    <button className="cal__x" type="button" aria-label={`Unblock ${day}`} onClick={() => unblock(day)}>unblock</button>
                  )}
                </div>
                {isBlocked && <span className="muted">{blockedMap.get(day) || "Blocked"}</span>}
                {list.map((b) => (
                  <Link key={b.id} to={`/bookings/${b.id}`} className={`cal__b badge--${b.status}`} title={`${b.name} · ${STATUS_LABEL[b.status]}`}>
                    {b.name}
                  </Link>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h2>Block a day</h2>
        <p className="muted small">For days you can&apos;t work. Visitors see them as booked.</p>
        <ApiForm
          className="row"
          onSubmit={async (fd) => {
            const day = String(fd.get("day") ?? "");
            await api("/v1/admin/blocked", { method: "POST", json: { day, reason: fd.get("reason") ?? "" } });
            return `${day} is blocked.`;
          }}
        >
          <input type="date" name="day" min={today} required style={{ maxWidth: 200 }} aria-label="Day" />
          <input type="text" name="reason" placeholder="Reason (only you see it)" maxLength={200} style={{ maxWidth: 320 }} aria-label="Reason" />
          <Submit>Block day</Submit>
        </ApiForm>
      </div>
    </>
  );
}
