// The one front door (approved sketch, 23 Dec 2026): stories go to Time-2-Read, extra help opens
// Reading, Writing or Math here.
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import { useLanguage } from "@/contexts/LanguageContext";
import site from "../../config/site.json";
import { KEEP } from "./keepWords.mjs";
import { useLevels } from "./LevelsContext";
import { storiesLink } from "./saved.mjs";
import { FRONT, PATHS, WORDS } from "./words.mjs";
import logo from "./assets/logo.png";
import dinosaur from "./assets/dinosaur.jpg";
import "./levels.css";

export const STORIES_URL = "https://time-2-read.com";

export const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
    <path d="M6 3l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Stairs = () => (
  <svg className="art" viewBox="0 0 180 160" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
    <rect width="180" height="160" fill="hsl(192 75% 80%)" />
    <path d="M0 62q16-16 34-6 14-20 34-4 18-4 20 12H0z" fill="#fff" opacity=".7" />
    <path d="M0 160v-22h36v-20h36V98h36V78h36V58h36v102z" fill="hsl(200 90% 33%)" />
    <path d="M0 138h36v5H0zM36 118h36v5H36zM72 98h36v5H72zM108 78h36v5h-36zM144 58h36v5h-36z" fill="hsl(48 100% 66%)" />
    <path d="M88 96Q84 74 100 62" fill="none" stroke="hsl(220 25% 15%)" strokeWidth="1.6" />
    <g transform="translate(112 42) rotate(24)">
      <path d="M0-25 17 0 0 27-17 0z" fill="hsl(14 90% 60%)" />
      <path d="M0-25 17 0H-17z" fill="hsl(48 100% 66%)" />
      <path d="M0-25V27M-17 0H17" stroke="hsl(220 25% 15%)" strokeWidth="1.4" />
    </g>
  </svg>
);

export const Brand = () => (
  <span className="brand f">
    <img src={logo} alt="" aria-hidden="true" width="38" height="38" />
    Time-2-Read
  </span>
);

const FrontDoor = ({ lang = "en" }: { lang?: "en" | "es" }) => {
  const { setLanguage } = useLanguage();
  const t = FRONT[lang];
  const paths = PATHS[lang];
  const other = lang === "en" ? "es" : "en";
  // Once an English reading level is known the Stories button carries it after the #.
  const stories = storiesLink(useLevels("en").records.reading.level) ?? STORIES_URL;
  // The older pages (reading app, curriculum, install) take their language from the app, not the address.
  const older = lang === "es" ? () => setLanguage("es") : undefined;
  return (
    <div className="lv door-app">
      <SEO
        lang={lang}
        alternates={{ en: PATHS.en.door, es: PATHS.es.door }}
        title={t.title}
        description={t.description}
        path={paths.door}
        breadcrumb={lang === "es" ? [{ name: "Español", path: paths.door }] : []}
        schema={lang === "es" ? [] : [
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "@id": `${site.app}/#app`,
            name: "HeyGetOnMyLevel",
            url: `${site.app}/`,
            applicationCategory: "EducationalApplication",
            // A browser PWA: it installs on phone, tablet and desktop from the page itself.
            operatingSystem: "Any (web browser); installable on Android, iOS, Windows and macOS",
            browserRequirements: "Requires JavaScript and a modern browser",
            inLanguage: ["en", "es"],
            isAccessibleForFree: true,
            publisher: { "@id": `${site.app}/#organization` },
            // The app is free to use and needs no account. The price is genuinely 0.
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${site.app}/`,
            },
          },
        ]}
      />
      <div className="frame">
        <header className="top">
          <Brand />
          <Link className="back" to={PATHS[other].door} lang={other} hrefLang={other}>
            {t.otherName}
          </Link>
        </header>
        <main id="main-content" className="stage">
          <h1 className="ask f">{t.ask}</h1>
          <div className="doors">
            <section className="door d1" aria-label={t.storyLabel}>
              <img className="art" src={dinosaur} alt={t.art} />
              <div className="in">
                <span className="name">Time-2-Read</span>
                <h2 className="need f">{t.storyNeed}</h2>
                <p className="say">{t.storySay}</p>
                <a className="go f" href={stories}>
                  {t.stories}
                  <Arrow />
                </a>
              </div>
            </section>
            <section className="door d2" aria-label={t.levelsLabel}>
              <Stairs />
              <div className="in">
                <span className="name">{t.levelsName}</span>
                <h2 className="need f">{t.helpNeed}</h2>
                <p className="say">{t.helpSay}</p>
                <nav className="three" aria-label={t.helpNav}>
                  {(["reading", "writing", "math"] as const).map((subject) => (
                    <Link className="go f" key={subject} to={paths[subject]}>{WORDS[lang].names[subject]}<Arrow /></Link>
                  ))}
                </nav>
              </div>
            </section>
          </div>
          <p className="hint">
            <b>{t.hintBold}</b> {t.hint}
          </p>
          <p className="self">{t.self}</p>
        </main>
        <footer className="foot">
          <Link to="/reading-practice" onClick={older}>{t.foot.app}</Link>
          <Link to="/curriculum" onClick={older}>{t.foot.curriculum}</Link>
          <Link to="/about">{t.foot.about}</Link>
          <Link to="/install" onClick={older}>{t.foot.install}</Link>
          <Link to={paths.code}>{KEEP[lang].codeLink}</Link>
          <Link to={paths.group}>{KEEP[lang].groupLink}</Link>
          <Link to={paths.privacy}>{t.foot.privacy}</Link>
          <Link to="/terms">{t.foot.terms}</Link>
          <a href={`mailto:${site.contact}`}>{t.foot.contact}</a>
        </footer>
      </div>
    </div>
  );
};

export default FrontDoor;
