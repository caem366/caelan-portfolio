import { type CSSProperties } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import LibraryProfiles from "../components/LibraryProfiles";
import ProjectArtwork from "../components/ProjectArtwork";
import PlayerProgress from "../components/PlayerProgress";
import CoverFlow from "../components/CoverFlow";
import { artworkIndex, libraryProjects, playlists, projectAccent, projectCategories } from "../data/library";
import "../styles/library.css";
import "../styles/cover-flow.css";

type View = "albums" | "songs" | "cover-flow";

export default function Library() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();

  const requestedView = params.get("view") ?? sessionStorage.getItem("library-view");
  const view: View = requestedView === "songs" || requestedView === "cover-flow" ? requestedView : "albums";
  const requestedSelected = libraryProjects.find((project) => project.slug === (params.get("project") ?? sessionStorage.getItem("library-project"))) ?? libraryProjects[0];
  const playlist = params.get("playlist") ?? "";
  const query = params.get("q") ?? "";
  const featured = params.get("featured") === "1";
  const isLibrary = pathname === "/" || pathname === "/projects";
  const visible = libraryProjects.filter((project) => {
    const categories = projectCategories[project.slug] ?? [];
    return (!featured || ["whoosh", "clinical-trial-tracker", "mood-music-app"].includes(project.slug)) && (!playlist || categories.includes(playlist)) && (!query || [project.title, project.tagline, project.role, ...project.stack, ...categories].join(" ").toLowerCase().includes(query.toLowerCase()));
  });
  const selected = isLibrary && visible.length ? visible.find((project) => project.slug === requestedSelected.slug) ?? visible[0] : requestedSelected;
  const selectedIndex = libraryProjects.findIndex((project) => project.slug === selected.slug);

  function update(key: string, value: string) {
    if (key === "view") sessionStorage.setItem("library-view", value);
    if (key === "project") sessionStorage.setItem("library-project", value);
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  }
  function choose(slug: string) {
    if (visible.some((project) => project.slug === slug)) { update("project", slug); return; }
    const next = new URLSearchParams(params);
    next.delete("q"); next.delete("playlist"); next.delete("featured");
    next.set("project", slug);
    sessionStorage.setItem("library-project", slug);
    setParams(next, { replace: true });
  }
  function step(direction: -1 | 1) {
    const next = libraryProjects[selectedIndex + direction];
    if (next) choose(next.slug);
  }

  const detail = <section className="library-project-context" aria-label="Selected project summary"><p>{selected.tagline}</p><Link to={`/projects/${selected.slug}`}>Read Case Study <span aria-hidden="true">↗</span></Link></section>;

  return <div className="site-shell library-page"><div className="library-shell">
    <header className="library-player" aria-label="Project library toolbar">
      <div className="library-player-current" role="group" aria-label="Now Playing project navigation">
        <button type="button" className="library-player-skip" onClick={() => step(-1)} disabled={selectedIndex === 0} aria-label="Previous project">‹</button>
        <Link className="library-player-info" to={`/projects/${selected.slug}`} aria-label={`Read ${selected.title} case study`}>
          <span className="library-player-art"><ProjectArtwork index={artworkIndex[selected.slug]} slug={selected.slug} /></span>
          <span className="library-player-title"><small>NOW PLAYING</small><strong>{selected.title}</strong><span>{projectCategories[selected.slug]?.slice(0, 2).join(" · ")} · {selected.role}</span></span>
        </Link>
        <button type="button" className="library-player-skip" onClick={() => step(1)} disabled={selectedIndex === libraryProjects.length - 1} aria-label="Next project">›</button>
        <div className="library-player-track"><PlayerProgress progress={selectedIndex / (libraryProjects.length - 1)} markers={libraryProjects.map((project) => project.title)} active={selectedIndex} onSelect={(index) => choose(libraryProjects[index].slug)} label="Curated project position" /><output aria-live="polite">{String(selectedIndex + 1).padStart(2, "0")} / {String(libraryProjects.length).padStart(2, "0")}</output></div>
      </div>
      {isLibrary && <label className="library-search"><span className="sr-only">Search projects</span><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={(event) => update("q", event.target.value)} placeholder="Search library" /></label>}
    </header>
    <aside className="library-sidebar" aria-label="Library navigation">
      <p className="library-sidebar-label">Library</p>
      <nav aria-label="Main library">
        <Link className={isLibrary && !playlist && !featured ? "is-active" : ""} to="/projects">Projects</Link>
        <Link className={isLibrary && featured ? "is-active" : ""} to="/projects?featured=1">Featured</Link>
      </nav>
      <p className="library-sidebar-label">Playlists</p>
      <nav aria-label="Project categories">{playlists.map((category) => <Link key={category} className={playlist === category && isLibrary ? "is-active" : ""} to={`/projects?playlist=${encodeURIComponent(category)}`}>{category}</Link>)}</nav>
      <nav className="library-secondary" aria-label="More">
        <Link to="/ipod">iPod Player</Link>
        <Link className={pathname === "/experience" ? "is-active" : ""} to="/experience" aria-label="Credits — Professional experience" title="Professional experience">Credits</Link>
        <Link className={pathname === "/about" ? "is-active" : ""} to="/about" aria-label="Artist Info — About Caelan Mason" title="About Caelan Mason">Artist Info</Link>
        <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">Resume ↗</a>
      </nav>
    </aside>
    <div className="library-workspace">
      {isLibrary ? <main className="library-main" data-view={view} style={{ "--scene-accent": projectAccent[selected.slug] } as CSSProperties}>
        <div className="library-canvas-atmosphere" key={selected.slug} aria-hidden="true"><ProjectArtwork index={artworkIndex[selected.slug]} slug={selected.slug} /></div>
        <div className="library-toolbar"><div><span className="library-location">LIBRARY / {playlist || (featured ? "FEATURED" : query ? "SEARCH" : "ALL PROJECTS")}</span><h1>{playlist || (featured ? "Featured" : query ? "Search results" : "Projects")}</h1><span className="library-count">{visible.length} projects</span></div><div className="library-views" role="group" aria-label="Project view">{(["albums", "cover-flow", "songs"] as const).map((option) => <button type="button" key={option} className={view === option ? "is-active" : ""} aria-pressed={view === option} onClick={() => update("view", option)}>{option === "cover-flow" ? "Cover Flow" : option === "songs" ? "Songs" : "Albums"}</button>)}</div></div>
        <div className="library-browser"><div className="library-browser-content">
          {visible.length === 0 && view !== "cover-flow" ? <div className="library-empty"><p>No projects match this search.</p><button type="button" onClick={() => { const next = new URLSearchParams(params); next.delete("q"); next.delete("playlist"); next.delete("featured"); setParams(next); }}>Clear search and filter</button></div> : view === "albums" ? <section className="album-grid" aria-label="Project albums">{visible.map((project) => <Link key={project.slug} to={`/projects/${project.slug}`} className={`album-card ${selected.slug === project.slug ? "is-selected" : ""}`} onClick={() => sessionStorage.setItem("library-project", project.slug)} aria-label={`Open ${project.title} case study`}><div className="album-cover"><ProjectArtwork index={artworkIndex[project.slug]} slug={project.slug} /></div><strong>{project.title}</strong><span>{projectCategories[project.slug]?.slice(0, 2).join(" · ")}</span></Link>)}</section> : view === "songs" ? <div className="songs-scroll"><table className="songs-table"><caption className="sr-only">Portfolio projects</caption><thead><tr><th scope="col">#</th><th scope="col">Project</th><th scope="col">Category</th><th scope="col">Stack</th></tr></thead><tbody>{visible.map((project) => <tr key={project.slug} className={selected.slug === project.slug ? "is-selected" : ""}><td>{String(libraryProjects.indexOf(project) + 1).padStart(2, "0")}</td><td><button type="button" onClick={() => choose(project.slug)} aria-pressed={selected.slug === project.slug}><span className="song-art"><ProjectArtwork index={artworkIndex[project.slug]} slug={project.slug} /></span><strong>{project.title}</strong></button></td><td>{projectCategories[project.slug]?.join(" · ")}</td><td>{project.stack.slice(0, 3).join(" · ")}</td></tr>)}</tbody></table></div> : <CoverFlow selected={requestedSelected} onSelect={choose} onClose={() => update("view", "albums")} />}
        </div>{detail}</div>
      </main> : <LibraryProfiles view={pathname === "/about" ? "about" : "experience"} />}
      <div className="library-status" role="contentinfo"><span>© {new Date().getFullYear()} Caelan Mason</span><nav aria-label="Contact and profiles"><a href="https://github.com/caem366" target="_blank" rel="noopener noreferrer">GitHub</a><a href="https://www.linkedin.com/in/caelan-mason-6a300a344/" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="mailto:caelanmason1@gmail.com">Email</a></nav></div>
    </div>
  </div></div>;
}
