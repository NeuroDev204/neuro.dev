import test from "node:test";
import assert from "node:assert/strict";
import { filterAndSortJourney, resolvePillarProjects } from "../app/components/journeyHelpers.ts";
import { translations } from "../app/i18n/translations.ts";

test("filterAndSortJourney sorts descending and ascending without mutating input", () => {
    const items = translations.vi.journey.items;
    const desc = filterAndSortJourney(items, "all", true);
    assert.equal(desc.length, 6);
    assert.equal(desc[0].order, 6);
    assert.equal(desc[1].period, "04/2026 — 07/2026");

    const asc = filterAndSortJourney(items, "all", false);
    assert.equal(asc[0].order, 1);
    assert.equal(asc[5].order, 6);
});

test("filterAndSortJourney filters work track accurately", () => {
    const work = filterAndSortJourney(translations.vi.journey.items, "work", true);
    assert.equal(work.length, 4);
    assert.ok(work.every((item) => item.track === "work"));
});

test("resolvePillarProjects resolves every skill pillar to valid project objects", () => {
    for (const pillar of translations.vi.tech.pillars) {
        const resolved = resolvePillarProjects(translations.vi.projects.items, pillar.projectIds);
        assert.deepEqual(
            resolved.map((p) => p.id),
            [...pillar.projectIds],
        );
    }
});
