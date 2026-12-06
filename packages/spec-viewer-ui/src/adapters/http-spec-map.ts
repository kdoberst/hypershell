import { load } from "js-yaml";

import type { RepositoryPort, SpecMapPort } from "../application/ports";

/** Repository path of the navigation map. */
export const SPEC_MAP_PATH = "specs/map.yaml";

/** The id git gives a file's content: SHA-1 of "blob <bytes>\0<content>". */
export async function gitBlobId(content: string): Promise<string> {
  const body = new TextEncoder().encode(content);
  const header = new TextEncoder().encode(`blob ${String(body.length)}\0`);
  const bytes = new Uint8Array(header.length + body.length);
  bytes.set(header);
  bytes.set(body, header.length);
  const digest = await crypto.subtle.digest("SHA-1", bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

/** Reads specs/map.yaml through the repository file API and parses the YAML. */
export function createHttpSpecMap(repository: RepositoryPort): SpecMapPort {
  return {
    async loadMap(ref) {
      const source = await repository.readFile(ref, SPEC_MAP_PATH);
      return load(source);
    },
    async fileVersion(ref, specPath) {
      return gitBlobId(await repository.readFile(ref, `specs/${specPath}`));
    },
  };
}
