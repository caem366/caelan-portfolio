import { Link } from "react-router-dom";
import "../styles/library-profiles.css";

export default function LibraryProfiles({ view }: { view: "about" | "experience" }) {
  if (view === "about") return <main className="library-main library-profile library-artist">
    <header className="profile-heading"><span>LIBRARY / ABOUT</span><h1>Artist Info</h1><p>CAELAN.</p></header>
    <div className="artist-layout">
      <div className="artist-identity"><div className="artist-monogram" aria-hidden="true"><span>CM</span></div><div className="artist-identity-label"><span>ARTIST</span><strong>Caelan Mason</strong><small>Product · Software · Design</small></div></div>
      <div className="artist-info"><p className="artist-lead">I turn complex workflows into clear, practical web products. My interests span product management, product design, software, machine learning, and AI.</p>
        <p className="artist-liner-note">I started playing violin at four and have spent more than ten years with the instrument. Music has been a long-standing part of my life, so I made this portfolio a collection to explore: each project is an album, and the player is how you move through it.</p>
        <dl className="artist-facts"><div><dt>Location</dt><dd>Toronto, Canada</dd></div><div><dt>Education</dt><dd>York University<br /><span>Honours Bachelor of Arts in Information Technology</span></dd></div><div><dt>Focus</dt><dd>Product · Software · AI · Automation · Data · Design</dd></div><div><dt>Instrument</dt><dd>Violin<br /><span>Playing since age four</span></dd></div></dl>
        <div className="profile-actions"><Link to="/projects">View Projects <span aria-hidden="true">↗</span></Link><a href="/resume.pdf" target="_blank" rel="noopener noreferrer">View Resume <span aria-hidden="true">↗</span></a></div>
      </div>
    </div>
  </main>;

  return <main className="library-main library-profile library-credits">
    <header className="profile-heading"><span>LIBRARY / EXPERIENCE</span><h1>Credits</h1><p>Professional experience</p></header>
    <div className="credits-list">
      <article className="credit-entry"><div className="credit-number">01 / 02</div><div className="credit-main"><span className="credit-organization">First Canadian Title (FCT)</span><h2>Robotic Process Automation (RPA) Intern</h2><p>Developed and tested Automation Anywhere bots for financial operations; built request-for-service automation from Excel data; tested document automation, application behavior, and workflow reliability.</p></div><time>May 2026 – Present</time></article>
      <article className="credit-entry"><div className="credit-number">02 / 02</div><div className="credit-main"><span className="credit-organization">First Canadian Title (FCT)</span><h2>Application Developer Intern</h2><p>Developed Angular components, integrated UI updates with backend APIs, and worked with developers and QA teams using Git and Azure DevOps.</p></div><time>April 2024 – August 2024</time></article>
    </div>
    <div className="profile-actions"><a href="/resume.pdf" target="_blank" rel="noopener noreferrer">View Full Resume <span aria-hidden="true">↗</span></a><Link to="/projects">View Projects <span aria-hidden="true">↗</span></Link></div>
  </main>;
}
