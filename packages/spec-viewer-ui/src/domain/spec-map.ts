// The human navigation map (specs/map.yaml): tabs -> chapters -> sections ->
// specs, each level with a short summary. The Guide view reads it to lead a
// reader from the big picture down to individual spec files.

import type { SpecCatalog, SpecFile } from "./spec-document";

export interface MapTab {
  id: string;
  title: string;
  summary: string;
}

export interface MapTier {
  label: string;
  detail: string;
  /** Chapter the tier links to, if any. */
  chapter: string | undefined;
}

export interface MapEntry {
  /** Path relative to specs/; a trailing "/" stands for a whole folder. */
  path: string;
  /** One or two plain-language sentences on what the spec is about. */
  summary: string | undefined;
  /** Plain-language statements of what the spec decides. */
  rules: string[];
  /** Git blob id of the spec when the summary and rules were written. */
  checked: string | undefined;
}

export interface MapSection {
  title: string;
  summary: string;
  specs: MapEntry[];
}

export type ChapterLayout = "grid" | "timeline";

export interface MapChapter {
  id: string;
  tab: string;
  icon: string;
  layout: ChapterLayout;
  title: string;
  question: string;
  summary: string;
  sections: MapSection[];
}

export interface SpecMap {
  title: string;
  summary: string;
  tabs: MapTab[];
  picture: MapTier[];
  chapters: MapChapter[];
}

type Raw = Record<string, unknown>;

function isRecord(value: unknown): value is Raw {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(record: Raw, key: string, where: string): string {
  const value = record[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${where}: "${key}" must be a non-empty string`);
  }
  return value.trim();
}

function optionalText(record: Raw, key: string): string | undefined {
  const value = record[key];
  return typeof value === "string" && value.trim() !== ""
    ? value.trim()
    : undefined;
}

function list(record: Raw, key: string, where: string): unknown[] {
  const value = record[key];
  if (!Array.isArray(value)) {
    throw new Error(`${where}: "${key}" must be a list`);
  }
  return value;
}

function records(record: Raw, key: string, where: string): Raw[] {
  return list(record, key, where).map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`${where}: ${key}[${String(index)}] must be a mapping`);
    }
    return item;
  });
}

/** A spec entry: a path, or a mapping with a path and optional rules. */
function parseEntry(spec: unknown, where: string): MapEntry {
  if (typeof spec === "string" && spec.trim() !== "") {
    return {
      path: spec.trim(),
      summary: undefined,
      rules: [],
      checked: undefined,
    };
  }
  if (isRecord(spec)) {
    const path = text(spec, "path", where);
    const rules = Array.isArray(spec.rules) ? spec.rules : [];
    return {
      path,
      summary: optionalText(spec, "summary"),
      checked: optionalText(spec, "checked"),
      rules: rules
        .filter((rule): rule is string => typeof rule === "string")
        .map((rule) => rule.trim())
        .filter((rule) => rule !== ""),
    };
  }
  throw new Error(`${where}: specs must be paths or {path, rules}`);
}

/** Checks the parsed YAML and returns a typed map; throws with the location of a problem. */
export function parseSpecMap(raw: unknown): SpecMap {
  if (!isRecord(raw)) throw new Error("map: the file must be a mapping");
  const tabs = records(raw, "tabs", "map").map((tab, index) => ({
    id: text(tab, "id", `tabs[${String(index)}]`),
    title: text(tab, "title", `tabs[${String(index)}]`),
    summary: text(tab, "summary", `tabs[${String(index)}]`),
  }));
  const tabIds = new Set(tabs.map((tab) => tab.id));
  const chapters = records(raw, "chapters", "map").map((chapter, index) => {
    const where = `chapters[${String(index)}]`;
    const id = text(chapter, "id", where);
    const tab = text(chapter, "tab", `chapter ${id}`);
    if (!tabIds.has(tab)) {
      throw new Error(`chapter ${id}: unknown tab "${tab}"`);
    }
    return {
      id,
      tab,
      icon: optionalText(chapter, "icon") ?? "",
      layout:
        optionalText(chapter, "layout") === "timeline"
          ? ("timeline" as const)
          : ("grid" as const),
      title: text(chapter, "title", `chapter ${id}`),
      question: text(chapter, "question", `chapter ${id}`),
      summary: text(chapter, "summary", `chapter ${id}`),
      sections: records(chapter, "sections", `chapter ${id}`).map(
        (section, sectionIndex) => {
          const sectionWhere = `chapter ${id} sections[${String(sectionIndex)}]`;
          return {
            title: text(section, "title", sectionWhere),
            summary: text(section, "summary", sectionWhere),
            specs: list(section, "specs", sectionWhere).map((spec) =>
              parseEntry(spec, sectionWhere),
            ),
          };
        },
      ),
    };
  });
  const picture = (Array.isArray(raw.picture) ? raw.picture : [])
    .filter(isRecord)
    .map((tier, index) => ({
      label: text(tier, "label", `picture[${String(index)}]`),
      detail: optionalText(tier, "detail") ?? "",
      chapter: optionalText(tier, "chapter"),
    }));
  return {
    title: text(raw, "title", "map"),
    summary: text(raw, "summary", "map"),
    tabs,
    picture,
    chapters,
  };
}

/** A spec file as the Guide shows it. */
export interface GuideSpec {
  /** The path as written in the map. */
  entry: string;
  summary: string | undefined;
  rules: string[];
  checked: string | undefined;
  /** The file to open: the entry itself, or the first file of a folder. */
  file: SpecFile | undefined;
  title: string;
  status: string | undefined;
  purpose: string | undefined;
  /** Files the entry covers: 1 for a file, the folder size for a folder. */
  fileCount: number;
}

const STATUS_PATTERN = /^\*\*Status:\*\*\s*(.+)$/mu;
// "## Purpose" or "## Overview": the paragraph that says what a spec is for.
const PURPOSE_HEADING = /^##\s+(?:Purpose|Overview|Summary)\b.*$/imu;

/** The `**Status:**` value of a spec, up to its first sentence or clause. */
export function specStatus(content: string): string | undefined {
  const match = STATUS_PATTERN.exec(content);
  if (!match?.[1]) return undefined;
  const status = match[1].split(/[.(;]/u)[0]?.trim() ?? "";
  return status === "" ? undefined : status;
}

/** Inline markdown reduced to readable text. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/gu, "$1")
    .replace(/[`*_]/gu, "")
    .replace(/\s+/gu, " ")
    .trim();
}

function firstParagraph(lines: string[]): string | undefined {
  const paragraph: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("#")) {
      if (paragraph.length > 0) break;
      continue;
    }
    if (trimmed === "") {
      if (paragraph.length > 0) break;
      continue;
    }
    // Metadata lines (**Status:** ...), quotes, lists, and tables are not prose.
    if (/^(?:\*\*[^*]+:\*\*|>|[-*|]|\d+\.)/u.test(trimmed)) {
      if (paragraph.length > 0) break;
      continue;
    }
    paragraph.push(trimmed);
  }
  return paragraph.length > 0 ? plainText(paragraph.join(" ")) : undefined;
}

/** The first prose paragraph under a Purpose/Overview heading, else under the title. */
export function specPurpose(content: string): string | undefined {
  const lines = content.split("\n");
  const heading = lines.findIndex((line) => PURPOSE_HEADING.test(line));
  if (heading >= 0) {
    const found = firstParagraph(lines.slice(heading + 1));
    if (found) return found;
  }
  return firstParagraph(lines);
}

function filesUnder(catalog: SpecCatalog, entry: string): SpecFile[] {
  if (entry.endsWith("/")) {
    return catalog.files.filter((file) => file.path.startsWith(entry));
  }
  const file = catalog.filesByPath.get(entry);
  return file ? [file] : [];
}

/** Resolves a map entry against the loaded spec files. */
export function guideSpec(catalog: SpecCatalog, mapEntry: MapEntry): GuideSpec {
  const entry = mapEntry.path;
  const files = filesUnder(catalog, entry);
  const file = entry.endsWith("/")
    ? (files.find((candidate) => /readme\.md$/iu.test(candidate.path)) ??
      files[0])
    : files[0];
  return {
    entry,
    summary: mapEntry.summary,
    rules: mapEntry.rules,
    checked: mapEntry.checked,
    file,
    title: file?.title ? plainText(file.title) : entry,
    status: file ? specStatus(file.content) : undefined,
    purpose: file ? specPurpose(file.content) : undefined,
    fileCount: files.length,
  };
}

/** Number of spec files a section or chapter covers. */
export function countFiles(catalog: SpecCatalog, entries: MapEntry[]): number {
  return entries.reduce(
    (total, entry) => total + filesUnder(catalog, entry.path).length,
    0,
  );
}

/** Spec files the map does not place anywhere. */
export function unplacedFiles(catalog: SpecCatalog, map: SpecMap): string[] {
  const entries = map.chapters.flatMap((chapter) =>
    chapter.sections.flatMap((section) =>
      section.specs.map((spec) => spec.path),
    ),
  );
  const exact = new Set(entries.filter((entry) => !entry.endsWith("/")));
  const folders = entries.filter((entry) => entry.endsWith("/"));
  return catalog.files
    .map((file) => file.path)
    .filter(
      (path) =>
        !exact.has(path) && !folders.some((folder) => path.startsWith(folder)),
    );
}

/** Map entries that point at no spec file. */
export function missingEntries(catalog: SpecCatalog, map: SpecMap): string[] {
  return map.chapters
    .flatMap((chapter) =>
      chapter.sections.flatMap((section) =>
        section.specs.map((spec) => spec.path),
      ),
    )
    .filter((entry) => filesUnder(catalog, entry).length === 0);
}
