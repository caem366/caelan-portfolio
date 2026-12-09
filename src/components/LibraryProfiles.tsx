import { Link } from "react-router-dom";
import ProjectArtwork from "./ProjectArtwork";
import { artworkIndex, libraryProjects, projectCategories } from "../data/library";
import "../styles/library-profiles.css";

const featuredReleases = ["whoosh", "mood-music-app", "burnout-app"].map((slug) => {
  const project = libraryProjects.find((item) => item.slug === slug);
  if (!project) throw new Error(`Missing featured release: ${slug}`);
  return project;
});

const credits = [
  {
    heading: "Professional Credits",
    tracks: [
      { number: "01", role: "Quality Assurance & Automation Intern", organization: "First Canadian Title", dates: "May 2026 – August 2026", discipline: "QA & Automation", notes: [
        "Developed 40+ AI-assisted test cases and integrated them into Azure DevOps using MCP.",
        "Developed or substantially modified four of six production Automation Anywhere 360 workflows.",
        "Tested edge cases, application behaviour, structured data, and backend systems using SQL.",
      ] },
      { number: "02", role: "Marketing Intern", organization: "Honeydew Labs", dates: "July 2025 – August 2025", discipline: "Marketing & Design", notes: [
        "Created Amazon advertising creatives and promotional materials.",
        "Researched 70+ influencers and creators and designed branded PR package inserts.",
        "Sourced and segmented 240+ prospective customers and partners.",
        "Presented weekly marketing and design recommendations to founders and received an All-Star Intrapreneur nomination.",
      ] },
      { number: "03", role: "Application Developer Intern", organization: "First Canadian Title", dates: "April 2024 – August 2024", discipline: "Application Development", notes: [
        "Built reusable Angular and TypeScript UI components.",
        "Integrated frontend functionality with backend REST APIs.",
        "Presented the completed application to IT managers and directors.",
      ] },
    ],
  },
  {
    heading: "Independent Releases",
    tracks: [
      { number: "04", role: "Founder & Operator", organization: "Independent Shopify Store", dates: "2021 – 2022", discipline: "E-commerce", notes: [
        "Operated a Shopify-powered e-commerce store for approximately 18 months.",
        "Generated over $1,000 in revenue through Instagram marketing and influencer outreach.",
        "Shifted product focus toward phone cases based on observed sales performance.",
      ] },
    ],
  },
];

export default function LibraryProfiles({ view }: { view: "about" | "experience" }) {
  if (view === "about") return <main className="library-main library-profile library-artist">
    <header className="profile-heading"><span>LIBRARY / ABOUT</span><h1>Artist Info</h1><p>CAELAN.</p></header>
    <div className="artist-layout">
      <div className="artist-identity"><div className="artist-monogram" aria-hidden="true"><span>CM</span></div><div className="artist-identity-label"><span>ARTIST</span><strong>Caelan Mason</strong><small>Product · Software · Design</small></div></div>
      <div className="artist-info"><h2 className="artist-lead">Product thinking, creative technology, and a little bit of everything in between.</h2>
        <div className="artist-biography"><p>I'm interested in what happens between having an idea and turning it into something people can actually use.</p><p>My work spans product research, design, AI, automation, and software development. I've explored everything from group payments and AI-powered tools to user experiences and machine learning experiments.</p><p>I enjoy figuring out which problems are worth solving, exploring different approaches, and bringing ideas to life through design and prototyping.</p></div>
        <section className="artist-behind" aria-labelledby="behind-the-music"><h3 id="behind-the-music">Behind the Music</h3><p>I've played violin since I was four, so building my portfolio around an iPod and a music library felt fitting. Each project is an album, and the collection reflects the different things I've explored along the way.</p></section>
        <dl className="artist-facts"><div><dt>Artist</dt><dd>Caelan Mason</dd></div><div><dt>Location</dt><dd>Toronto, Canada</dd></div><div><dt>Education</dt><dd>York University — Honours BA, Information Technology</dd></div><div><dt>Genres</dt><dd>Product · Design · AI · Engineering · Experiments</dd></div><div><dt>Primary Instrument</dt><dd>Codex</dd></div><div><dt>Acoustic Instrument</dt><dd>Violin — playing since age four</dd></div></dl>
        <section className="artist-releases" aria-labelledby="featured-releases"><div className="artist-releases-heading"><h3 id="featured-releases">Featured Releases</h3><Link to="/projects">View Library <span aria-hidden="true">↗</span></Link></div><ol>{featuredReleases.map((project, index) => <li key={project.slug}><Link to={`/projects/${project.slug}`}><span className="artist-release-number">{String(index + 1).padStart(2, "0")}</span><span className="artist-release-art"><ProjectArtwork index={artworkIndex[project.slug]} slug={project.slug} /></span><span className="artist-release-details"><strong>{project.title}</strong><small>{projectCategories[project.slug]?.slice(0, 2).join(" · ")}</small></span><span className="artist-release-arrow" aria-hidden="true">↗</span></Link></li>)}</ol></section>
        <div className="profile-actions"><a href="/resume.pdf" target="_blank" rel="noopener noreferrer">View Resume <span aria-hidden="true">↗</span></a></div>
      </div>
    </div>
  </main>;

  return <main className="library-main library-profile library-credits">
    <header className="profile-heading"><span>LIBRARY / EXPERIENCE</span><h1>Professional Discography</h1><p>Four credits · 2021–2026</p></header>
    {credits.map((section) => <section className="credits-section" aria-labelledby={`credits-${section.tracks[0].number}`} key={section.heading}>
      <h2 id={`credits-${section.tracks[0].number}`}>{section.heading}<span>{section.tracks.length} {section.tracks.length === 1 ? "track" : "tracks"}</span></h2>
      <ol className="credits-tracklist">
        {section.tracks.map((track) => <li key={track.number}>
          <details className="credit-track">
            <summary className="credit-track-summary">
              <span className="credit-number">{track.number}</span>
              <span className="credit-title"><strong>{track.role}</strong><small>{track.organization}</small></span>
              <span className="credit-discipline">{track.discipline}</span>
              <time>{track.dates}</time>
              <span className="credit-disclosure" aria-hidden="true">⌄</span>
            </summary>
            <div className="credit-liner-notes"><span>Liner notes · {track.organization}</span><ul>{track.notes.map((note) => <li key={note}>{note}</li>)}</ul></div>
          </details>
        </li>)}
      </ol>
    </section>)}
    <div className="profile-actions"><a href="/resume.pdf" target="_blank" rel="noopener noreferrer">View Full Resume <span aria-hidden="true">↗</span></a><Link to="/projects">View Projects <span aria-hidden="true">↗</span></Link></div>
  </main>;
}
