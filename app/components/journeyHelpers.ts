import type { JourneyTrack, ProjectId } from "../i18n/translations";

export type JourneyFilter = "all" | JourneyTrack;

export function filterAndSortJourney<T extends { readonly track: JourneyTrack; readonly order: number }>(
    items: readonly T[],
    filter: JourneyFilter,
    descending: boolean,
): T[] {
    const filtered = filter === "all" ? [...items] : items.filter((item) => item.track === filter);
    return filtered.sort((a, b) => (descending ? b.order - a.order : a.order - b.order));
}

export function resolvePillarProjects<T extends { readonly id: ProjectId }>(
    allProjects: readonly T[],
    projectIds: readonly ProjectId[],
): T[] {
    const byId = new Map(allProjects.map((p) => [p.id, p]));
    return projectIds
        .map((id) => byId.get(id))
        .filter((p): p is T => p !== undefined);
}
