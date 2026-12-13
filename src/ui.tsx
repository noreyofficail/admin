import { createContext, useContext, useRef, useState } from "react";
import { useRevalidator } from "react-router";
import { api } from "./api";
import { errorText } from "./format";
import type { Json, Photo } from "./types";

/* ---------- logo ---------- */

export function Mark() {
  return (
    <svg className="mk" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g className="mk__mic">
        <rect className="mk__head" x="50" y="12" width="20" height="42" rx="10" />
        <path className="mk__grille" d="M53.5 22h13M53.5 28h13M53.5 34h13M53.5 40h13" />
        <path className="mk__stand" d="M60 93v13M50 107h20" />
      </g>
      <circle className="mk__ring mk__ring--a" cx="44" cy="70" r="26" pathLength={1} transform="rotate(-90 44 70)" />
      <circle className="mk__ring mk__ring--b" cx="76" cy="70" r="26" pathLength={1} transform="rotate(-90 76 70)" />
      <path className="mk__gap" d="M64.49 86.01A26 26 0 0 1 54.57 93.75" />
      <path className="mk__lock" d="M64.49 86.01A26 26 0 0 1 54.57 93.75" />
    </svg>
  );
}

/** The gold gradient the logo's rings use, defined once per page. */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="16" y1="40" x2="104" y2="100">
          <stop offset="0" stopColor="#F6E7BE" />
          <stop offset=".38" stopColor="#D6B06A" />
          <stop offset=".68" stopColor="#A47A30" />
          <stop offset="1" stopColor="#EBD08F" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ---------- forms ---------- */

const Pending = createContext(false);

/**
 * A form that sends itself to the API and shows "Saved." or what went wrong under it.
 * `onSubmit` returns the success message (or nothing for "Saved."). Typed values stay in place
 * when a save is refused. After a save every page's data is loaded again.
 */
export function ApiForm({ onSubmit, children, className, confirm }: { onSubmit: (fd: FormData) => Promise<string | void>; children: React.ReactNode; className?: string; confirm?: string }) {
  const [state, setState] = useState<{ ok?: string; error?: string }>({});
  const [pending, setPending] = useState(false);
  const revalidator = useRevalidator();
  return (
    <form
      className={className}
      onSubmit={async (e) => {
        e.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const fd = new FormData(e.currentTarget);
        setPending(true);
        setState({});
        try {
          const ok = await onSubmit(fd);
          setState({ ok: ok ?? "Saved." });
          void revalidator.revalidate();
        } catch (err) {
          setState({ error: errorText(err) });
        } finally {
          setPending(false);
        }
      }}
    >
      <Pending.Provider value={pending}>{children}</Pending.Provider>
      {state.error && <p className="msg msg--err" role="alert">{state.error}</p>}
      {state.ok && <p className="msg msg--ok" role="status">{state.ok}</p>}
    </form>
  );
}

export function Submit({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  const pending = useContext(Pending);
  return (
    <button className={className} type="submit" disabled={pending} aria-busy={pending || undefined}>
      {pending ? "Saving…" : children}
    </button>
  );
}

/** Choose one photo from the library; shows a small preview of the choice. */
export function PhotoPicker({ name, value, photos, onChange, allowNone = true, label = "Photo" }: { name?: string; value: string | null; photos: Photo[]; onChange?: (v: string | null) => void; allowNone?: boolean; label?: string }) {
  const [v, setV] = useState(value ?? "");
  const current = photos.find((p) => p.id === v);
  return (
    <label className="field">
      <span>{label}</span>
      <div className="pick">
        {current ? <img src={current.thumb} alt="" /> : <span className="pick__none" />}
        <select
          name={name}
          value={v}
          onChange={(e) => {
            setV(e.target.value);
            onChange?.(e.target.value || null);
          }}
        >
          {allowNone && <option value="">No photo</option>}
          {photos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.alt || p.name}
            </option>
          ))}
        </select>
      </div>
    </label>
  );
}

/** Upload one or more photos. They are resized on the server, then the list reloads. */
export function UploadBox() {
  const revalidator = useRevalidator();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ ok?: string; error?: string; busy?: boolean }>({});
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setStatus({ busy: true, ok: `Uploading ${files.length} photo${files.length > 1 ? "s" : ""}…` });
    const errors: string[] = [];
    let done = 0;
    for (const f of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", f);
      try {
        await api("/v1/admin/photos", { method: "POST", form: fd });
        done++;
      } catch (e) {
        errors.push(`${f.name}: ${errorText(e)}`);
      }
    }
    if (input.current) input.current.value = "";
    setStatus(errors.length ? { error: errors.join(" · "), ok: done ? `${done} uploaded.` : undefined } : { ok: `${done} uploaded.` });
    void revalidator.revalidate();
  };
  return (
    <div className="card">
      <label className="drop">
        <b>Upload photos</b>
        <br />
        <span className="small">JPEG, PNG, WebP or AVIF, up to 15 MB each. They are resized and cleaned of location data automatically.</span>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" disabled={status.busy} onChange={(e) => upload(e.target.files)} />
      </label>
      {status.error && <p className="msg msg--err" role="alert">{status.error}</p>}
      {status.ok && <p className="msg msg--ok" role="status">{status.ok}</p>}
    </div>
  );
}

/* ---------- site text editor ---------- */

const LABELS: Record<string, string> = {
  metaTitle: "Title in Google and browser tabs", metaDescription: "Description in Google results", title: "Heading", tag: "Line under the heading", intro: "Sentence under that line",
  text: "Words over the photo", eyebrow: "Small heading above", sub: "Line under the heading", who: "Who", quote: "What they said",
  focus: "Face position in the circle (left% top%)", first: "First line (grey)", second: "Second line (dark)", question: "Question we ask",
  body: "Text", sampleNames: "Names on the sample flash drive", note: "Note", lead: "Bold start", rest: "The rest", button: "Button text",
  q: "Question", a: "Answer", phone: "Phone (international, e.g. +251941336332)", email: "Email", whatsapp: "WhatsApp number (digits, e.g. 251941336332)",
  instagram: "Instagram link (https://…, empty hides it)", telegram: "Telegram link (https://…, empty hides it)", tiktok: "TikTok link (https://…, empty hides it)",
  place: "City and country", dailyCapacity: "Weddings you can cover on one day", doneMessage: "Message after a request is sent",
  items: "Items", cards: "Cards", steps: "Steps", perks: "Points", photos: "Photos", episode: "Episode tile", clips: "Clips tile", sound: "Sound tile",
  gallery: "Gallery tile", drive: "Flash drive tile", shots: "Captions as the camera moves (four, in order)",
};
const human = (k: string) => LABELS[k] ?? k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
const LONG = new Set(["quote", "body", "a", "note", "sub", "metaDescription", "doneMessage", "rest"]);

function Field({ k, value, onChange, photos }: { k: string; value: Json; onChange: (v: Json) => void; photos: Photo[] }) {
  if (k === "photo") return <PhotoPicker value={value as string | null} photos={photos} onChange={onChange} />;
  if (typeof value === "number") return <label className="field"><span>{human(k)}</span><input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>;
  if (typeof value === "string")
    return (
      <label className="field">
        <span>{human(k)}</span>
        {LONG.has(k) || value.length > 90 ? <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} /> : <input type="text" value={value} onChange={(e) => onChange(e.target.value)} />}
      </label>
    );
  if (Array.isArray(value)) {
    if (k === "photos")
      return (
        <fieldset><legend>{human(k)}</legend>
          {value.map((v, i) => <PhotoPicker key={i} label={`Photo ${i + 1}`} value={v as string | null} photos={photos} onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))} />)}
        </fieldset>
      );
    return (
      <fieldset>
        <legend>{human(k)}</legend>
        {value.map((item, i) => (
          <div className="item" key={i}>
            <div className="item__head">
              <span>{i + 1}</span>
              <span className="row">
                {i > 0 && <button type="button" className="btn btn--light btn--sm" onClick={() => { const n = [...value]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }}>Move up</button>}
                <button type="button" className="btn btn--danger btn--sm" onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</button>
              </span>
            </div>
            <Group value={item} onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))} photos={photos} />
          </div>
        ))}
        {value.length > 0 && <button type="button" className="btn btn--light btn--sm" style={{ marginBottom: 12 }} onClick={() => onChange([...value, structuredClone(value[value.length - 1])])}>Add another</button>}
      </fieldset>
    );
  }
  if (value && typeof value === "object") return <fieldset><legend>{human(k)}</legend><Group value={value} onChange={onChange} photos={photos} /></fieldset>;
  return null;
}

function Group({ value, onChange, photos }: { value: Json; onChange: (v: Json) => void; photos: Photo[] }) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return (
    <>
      {Object.entries(value).map(([k, v]) => (
        <Field key={k} k={k} value={v} photos={photos} onChange={(nv) => onChange({ ...value, [k]: nv })} />
      ))}
    </>
  );
}

/** Edits one section of site text. The API checks every value before saving. */
export function ContentEditor({ sectionKey, initial, photos }: { sectionKey: string; initial: Json; photos: Photo[] }) {
  const [value, setValue] = useState<Json>(initial);
  return (
    <ApiForm onSubmit={() => api(`/v1/admin/content/${sectionKey}`, { method: "PUT", json: { value } }).then(() => undefined)}>
      <Group value={value} onChange={setValue} photos={photos} />
      <div className="row"><Submit>Save</Submit></div>
    </ApiForm>
  );
}
