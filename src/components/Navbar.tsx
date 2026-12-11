import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import "../styles/global-header.css";

type Theme = "light" | "dark";

function getTheme(): Theme {
  const saved = localStorage.getItem("caelan-theme");
  return saved === "light" || saved === "dark" ? saved : "light";
}

export default function Navbar() {
  const [theme, setTheme] = useState<Theme>(getTheme);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("caelan-theme", theme);
  }, [theme]);

  return <header className="global-header">
    <NavLink to="/" className="global-brand" aria-label="Caelan home" onClick={() => setMenuOpen(false)}>CAELAN<span>.</span></NavLink>
    <nav id="global-navigation" className={menuOpen ? "is-open" : ""} aria-label="Global navigation" onClick={() => setMenuOpen(false)}>
      <NavLink to="/projects">Open Full Library <span aria-hidden="true">↗</span></NavLink>
      <NavLink to="/about" aria-label="Artist Info — About Caelan Mason" title="About Caelan Mason">Artist Info</NavLink>
      <NavLink to="/experience" aria-label="Credits — Professional experience" title="Professional experience">Credits</NavLink>
      <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">Resume <span aria-hidden="true">↗</span></a>
    </nav>
    <div className="global-header-actions">
      <button type="button" className="global-menu-toggle" aria-label="Navigation menu" aria-controls="global-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? "×" : "☰"}</button>
      <button type="button" className="global-theme-toggle" onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")} data-analytics-event="theme_toggle" data-analytics-value={theme === "dark" ? "light" : "dark"} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>{theme === "dark" ? "☼" : "◐"}</button>
    </div>
  </header>;
}
