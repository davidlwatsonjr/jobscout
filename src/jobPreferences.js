const HIGH_VALUE_TERMS = [
  "ai consultant",
  "artificial intelligence consultant",
  "generative ai",
  "genai",
  "ai transformation",
  "ai solutions architect",
  "solutions architect",
  "enterprise architect",
  "software architect",
  "engineering manager",
  "director of engineering",
  "principal engineer",
  "staff engineer",
  "fractional cto",
  "technical advisor",
  "professional services",
  "forward deployed",
];

const SIDE_GIG_TERMS = [
  "contract",
  "consultant",
  "consulting",
  "fractional",
  "part time",
  "project based",
  "1099",
];

const normalizeText = (value) =>
  (value || "")
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const phrases = (value) => [...new Set(value.split(",").map(normalizeText).filter(Boolean))];
const matches = (text, term) => ` ${text} `.includes(` ${term} `);

export const defaultPreferences = {
  sort: "relevance",
  search: "",
  relevance: HIGH_VALUE_TERMS.join(", "),
  sideGigs: SIDE_GIG_TERMS.join(", "),
  jobicy: "engineering",
  himalayas: "engineering manager, solutions architect, ai consultant, principal engineer",
  adzuna: "engineering manager, solutions architect, ai consultant, principal engineer",
  braintrustEngineering: true,
  remoteScope: true,
};

export const savedJobSections = [
  { id: "priority", label: "High Priority Jobs", matches: (job) => job.isHighPriority && job.interested !== false, defaultExpanded: true },
  { id: "applied", label: "Applied Jobs", matches: (job) => job.applied && job.interested !== false },
  { id: "uninterested", label: "Uninterested Jobs", matches: (job) => job.interested === false, afterMain: true },
];

export const hasSavedStatus = (job) =>
  savedJobSections.some((section) => section.matches(job));

const timestamp = (job) => Date.parse(job.publishedAt ?? job.createdDate) || 0;

function ranking(title, searchable, titleTerms, gigTerms) {
  const titleMatches = titleTerms.filter(term => matches(title, term));
  const otherMatches = titleTerms.filter(term => !matches(title, term) && matches(searchable, term));
  const sideGigMatches = gigTerms.filter(term => matches(searchable, term));
  return { score: titleMatches.length * 8 + otherMatches.length * 3 + sideGigMatches.length * 4,
    titleMatches, otherMatches, sideGigMatches };
}
const searchableText = job => normalizeText([job.title, job.description, job.employmentType, job.seniority, job.category].join(" "));

export function jobRanking(job, preferences = defaultPreferences) {
  return ranking(normalizeText(job.title), searchableText(job), phrases(preferences.relevance), phrases(preferences.sideGigs));
}

export function selectJobs(jobs, preferences, { includeSaved = false } = {}) {
  const titleTerms = phrases(preferences.relevance);
  const gigTerms = phrases(preferences.sideGigs);
  const generalTerms = phrases(preferences.search);
  const sourceTerms = {
    Jobicy: phrases(preferences.jobicy),
    Himalayas: phrases(preferences.himalayas),
    Adzuna: phrases(preferences.adzuna),
  };
  const engineering = /\b(engineer\w*|software|developer|architect|devops|technical|programmer)\b/;
  const us = /\b(us|usa|united states|worldwide|global|north america|americas)\b/;
  return jobs.flatMap((job) => {
    const title = normalizeText(job.title);
    const searchable = searchableText(job);
    if (!(includeSaved && hasSavedStatus(job))) {
      const allFields = normalizeText([searchable, job.company, job.location, job.source].join(" "));
      const query = sourceTerms[job.source];
      if (generalTerms.length && !generalTerms.every((term) => matches(allFields, term))) return [];
      if (query?.length && !query.some((term) => matches(searchable, term))) return [];
      const braintrust = job.source === "Braintrust" || job.fullLink?.includes("app.usebraintrust.com/");
      if (preferences.braintrustEngineering && braintrust && !engineering.test(searchable)) return [];
      if (preferences.remoteScope) {
        if (job.source === "Adzuna" && !matches(allFields, "remote")) return [];
        if (["Jobicy", "Himalayas"].includes(job.source) && job.location && !us.test(normalizeText(job.location))) return [];
      }
    }
    const { score } = ranking(title, searchable, titleTerms, gigTerms);
    return [{ job, score }];
  }).sort((a, b) =>
    (preferences.sort === "relevance" ? b.score - a.score : 0) ||
    timestamp(b.job) - timestamp(a.job)
  ).map(({ job }) => job);
}
