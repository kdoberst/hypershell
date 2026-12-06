import { createHttpSpecMap, gitBlobId } from "./http-spec-map";

describe("gitBlobId", () => {
  it("matches git hash-object", async () => {
    // printf 'hello\n' | git hash-object --stdin
    expect(await gitBlobId("hello\n")).toBe(
      "ce013625030ba8dba906f756967f9e9ca394464a",
    );
  });
});

describe("createHttpSpecMap", () => {
  it("reads the map and spec files through the repository", async () => {
    const read: string[] = [];
    const specMap = createHttpSpecMap({
      listRefs: () => Promise.resolve({ default: "main", refs: [] }),
      findReferences: () => Promise.resolve([]),
      loadMarkers: () => Promise.resolve([]),
      readFile: (_ref, path) => {
        read.push(path);
        return Promise.resolve(
          path.endsWith(".yaml") ? "title: X\n" : "hello\n",
        );
      },
    });
    expect(await specMap.loadMap("")).toEqual({ title: "X" });
    expect(await specMap.fileVersion("", "platform/a.spec.md")).toBe(
      "ce013625030ba8dba906f756967f9e9ca394464a",
    );
    expect(read).toEqual(["specs/map.yaml", "specs/platform/a.spec.md"]);
  });
});
