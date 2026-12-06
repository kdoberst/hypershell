import { parseSpecMap, type SpecMap } from "../domain/spec-map";
import type { RefName, SpecMapPort } from "./ports";

/** Loads specs/map.yaml of `ref` and checks its shape. */
export async function loadSpecMap(
  specMap: SpecMapPort,
  ref: RefName,
): Promise<SpecMap> {
  return parseSpecMap(await specMap.loadMap(ref));
}
