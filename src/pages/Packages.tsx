import { Link, useLoaderData, useNavigate, useSearchParams } from "react-router";
import { api } from "../api";
import { env } from "../env";
import type { packageLoader, packagesLoader } from "../loaders";
import { birr } from "../format";
import { ApiForm, PhotoPicker, Submit } from "../ui";

export function Packages() {
  const pkgs = useLoaderData<typeof packagesLoader>();
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1>Packages</h1>
          <p className="sub">Prices and what each package includes. The website fetches a change on its next visit and shows it from the visit after.</p>
        </div>
        <Link className="btn btn--light" to="/packages/new">Add a package</Link>
      </div>
      <div className="card wide">
        <table className="tbl">
          <thead><tr><th>Package</th><th>Price</th><th>Includes</th><th>On the site</th></tr></thead>
          <tbody>
            {pkgs.map((p) => (
              <tr key={p.id}>
                <td><Link to={`/packages/${p.id}`}>{p.name}</Link>{p.isPick && <span className="badge badge--new" style={{ marginLeft: 8 }}>Most chosen</span>}</td>
                <td className="nowrap">{birr(p.priceBirr)} birr</td>
                <td className="muted">{p.includes}</td>
                <td>{p.isActive ? "Shown" : <span className="muted">Hidden</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** "Edit package" and "Add a package". */
export function PackageEdit() {
  const { pkg: p, photos } = useLoaderData<typeof packageLoader>();
  const [sp] = useSearchParams();
  const navigate = useNavigate();

  const save = async (fd: FormData) => {
    const on = (k: string) => fd.get(k) === "on";
    const body = {
      slug: fd.get("slug"), name: fd.get("name"), priceBirr: fd.get("priceBirr"), sort: fd.get("sort"),
      isPick: on("isPick"), isActive: on("isActive"), gimbal: on("gimbal"), gallery: on("gallery"), driveWithNames: on("driveWithNames"),
      cameras: fd.get("cameras"), recordingMaxMin: fd.get("recordingMaxMin"), episodeMinMin: fd.get("episodeMinMin"), episodeMaxMin: fd.get("episodeMaxMin"),
      line: fd.get("line"), glance: fd.get("glance"), filmLine: fd.get("filmLine"), photoId: fd.get("photoId") || null,
    };
    if (p) {
      await api(`/v1/admin/packages/${p.id}`, { method: "PUT", json: body });
      return "Saved.";
    }
    const { id } = await api<{ id: string }>("/v1/admin/packages", { method: "POST", json: body });
    navigate(`/packages/${id}?created=1`, { replace: true });
  };

  return (
    <>
      <p className="small"><Link to="/packages">← All packages</Link></p>
      <h1>{p ? p.name : "Add a package"}</h1>
      <p className="sub">
        {p ? <a href={`${env.webUrl}/packages/${p.slug}`} target="_blank" rel="noopener">View its page</a> : "It appears on the website once saved, unless you untick “Show on the website”."}
      </p>
      {sp.get("created") && <p className="msg msg--ok">Package added.</p>}
      {/* key: a fresh form for each package, so its fields show that package */}
      <ApiForm key={p?.id ?? "new"} onSubmit={save}>
        <div className="grid2">
          <div className="card">
            <h2>Name and price</h2>
            <div className="cols">
              <label className="field"><span>Name</span><input type="text" name="name" defaultValue={p?.name} required maxLength={40} /></label>
              <label className="field"><span>Price in birr</span><input type="number" name="priceBirr" defaultValue={p?.priceBirr} min={1} required /></label>
            </div>
            <label className="field">
              <span>Web address</span>
              <input type="text" name="slug" defaultValue={p?.slug} required pattern="[a-z][a-z0-9\-]{1,30}" />
              <small>The page lives at /packages/<b>{p?.slug ?? "name"}</b>. Changing it breaks links people have saved.</small>
            </label>
            <div className="cols">
              <label className="field"><span>Order on the site</span><input type="number" name="sort" defaultValue={p?.sort ?? 10} min={0} max={100} /></label>
            </div>
            <label className="check"><input type="checkbox" name="isPick" defaultChecked={p?.isPick} /> Show as “Most chosen”</label>
            <label className="check"><input type="checkbox" name="isActive" defaultChecked={p?.isActive ?? true} /> Show on the website</label>
          </div>

          <div className="card">
            <h2>What it includes</h2>
            <p className="muted small">Every list, table and sentence about this package on the site is written from these.</p>
            <div className="cols">
              <label className="field"><span>Cameras (1–3)</span><input type="number" name="cameras" defaultValue={p?.cameras ?? 1} min={1} max={3} required /></label>
              <label className="field"><span>Recording, up to (minutes)</span><input type="number" name="recordingMaxMin" defaultValue={p?.recordingMaxMin ?? 45} min={10} max={600} required /></label>
            </div>
            <div className="cols">
              <label className="field"><span>Episode, shortest (minutes)</span><input type="number" name="episodeMinMin" defaultValue={p?.episodeMinMin ?? 20} min={5} max={600} required /></label>
              <label className="field"><span>Episode, longest (minutes)</span><input type="number" name="episodeMaxMin" defaultValue={p?.episodeMaxMin ?? 30} min={5} max={600} required /></label>
            </div>
            <label className="check"><input type="checkbox" name="gimbal" defaultChecked={p?.gimbal} /> Gimbal shots</label>
            <label className="check"><input type="checkbox" name="gallery" defaultChecked={p?.gallery} /> Private online gallery</label>
            <label className="check"><input type="checkbox" name="driveWithNames" defaultChecked={p?.driveWithNames} /> Flash drive with the couple&apos;s names</label>
          </div>
        </div>

        <div className="card">
          <h2>Words and photo</h2>
          <label className="field"><span>One line under the name</span><input type="text" name="line" defaultValue={p?.line} required maxLength={120} /></label>
          <label className="field"><span>Heading in “at a glance”</span><input type="text" name="glance" defaultValue={p?.glance} required maxLength={80} /></label>
          <label className="field"><span>Words over the big photo</span><input type="text" name="filmLine" defaultValue={p?.filmLine} required maxLength={90} /></label>
          <PhotoPicker name="photoId" value={p?.photoId ?? null} photos={photos} label="Big photo on the package page" />
        </div>
        <Submit className="btn btn--gold">{p ? "Save package" : "Add package"}</Submit>
      </ApiForm>
    </>
  );
}
