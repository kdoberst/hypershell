import { buildCatalog, type SpecFile } from "./spec-document";
import {
  countFiles,
  guideSpec,
  type MapEntry,
  missingEntries,
  parseSpecMap,
  plainText,
  specPurpose,
  specStatus,
  unplacedFiles,
} from "./spec-map";

function entry(path: string): MapEntry {
  return { path, summary: undefined, rules: [], checked: undefined };
}

function file(path: string, content: string): SpecFile {
  const title = /^# (.+)$/mu.exec(content)?.[1] ?? "";
  return { path, title, content, nodes: [], sections: [] };
}

const RAW = {
  title: "HyperShell",
  summary: "Runs gateways.",
  tabs: [{ id: "product", title: "The product", summary: "What it does." }],
  picture: [
    { label: "Cloud Hub", detail: "The API", chapter: "gw" },
    { label: "Clusters" },
    "ignored",
  ],
  chapters: [
    {
      id: "gw",
      tab: "product",
      icon: "gateway",
      layout: "timeline",
      title: "Gateways",
      question: "What happens?",
      summary: "Lifecycle.",
      sections: [
        {
          title: "Create",
          summary: "Ask for one.",
          specs: [
            { path: "platform/a.spec.md", rules: ["Rotates.", " ", 4] },
            {
              path: "platform/b.spec.md",
              summary: " Short. ",
              checked: "abc",
            },
            "patterns/",
            "platform/gone.spec.md",
          ],
        },
      ],
    },
    {
      id: "plain",
      tab: "product",
      title: "Plain",
      question: "Q?",
      summary: "S.",
      sections: [],
    },
  ],
};

const catalog = buildCatalog([
  file(
    "platform/a.spec.md",
    "# Spec **A**\n\n**Status:** Active (since May). More.\n\n## Purpose\n\nThe [first](x.md) purpose\nline two.\n\nSecond paragraph.\n",
  ),
  file("patterns/README.md", "# Patterns\n\nThe library.\n"),
  file("patterns/table.md", "# Table\n"),
  file("platform/stray.spec.md", "# Stray\n"),
]);

describe("parseSpecMap", () => {
  it("reads tabs, picture, chapters, and defaults", () => {
    const map = parseSpecMap(RAW);
    expect(map.tabs).toHaveLength(1);
    expect(map.picture).toEqual([
      { label: "Cloud Hub", detail: "The API", chapter: "gw" },
      { label: "Clusters", detail: "", chapter: undefined },
    ]);
    expect(map.chapters[0]?.layout).toBe("timeline");
    expect(map.chapters[1]).toMatchObject({ icon: "", layout: "grid" });
    expect(map.chapters[0]?.sections[0]?.specs[0]).toEqual({
      path: "platform/a.spec.md",
      summary: undefined,
      rules: ["Rotates."],
      checked: undefined,
    });
    expect(map.chapters[0]?.sections[0]?.specs[1]).toEqual({
      path: "platform/b.spec.md",
      summary: "Short.",
      rules: [],
      checked: "abc",
    });
  });

  it("names the place of a problem", () => {
    expect(() => parseSpecMap(null)).toThrow("must be a mapping");
    expect(() => parseSpecMap({ ...RAW, tabs: "x" })).toThrow(
      '"tabs" must be a list',
    );
    expect(() => parseSpecMap({ ...RAW, tabs: ["x"] })).toThrow(
      "tabs[0] must be a mapping",
    );
    expect(() => parseSpecMap({ ...RAW, title: " " })).toThrow(
      'map: "title" must be a non-empty string',
    );
    expect(() =>
      parseSpecMap({
        ...RAW,
        chapters: [{ ...RAW.chapters[0], tab: "nope" }],
      }),
    ).toThrow('chapter gw: unknown tab "nope"');
    expect(() =>
      parseSpecMap({
        ...RAW,
        chapters: [
          {
            ...RAW.chapters[1],
            sections: [{ title: "T", summary: "S", specs: [3] }],
          },
        ],
      }),
    ).toThrow("specs must be paths or {path, rules}");
  });
});

describe("spec text helpers", () => {
  it("reads the status up to its first clause", () => {
    expect(specStatus("**Status:** Active (since May)")).toBe("Active");
    expect(specStatus("**Status:** Draft")).toBe("Draft");
    expect(specStatus("**Status:** (none)")).toBeUndefined();
    expect(specStatus("no status")).toBeUndefined();
  });

  it("finds the purpose paragraph, else the first prose paragraph", () => {
    const a = catalog.filesByPath.get("platform/a.spec.md");
    expect(specPurpose(a?.content ?? "")).toBe("The first purpose line two.");
    expect(specPurpose("# T\n\n**Date:** x\n- item\n\nIntro text.\n")).toBe(
      "Intro text.",
    );
    expect(specPurpose("# T\n\n## Purpose\n\n## Next\n\nLater.\n")).toBe(
      "Later.",
    );
    expect(specPurpose("# Only a title\n")).toBeUndefined();
    expect(plainText("`code` and **bold**")).toBe("code and bold");
  });
});

describe("joining the map with the catalog", () => {
  const map = parseSpecMap(RAW);

  it("resolves files and folders", () => {
    expect(guideSpec(catalog, entry("platform/a.spec.md"))).toMatchObject({
      title: "Spec A",
      status: "Active",
      purpose: "The first purpose line two.",
      fileCount: 1,
    });
    const folder = guideSpec(catalog, entry("patterns/"));
    expect(folder.file?.path).toBe("patterns/README.md");
    expect(folder.fileCount).toBe(2);
    expect(guideSpec(catalog, entry("platform/gone.spec.md"))).toMatchObject({
      title: "platform/gone.spec.md",
      file: undefined,
      fileCount: 0,
    });
  });

  it("counts, and finds unplaced files and missing entries", () => {
    expect(countFiles(catalog, map.chapters[0]?.sections[0]?.specs ?? [])).toBe(
      3,
    );
    expect(unplacedFiles(catalog, map)).toEqual(["platform/stray.spec.md"]);
    expect(missingEntries(catalog, map)).toEqual([
      "platform/b.spec.md",
      "platform/gone.spec.md",
    ]);
  });
});
