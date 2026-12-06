import { useQueries, useQuery } from "@tanstack/react-query";

import { loadSpecMap } from "../application/load-spec-map";
import { usePorts } from "./ports-context";
import { useSpecRef } from "./ref-context";
import { SPEC_MAP_KEY } from "./use-spec-catalog";

/** Loads the Guide's navigation map for the current branch. */
export function useSpecMap(enabled = true) {
  const { specMap } = usePorts();
  const ref = useSpecRef();
  return useQuery({
    queryKey: [...SPEC_MAP_KEY, ref],
    queryFn: () => loadSpecMap(specMap, ref),
    staleTime: Infinity,
    retry: false,
    enabled,
  });
}

/**
 * Current git blob ids of the given spec paths, for comparing with the
 * version each summary was written from. Missing until loaded or on error.
 */
export function useSpecVersions(paths: string[]): Map<string, string> {
  const { specMap } = usePorts();
  const ref = useSpecRef();
  const results = useQueries({
    queries: paths.map((path) => ({
      queryKey: [...SPEC_MAP_KEY, "version", ref, path],
      queryFn: () => specMap.fileVersion(ref, path),
      staleTime: Infinity,
      retry: false,
    })),
  });
  const versions = new Map<string, string>();
  results.forEach((result, index) => {
    const path = paths[index];
    if (path !== undefined && result.data !== undefined) {
      versions.set(path, result.data);
    }
  });
  return versions;
}
