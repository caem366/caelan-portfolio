import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import ProjectArtwork from "./ProjectArtwork";
import PlayerProgress from "./PlayerProgress";
import { adjacentProject, artworkIndex, projectCategories } from "../data/library";
import type { Project } from "../data/projects";
import "../styles/case-player.css";

type Chapter = { id: string; label: string };
type QueueTab = "up-next" | "history" | "chapters";
const selectors: Record<string, string> = {
  whoosh: ".whoosh-case-study > section",
  "burnout-app": ".time-evidence-case > section:not(.time-case-hero):not(.time-overview)",
  flow: ".flow-case-study > section",
  "mood-music-app": ".mood-case-study > section",
};

export default function CaseStudyPlayer({ project, storyRef, tracklistTarget, readingMode, onReadingModeChange, onChaptersChange }: { project: Project; storyRef: React.RefObject<HTMLDivElement | null>; tracklistTarget: HTMLDivElement | null; readingMode: "booklet" | "lyrics"; onReadingModeChange: (mode: "booklet" | "lyrics") => void; onChaptersChange: (count: number) => void }) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [chapterPositions, setChapterPositions] = useState<number[]>([]);
  const [visited, setVisited] = useState<number[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [queueTab, setQueueTab] = useState<QueueTab>("up-next");
  const [tracklistOpen, setTracklistOpen] = useState(false);
  const sections = useRef<HTMLElement[]>([]);
  const compactExpandRef = useRef<HTMLButtonElement>(null);
  const compactQueueRef = useRef<HTMLButtonElement>(null);
  const expandedQueueRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const queueRef = useRef<HTMLDivElement>(null);
  const wasExpanded = useRef(false);
  const nextProject = adjacentProject(project.slug, 1);
  const previousProject = adjacentProject(project.slug, -1);

  useEffect(() => {
    const root = storyRef.current;
    if (!root) return;
    const found = Array.from(root.querySelectorAll<HTMLElement>(selectors[project.slug] ?? ".generic-case-study [data-chapter]"));
    sections.current = found;
    onChaptersChange(found.length);
    setChapters(found.map((section, index) => {
      const heading = section.querySelector(":scope > .eyebrow, :scope > .flow-section-label, :scope > span, :scope > div > span, :scope > h2, :scope > div > h2");
      const label = section.dataset.chapterLabel ?? heading?.textContent?.replace(/^\s*\d+\s*[\s/·.-]*/, "").trim() ?? `Section ${index + 1}`;
      const id = section.id || `chapter-${project.slug}-${index + 1}`;
      section.id = id;
      return { id, label };
    }));
    setActive(0); setProgress(0); setVisited([]); setExpanded(false); setQueueOpen(false);
    const openHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = found.find((section) => section.id === id);
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant", block: "start" }));
    };
    openHash();
    window.addEventListener("hashchange", openHash);
    window.addEventListener("popstate", openHash);
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const start = root.getBoundingClientRect().top + window.scrollY;
        const end = Math.max(start + 1, start + root.offsetHeight - window.innerHeight);
        const positions = found.map((section) => Math.max(0, Math.min(100, (section.getBoundingClientRect().top + window.scrollY - start) / (end - start) * 100)));
        setChapterPositions((current) => current.length === positions.length && current.every((value, index) => Math.abs(value - positions[index]) < .1) ? current : positions);
        const ratio = Math.max(0, Math.min(1, (window.scrollY - start) / (end - start)));
        setProgress(ratio);
        let index = 0;
        found.forEach((section, position) => { if (section.getBoundingClientRect().top <= window.innerHeight * .58) index = position; });
        if (found.length && ratio >= .995) index = found.length - 1;
        if (found.length) { setActive(index); if (window.scrollY >= start) setVisited((current) => current.includes(index) ? current : [...current, index]); }
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(root, { box: "border-box" });
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("scroll", measure); window.removeEventListener("resize", measure); window.removeEventListener("hashchange", openHash); window.removeEventListener("popstate", openHash); };
  }, [project.slug, storyRef, onChaptersChange]);

  useEffect(() => {
    sections.current.forEach((section, index) => {
      section.classList.toggle("is-reading", index === active);
      section.classList.toggle("is-read", index < active);
    });
  }, [active, chapters]);

  useEffect(() => {
    if (expanded) { wasExpanded.current = true; closeRef.current?.focus(); }
    else if (wasExpanded.current) { compactExpandRef.current?.focus(); wasExpanded.current = false; }
  }, [expanded]);
  useEffect(() => {
    if (!queueOpen) return;
    queueRef.current?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')?.focus();
    const onPointer = (event: PointerEvent) => { if (!(event.target as Element).closest(".case-queue-wrap")) setQueueOpen(false); };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.stopPropagation(); setQueueOpen(false); (expanded ? expandedQueueRef : compactQueueRef).current?.focus(); }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onPointer); document.removeEventListener("keydown", onKey); };
  }, [queueOpen, expanded]);
  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !queueOpen) { setExpanded(false); compactExpandRef.current?.focus(); }
      if (event.key === "Tab") {
        const focusable = Array.from(document.querySelectorAll<HTMLElement>(".case-window button:not(:disabled), .case-window a, .case-window input"));
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [expanded, queueOpen]);

  function jump(index: number) {
    const section = sections.current[index];
    if (!section) return;
    section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    window.history.pushState(null, "", `#${section.id}`);
    setActive(index);
    setVisited((current) => current.includes(index) ? current : [...current, index]);
    setQueueOpen(false);
    if (window.matchMedia("(max-width: 700px)").matches) setTracklistOpen(false);
  }
  function seek(percent: number) {
    const root = storyRef.current;
    if (!root) return;
    const start = root.getBoundingClientRect().top + window.scrollY;
    const end = Math.max(start + 1, start + root.offsetHeight - window.innerHeight);
    window.scrollTo({ top: start + percent / 100 * (end - start), behavior: "instant" });
    setProgress(percent / 100);
  }

  const current = chapters[active]?.label ?? "Project overview";
  const trackCounter = `${String(active + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")}`;
  const queueItems = queueTab === "up-next" ? chapters.map((_, index) => index).filter((index) => index > active) : queueTab === "history" ? [...visited].reverse().filter((index) => index !== active) : chapters.map((_, index) => index);
  function queue(isExpanded: boolean) {
    return <div className="case-queue-wrap">
      <button ref={isExpanded ? expandedQueueRef : compactQueueRef} type="button" className="case-icon-button" aria-label="Open chapter queue" aria-expanded={queueOpen} title="Up Next, History, and Chapters" onClick={() => { setQueueOpen(!queueOpen); setQueueTab("up-next"); }}>☷</button>
      {queueOpen && (isExpanded || !expanded) && <div ref={queueRef} className="case-queue" role="dialog" aria-label="Chapter queue">
        <div className="case-queue-tabs" role="tablist" aria-label="Chapter lists" onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const tabs: QueueTab[] = ["up-next", "history", "chapters"];
          const next = (tabs.indexOf(queueTab) + (event.key === "ArrowRight" ? 1 : 2)) % 3;
          setQueueTab(tabs[next]);
          queueRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
        }}>{(["up-next", "history", "chapters"] as QueueTab[]).map((tab) => <button key={tab} type="button" role="tab" aria-selected={queueTab === tab} onClick={() => setQueueTab(tab)}>{tab === "up-next" ? "Up Next" : tab === "history" ? "History" : "Chapters"}</button>)}</div>
        <div className="case-queue-list" role="tabpanel" aria-label={queueTab === "up-next" ? "Up Next" : queueTab === "history" ? "History" : "Chapters"}>{queueItems.length ? queueItems.map((index) => <button key={chapters[index].id} type="button" className={index === active ? "is-active" : ""} onClick={() => jump(index)}><span>{String(index + 1).padStart(2, "0")}</span><strong>{chapters[index].label}</strong></button>) : <p>{queueTab === "up-next" ? "You're at the last chapter." : "No earlier chapters visited yet."}</p>}</div>
      </div>}
    </div>;
  }
  function controls(isExpanded: boolean) {
    return <div className="case-controls">
      <button className="case-mode-button" type="button" onClick={() => onReadingModeChange(readingMode === "booklet" ? "lyrics" : "booklet")} aria-label={`Switch to ${readingMode === "booklet" ? "Lyrics" : "Booklet"} Mode`} title={`Switch to ${readingMode === "booklet" ? "Lyrics" : "Booklet"} Mode`}>{readingMode === "booklet" ? "Lyrics" : "Booklet"}</button>
      {chapters.length > 1 && <button className="case-icon-button" type="button" onClick={() => jump(active - 1)} disabled={active === 0} aria-label="Previous chapter" title="Previous chapter">◀◀</button>}
      {chapters.length > 1 && <button className="case-icon-button" type="button" onClick={() => jump(active + 1)} disabled={active === chapters.length - 1} aria-label="Next chapter" title="Next chapter">▶▶</button>}
      {chapters.length > 1 && queue(isExpanded)}
      {isExpanded ? <button ref={closeRef} className="case-icon-button" type="button" onClick={() => { setQueueOpen(false); setExpanded(false); compactExpandRef.current?.focus(); }} aria-label="Minimize Now Reading" title="Minimize">▣</button> : <button ref={compactExpandRef} className="case-icon-button" type="button" onClick={() => { setQueueOpen(false); setExpanded(true); }} aria-label="Expand Now Reading" title="Expand">⛶</button>}
    </div>;
  }

  return <aside className="case-player" aria-label="Now Reading">
    <div className="case-compact"><div className="case-compact-art"><ProjectArtwork index={artworkIndex[project.slug]} slug={project.slug} /></div><div className="case-compact-main"><p className="case-status">NOW READING</p><strong className="case-title">{project.title}</strong><span className="case-current"><span className="case-track-counter">{trackCounter}</span>{current}</span><PlayerProgress progress={progress} onSeek={seek} chapterPositions={chapterPositions} label="Reading progress; seek through case study" /></div>{controls(false)}</div>
    <div className="case-project-links"><Link to="/projects">← Back to Library</Link><div>{previousProject && <Link to={`/projects/${previousProject.slug}`}>Previous project</Link>}{nextProject && <Link to={`/projects/${nextProject.slug}`}>Next project →</Link>}</div></div>
    {expanded && <div className="case-window-backdrop" onPointerDown={(event) => { if (event.target === event.currentTarget) { setQueueOpen(false); setExpanded(false); compactExpandRef.current?.focus(); } }}><div className="case-window" role="dialog" aria-modal="true" aria-label={`${project.title} Now Reading player`}>
      <div className="case-window-titlebar"><span className="case-window-lights" aria-hidden="true"><i/><i/><i/></span><strong>Now Reading</strong><button type="button" onClick={() => { setQueueOpen(false); setExpanded(false); compactExpandRef.current?.focus(); }} aria-label="Close Now Reading window">×</button></div>
      <div className="case-window-art"><ProjectArtwork index={artworkIndex[project.slug]} slug={project.slug} /></div>
      <div className="case-window-meta"><span>NOW READING · {projectCategories[project.slug]?.slice(0, 2).join(" / ")}</span><h2>{project.title}</h2><p>{project.role} · Track {trackCounter} · {current}</p></div>
      <div className="case-window-transport"><PlayerProgress progress={progress} onSeek={seek} chapterPositions={chapterPositions} label="Reading progress; seek through case study" />{controls(true)}</div>
    </div></div>}
    {tracklistTarget && chapters.length > 0 && createPortal(<section className="case-tracklist" aria-label={`${project.title} chapter tracklist`}>
      <div className="case-tracklist-heading"><div><p>ALBUM TRACKLIST</p><h2>{chapters.length === 1 ? "Project chapter" : "Explore the chapters"}</h2></div><span>{String(chapters.length).padStart(2, "0")} {chapters.length === 1 ? "track" : "tracks"}</span><button type="button" aria-expanded={tracklistOpen} aria-controls="case-tracklist-tracks" onClick={() => setTracklistOpen((open) => !open)}>{tracklistOpen ? "Hide tracks" : "Show tracks"}</button></div>
      <ol id="case-tracklist-tracks" className="case-tracklist-tracks" hidden={!tracklistOpen}>{chapters.map((chapter, index) => <li key={chapter.id}><button type="button" className={index === active ? "is-active" : visited.includes(index) ? "is-visited" : ""} aria-current={index === active ? "location" : undefined} onClick={() => jump(index)}><span className="case-track-number">{String(index + 1).padStart(2, "0")}</span><span className="case-track-name">{chapter.label}</span><span className="case-track-state" aria-hidden="true">{index === active ? "NOW" : visited.includes(index) ? "✓" : ""}</span></button></li>)}</ol>
    </section>, tracklistTarget)}
  </aside>;
}
