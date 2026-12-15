import { Link, useLoaderData } from "react-router";
import type { textLoader } from "../loaders";
import { Icon } from "../icons";
import { ContentEditor } from "../ui";

// [key, name Yeron sees, what it is] in the order the sections appear on the home page.
const SECTIONS: [string, string, string][] = [
  ["hero", "Top of the page", "The big heading, the line under it, and the photo behind them (shown blurred). The intro sentence and the four captions are kept but not shown on the site at the moment."],
  ["story", "Our story", "The section after the top of the page: a heading, two paragraphs and a photo."],
  ["expand", "Photo well", "The words at the bottom of the photo well, and the photo that leads it (the other photos come from the rest of the site)."],
  ["voices", "Things people said", "Quotes that light up word by word as visitors scroll."],
  ["claim", "Two big lines", "“A wedding is more than a celebration…”"],
  ["people", "Who sits down", "The people and the questions they're asked. Visitors can view them as a wall, a ring, a carousel or a grid (home page and its own page)."],
  ["how", "How it works", "The steps, each with a photo."],
  ["keep", "What we deliver", "The five tiles: episode, clips, sound, gallery, flash drive."],
  ["packagesSection", "Packages heading", "The heading above the packages and the note under the table. Prices are in Packages."],
  ["audiences", "For couples & guests", "The section after the packages: what it gives the couple and the guests, with a photo."],
  ["planners", "For planners", "The section for wedding planners."],
  ["faq", "Questions", "Questions and answers."],
  ["final", "Last section", "The closing heading before the footer."],
  ["footer", "Footer note", "The small print at the top of the footer."],
  ["contact", "Contact details", "Phone, email, WhatsApp number and social links, used everywhere on the site."],
  ["booking", "Booking settings", "How many weddings you take per day, and the thank-you message."],
  ["site", "Google and sharing", "The title and description search engines show."],
];

export function TextIndex() {
  return (
    <>
      <h1>Site text</h1>
      <p className="sub">The words and photos on the website, in the order they appear on the home page (each part also has its own page), plus contact details and booking settings.</p>
      <div className="group list">
        {SECTIONS.map(([key, title, about]) => (
          <Link className="row" key={key} to={`/text/${key}`}>
            <span className="row__main"><b>{title}</b><span className="row__sub">{about}</span></span>
            <span className="row__end"><Icon name="chevron" className="row__chev" /></span>
          </Link>
        ))}
      </div>
    </>
  );
}

export function TextEdit() {
  const { key, value, tokens, photos } = useLoaderData<typeof textLoader>();
  const section = SECTIONS.find(([k]) => k === key);
  return (
    <>
      <Link className="back" to="/text"><Icon name="back" />Site text</Link>
      <h1>{section?.[1] ?? key}</h1>
      {section && <p className="sub">{section[2]}</p>}
      {tokens && (
        <p className="hint">
          These words can follow your packages automatically. Type{" "}
          {Object.entries(tokens).map(([t, d], i) => (
            <span key={t}>{i > 0 && ", "}<code>{t}</code> ({d})</span>
          ))}
          .
        </p>
      )}
      <div className="card">
        {/* key: a fresh editor for each section */}
        <ContentEditor key={key} sectionKey={key} initial={value} photos={photos} />
      </div>
    </>
  );
}
