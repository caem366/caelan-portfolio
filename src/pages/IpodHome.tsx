import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProjectArtwork from "../components/ProjectArtwork";
import { artworkIndex, libraryProjects, playlists, projectAccent, projectCategories } from "../data/library";
import "../styles/ipod-home.css";

type Page =
  | { kind: "home" | "projects" | "playlists" | "cover-flow" | "project" | "experience" | "about" }
  | { kind: "browser"; label: string; category?: string };
const resumePath = "/resume.pdf";

export default function IpodHome() {
  const navigate = useNavigate();
  const [path, setPath] = useState<Page[]>([{ kind: "home" }]);
  const [cursor, setCursor] = useState(0);
  const [selectedSlug, setSelectedSlug] = useState(() => {
    const saved = sessionStorage.getItem("library-project");
    return libraryProjects.find((project) => project.slug === saved)?.slug ?? libraryProjects[0].slug;
  });
  const drag = useRef<{ angle: number; remainder: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const page = path[path.length - 1];
  const selected = libraryProjects.find((project) => project.slug === selectedSlug) ?? libraryProjects[0];
  const selectedIndex = libraryProjects.indexOf(selected);
  const browserProjects = page.kind === "browser" && page.category
    ? libraryProjects.filter((project) => projectCategories[project.slug]?.includes(page.category!))
    : libraryProjects;
  const menuItems = page.kind === "home" ? ["Projects", "Experience", "About", "Resume"]
    : page.kind === "projects" ? ["Albums", "Cover Flow", "Songs", "Playlists", "All Projects"]
    : page.kind === "playlists" ? [...playlists] : [];
  const pageTitle = page.kind === "browser" ? page.label : page.kind === "cover-flow" ? "Cover Flow"
    : page.kind === "project" ? "Now Playing" : page.kind === "home" ? "Caelan." : page.kind;

  useEffect(() => { sessionStorage.setItem("library-project", selectedSlug); }, [selectedSlug]);
  useEffect(() => {
    const container = page.kind === "browser" ? listRef.current : menuRef.current;
    const row = container?.querySelector<HTMLElement>(".is-selected");
    if (!container || !row) return;
    const top = row.offsetTop - container.offsetTop;
    if (top < container.scrollTop) container.scrollTop = top;
    else if (top + row.offsetHeight > container.scrollTop + container.clientHeight) container.scrollTop = top + row.offsetHeight - container.clientHeight;
  }, [cursor, page.kind, selectedSlug]);

  function chooseProject(slug: string) { setSelectedSlug(slug); }
  function enter(next: Page) {
    if (next.kind === "browser" && next.category) {
      const matches = libraryProjects.filter((project) => projectCategories[project.slug]?.includes(next.category!));
      if (matches.length && !matches.some((project) => project.slug === selectedSlug)) chooseProject(matches[0].slug);
    }
    setPath((current) => [...current, next]);
    setCursor(0);
  }
  function back() {
    if (path.length > 1) { setPath((current) => current.slice(0, -1)); setCursor(0); }
  }
  function move(direction: -1 | 1) {
    if (page.kind === "home") { setSelectedSlug((current) => libraryProjects[(libraryProjects.findIndex((project) => project.slug === current) + direction + libraryProjects.length) % libraryProjects.length].slug); return; }
    if (menuItems.length) { setCursor((current) => (current + direction + menuItems.length) % menuItems.length); return; }
    if (page.kind === "browser" || page.kind === "cover-flow") {
      setSelectedSlug((current) => browserProjects[(browserProjects.findIndex((project) => project.slug === current) + direction + browserProjects.length) % browserProjects.length].slug);
    } else if (page.kind === "experience") setCursor((current) => (current + direction + 2) % 2);
    else if (page.kind === "project") setSelectedSlug((current) => libraryProjects[(libraryProjects.findIndex((project) => project.slug === current) + direction + libraryProjects.length) % libraryProjects.length].slug);
  }
  function activateMenu(index: number) {
    if (page.kind === "home") {
      if (index === 0) enter({ kind: "projects" });
      if (index === 1) enter({ kind: "experience" });
      if (index === 2) enter({ kind: "about" });
      if (index === 3) window.open(resumePath, "_blank", "noopener,noreferrer");
    } else if (page.kind === "projects") {
      if (index === 0) enter({ kind: "browser", label: "Albums" });
      if (index === 1) enter({ kind: "cover-flow" });
      if (index === 2) enter({ kind: "browser", label: "Songs" });
      if (index === 3) enter({ kind: "playlists" });
      if (index === 4) enter({ kind: "browser", label: "All Projects" });
    } else if (page.kind === "playlists") enter({ kind: "browser", label: playlists[index], category: playlists[index] });
  }
  function select() {
    if (menuItems.length) activateMenu(cursor);
    else if (page.kind === "browser" || page.kind === "cover-flow") enter({ kind: "project" });
    else if (page.kind === "project") navigate(`/projects/${selected.slug}`);
    else if (page.kind === "experience" || page.kind === "about") navigate(`/${page.kind}`);
  }
  function pointerAngle(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    return Math.atan2(event.clientY - bounds.top - bounds.height / 2, event.clientX - bounds.left - bounds.width / 2) * 180 / Math.PI;
  }
  function onWheelPointerDown(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as Element).closest("button")) return;
    drag.current = { angle: pointerAngle(event), remainder: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function onWheelPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const next = pointerAngle(event);
    const difference = ((next - drag.current.angle + 540) % 360) - 180;
    drag.current.angle = next;
    drag.current.remainder += difference;
    while (Math.abs(drag.current.remainder) >= 32) {
      const direction = Math.sign(drag.current.remainder) as -1 | 1;
      move(direction);
      drag.current.remainder -= direction * 32;
    }
  }

  return <div className="site-shell player-home" style={{ "--scene-accent": projectAccent[selected.slug] } as CSSProperties}>
    <div className="player-environment-art" aria-hidden="true"><ProjectArtwork index={artworkIndex[selected.slug]} slug={selected.slug} /></div>
    <main className="player-home-stage">
      <div className="player-device-wrap">
        <div className="player-device" tabIndex={0} role="group" aria-label="Interactive portfolio player" onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowRight") { event.preventDefault(); move(1); }
          if (event.key === "ArrowUp" || event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
          if (event.key === "Escape" || event.key === "Backspace") { event.preventDefault(); back(); }
          if (event.key === "Enter" && event.target === event.currentTarget) { event.preventDefault(); select(); }
        }}>
          <div className="player-device-screen" role="region" aria-label="Player display">
            <div className="player-screen-top"><strong>CAELAN.</strong><span>{page.kind === "home" ? selected.title.toUpperCase() : pageTitle.toUpperCase()}</span></div>
            <div className="player-screen-content">
              {menuItems.length ? <><div className="player-screen-heading">{page.kind === "home" ? "Project Library" : page.kind === "projects" ? "Browse Projects" : "Playlists"}</div><div className="player-menu" ref={menuRef}>{menuItems.map((item, index) => <button type="button" className={cursor === index ? "is-selected" : ""} key={item} onClick={() => { setCursor(index); activateMenu(index); }}><span>{item}</span><span aria-hidden="true">{item === "Resume" ? "↗" : "›"}</span></button>)}</div></>
                : page.kind === "browser" ? <div className="player-project-list" ref={listRef}>{browserProjects.map((project) => <button type="button" key={project.slug} className={project.slug === selectedSlug ? "is-selected" : ""} onClick={() => { chooseProject(project.slug); enter({ kind: "project" }); }}><span className="player-list-art"><ProjectArtwork index={artworkIndex[project.slug]} slug={project.slug} /></span><span>{project.title}</span><span aria-hidden="true">›</span></button>)}</div>
                : page.kind === "cover-flow" ? <div className="device-cover-flow"><div className="device-cover-stage">{libraryProjects.map((project) => { const offset = libraryProjects.indexOf(project) - selectedIndex; return <button type="button" key={project.slug} className={offset === 0 ? "is-current" : ""} style={{ transform:`translateX(calc(-50% + ${offset * 54}%)) translateZ(${offset === 0 ? 65 : -Math.abs(offset) * 40}px) rotateY(${offset < 0 ? 52 : offset > 0 ? -52 : 0}deg)`, zIndex:10 - Math.abs(offset), opacity:Math.abs(offset) > 2 ? 0 : 1, pointerEvents:Math.abs(offset) > 2 ? "none" : "auto" }} onClick={() => chooseProject(project.slug)} aria-label={`Select ${project.title}`} tabIndex={Math.abs(offset) > 2 ? -1 : 0}><ProjectArtwork index={artworkIndex[project.slug]} slug={project.slug} /></button>; })}</div><strong>{selected.title}</strong><span>{projectCategories[selected.slug]?.slice(0, 2).join(" · ")}</span></div>
                : page.kind === "project" ? <div className="player-project-screen"><span className="player-project-art"><ProjectArtwork index={artworkIndex[selected.slug]} slug={selected.slug} /></span><strong>{selected.title}</strong><span>{projectCategories[selected.slug]?.slice(0, 2).join(" · ")}</span><Link to={`/projects/${selected.slug}`}>Read Case Study ↗</Link></div>
                : page.kind === "experience" ? <div className="player-text-screen"><h2>Experience</h2><button type="button" className={cursor === 0 ? "is-selected" : ""} onClick={() => navigate("/experience")}><span>First Canadian Title</span><strong>Robotic Process Automation (RPA) Intern</strong></button><button type="button" className={cursor === 1 ? "is-selected" : ""} onClick={() => navigate("/experience")}><span>First Canadian Title</span><strong>Application Developer Intern</strong></button><Link to="/experience">View experience ↗</Link></div>
                : <div className="player-text-screen"><h2>About</h2><p>Caelan Mason</p><strong>Product, software, AI, automation, data, and design.</strong><Link to="/about">Read more ↗</Link></div>}
            </div>
            <div className="player-screen-bottom">{page.kind === "home" ? "SELECT TO EXPLORE" : `${String(selectedIndex + 1).padStart(2, "0")} / ${String(libraryProjects.length).padStart(2, "0")}`}</div>
          </div>
          <div className="player-wheel" onPointerDown={onWheelPointerDown} onPointerMove={onWheelPointerMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
            <button type="button" className="wheel-menu" onClick={back} aria-label="Menu: go back">MENU</button>
            <button type="button" className="wheel-previous" onClick={() => move(-1)} aria-label="Previous menu item or project">‹‹</button>
            <button type="button" className="wheel-next" onClick={() => move(1)} aria-label="Next menu item or project">››</button>
            <button type="button" className="wheel-open" onClick={select} aria-label="Open selected item">OPEN</button>
            <button type="button" className="wheel-select" onClick={select} aria-label="Select current item"><span className="sr-only">Select</span></button>
          </div>
          <p className="player-device-mark">CAELAN.</p>
        </div>
        <p className="player-hint">Drag the wheel or use ↑ ↓ · Press center to select</p>
      </div>
      <section className="player-feature" aria-label="Featured project">
        <div className="player-feature-art" key={selected.slug}>
          <div className="player-feature-artwork"><ProjectArtwork index={artworkIndex[selected.slug]} slug={selected.slug} /></div>
          <span className="player-feature-art-caption">CAELAN MASON <span>{String(selectedIndex + 1).padStart(2, "0")} / {String(libraryProjects.length).padStart(2, "0")}</span></span>
        </div>
        <div className="player-feature-copy">
          <p className="player-feature-index">THE COLLECTION <span>·</span> {String(selectedIndex + 1).padStart(2, "0")} / {String(libraryProjects.length).padStart(2, "0")}</p>
          <h1>{selected.title}</h1>
          <p className="player-feature-role">{projectCategories[selected.slug]?.slice(0, 2).join(" · ")} · {selected.role}</p>
          <p className="player-feature-description">{selected.tagline}</p>
          <div className="player-feature-actions"><Link className="button-primary" viewTransition to={`/projects/${selected.slug}`}>Read Case Study <span aria-hidden="true">↗</span></Link><Link className="button-secondary" to={`/projects?view=cover-flow&project=${selected.slug}`}>Browse Cover Flow <span aria-hidden="true">↗</span></Link></div>
        </div>
      </section>
    </main>
    <span className="sr-only" aria-live="polite">{pageTitle}. {selected.title} selected.</span>
  </div>;
}
