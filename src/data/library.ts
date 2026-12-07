import { projects } from "./projects";

export const playbackSlugs = [
  "whoosh",
  "burnout-app",
  "clinical-trial-tracker",
  "used-car-price-prediction",
  "flow",
  "mood-music-app",
  "vinylhub",
  "ai-ocr-form",
] as const;

export const libraryProjects = playbackSlugs.map((slug) => {
  const project = projects.find((item) => item.slug === slug);
  if (!project) throw new Error(`Missing library project: ${slug}`);
  return project;
});

export const playlists = ["Product", "Engineering", "AI / ML", "Automation", "Data", "UX + Design", "Experiments"] as const;

export const projectCategories: Record<string, string[]> = {
  whoosh: ["Product", "Engineering", "UX + Design"],
  "burnout-app": ["Product", "UX + Design"],
  "clinical-trial-tracker": ["Product", "Engineering", "Data"],
  "used-car-price-prediction": ["AI / ML", "Data"],
  flow: ["Product", "AI / ML", "UX + Design", "Experiments"],
  "mood-music-app": ["Engineering", "AI / ML"],
  vinylhub: ["Engineering", "UX + Design"],
  "ai-ocr-form": ["Engineering", "AI / ML", "Automation"],
};

// Match each existing CSS illustration to its project instead of the data array's position.
export const artworkIndex: Record<string, number> = {
  flow: 0,
  "burnout-app": 0,
  "ai-ocr-form": 1,
  "used-car-price-prediction": 2,
  vinylhub: 3,
  "clinical-trial-tracker": 4,
  whoosh: 5,
  "mood-music-app": 6,
};

export const projectAccent: Record<string, string> = {
  whoosh: "#f17869",
  "burnout-app": "#edac5c",
  "clinical-trial-tracker": "#67c8bf",
  "used-car-price-prediction": "#d98455",
  flow: "#70cba8",
  "mood-music-app": "#bd79d8",
  vinylhub: "#b87376",
  "ai-ocr-form": "#72bce6",
};

if (new Set(playbackSlugs).size !== projects.length || projects.some((project) => !projectCategories[project.slug] || artworkIndex[project.slug] === undefined || !projectAccent[project.slug])) {
  throw new Error("Library metadata must cover every project exactly once");
}

export function adjacentProject(slug: string, direction: -1 | 1) {
  return libraryProjects[libraryProjects.findIndex((project) => project.slug === slug) + direction];
}
