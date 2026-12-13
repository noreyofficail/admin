import { useLoaderData } from "react-router";
import { api } from "../api";
import type { photosLoader } from "../loaders";
import { ApiForm, Submit, UploadBox } from "../ui";

export function Photos() {
  const photos = useLoaderData<typeof photosLoader>();
  return (
    <>
      <h1>Photos</h1>
      <p className="sub">Upload photos here, then choose them in Packages or Site text. The description is read aloud to blind visitors.</p>
      <UploadBox />
      <div className="photos">
        {photos.map((p) => (
          <div className="photo" key={p.id}>
            <img src={p.thumb} alt="" loading="lazy" />
            <div className="photo__body">
              <ApiForm onSubmit={(fd) => api(`/v1/admin/photos/${p.id}`, { method: "PATCH", json: { alt: fd.get("alt") ?? "" } }).then(() => undefined)}>
                <label className="field"><span>Description</span><textarea name="alt" defaultValue={p.alt} rows={2} maxLength={200} /></label>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <Submit className="btn btn--sm">Save</Submit>
                  <span className="muted small">{p.width}×{p.height}</span>
                </div>
              </ApiForm>
              <ApiForm confirm="Delete this photo for good?" onSubmit={() => api(`/v1/admin/photos/${p.id}`, { method: "DELETE" }).then(() => "Deleted.")}>
                <button className="btn btn--danger btn--sm" type="submit" style={{ marginTop: 8 }}>Delete</button>
              </ApiForm>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
