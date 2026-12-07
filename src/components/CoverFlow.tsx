import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import ProjectArtwork from "./ProjectArtwork";
import { artworkIndex, libraryProjects, projectCategories } from "../data/library";
import type { Project } from "../data/projects";

export default function CoverFlow({ selected, onSelect, onClose }: { selected: Project; onSelect: (slug: string) => void; onClose: () => void }) {
  const root = useRef<HTMLElement>(null);
  const swipeStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const selectedIndex = libraryProjects.findIndex((project) => project.slug === selected.slug);

  useEffect(() => { root.current?.focus(); }, []);

  function step(direction: -1 | 1) {
    const next = libraryProjects[selectedIndex + direction];
    if (next) onSelect(next.slug);
  }

  return <section ref={root} className="cover-flow" aria-label="Cover Flow project browser" tabIndex={0} onKeyDown={(event) => {
    if (event.key === "Escape") { event.preventDefault(); onClose(); }
    if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && !(event.target instanceof HTMLInputElement)) {
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  }}>
    <header className="cover-flow-header"><span>CAELAN. <small>/ COVER FLOW</small></span><button type="button" onClick={onClose}>Close Cover Flow <span aria-hidden="true">×</span></button></header>

    <div className="cover-flow-stage" onPointerDown={(event) => { swipeStart.current = event.clientX; swiped.current = false; }} onPointerUp={(event) => {
      if (swipeStart.current !== null && Math.abs(event.clientX - swipeStart.current) > 45) {
        swiped.current = true;
        step(event.clientX < swipeStart.current ? 1 : -1);
      }
      swipeStart.current = null;
    }} onPointerCancel={() => { swipeStart.current = null; }}>
      <div className="cover-flow-gallery" aria-label="Project album covers">
        {libraryProjects.map((project, index) => {
          const offset = index - selectedIndex;
          const distance = Math.abs(offset);
          const side = Math.sign(offset);
          const position = distance === 0 ? 50 : 50 + side * (distance === 1 ? 19 : distance === 2 ? 31 : 40);
          return <button type="button" key={project.slug} className={`flow-cover ${offset === 0 ? "is-current" : ""}`} data-offset={Math.max(-3, Math.min(3, offset))} style={{ left: `${position}%`, transform: `translateX(-50%) translateZ(${distance === 0 ? 25 : -distance * 125}px) rotateY(${side * -67}deg) scale(${distance === 0 ? 1 : Math.max(.73, .96 - distance * .055)})`, zIndex: 20 - distance, opacity: distance > 3 ? 0 : 1, pointerEvents: distance > 3 ? "none" : "auto" } as CSSProperties} onClick={() => { if (swiped.current) { swiped.current = false; return; } onSelect(project.slug); }} aria-label={`Select ${project.title}`} aria-current={offset === 0 ? "true" : undefined} aria-hidden={distance > 3} tabIndex={distance > 3 ? -1 : 0}><ProjectArtwork index={artworkIndex[project.slug]} slug={project.slug} /></button>;
        })}
      </div>
    </div>

    <div className="cover-flow-navigation" aria-label="Cover Flow navigation">
      <div className="cover-flow-transport"><button type="button" onClick={() => step(-1)} disabled={selectedIndex === 0} aria-label="Previous project" title="Previous project">◀</button><div className="cover-flow-position"><input type="range" min="0" max={libraryProjects.length - 1} step="1" value={selectedIndex} onChange={(event) => onSelect(libraryProjects[Number(event.currentTarget.value)].slug)} aria-label="Project position" aria-valuetext={`${selectedIndex + 1} of ${libraryProjects.length}: ${selected.title}`} style={{ backgroundSize: `${selectedIndex / (libraryProjects.length - 1) * 100}% 5px, 100% 5px` }} /><div className="cover-flow-ticks" aria-hidden="true">{libraryProjects.map((project) => <i key={project.slug} />)}</div></div><button type="button" onClick={() => step(1)} disabled={selectedIndex === libraryProjects.length - 1} aria-label="Next project" title="Next project">▶</button><output>{String(selectedIndex + 1).padStart(2, "0")} / {String(libraryProjects.length).padStart(2, "0")}</output></div>
    </div>

    <div className="cover-flow-info"><div><strong>{selected.title}</strong><span>{projectCategories[selected.slug]?.slice(0, 2).join(" · ")} · {selected.role}</span><p>{selected.tagline}</p></div><Link viewTransition to={`/projects/${selected.slug}`}>Read Case Study ↗</Link></div>
  </section>;
}
