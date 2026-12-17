import test from "node:test";
import assert from "node:assert/strict";
import { buildContactPayload } from "../app/components/contactPayload.ts";

test("buildContactPayload maps projectType and timeline to canonical English values with no budget key", () => {
    const payload = buildContactPayload({
        name: "  Nguyen Van A ",
        email: " a@example.com ",
        projectTypeIndex: 0,
        timelineIndex: 0,
        message: " Need a bilingual site ",
    });

    assert.deepEqual(Object.keys(payload), ["name", "email", "projectType", "timeline", "message"]);
    assert.equal(payload.name, "Nguyen Van A");
    assert.equal(payload.email, "a@example.com");
    assert.equal(payload.projectType, "Business Website");
    assert.equal(payload.timeline, "ASAP");
    assert.equal(payload.message, "Need a bilingual site");
    assert.equal("budget" in payload, false);
});

test("buildContactPayload handles Cloud / DevOps, null timeline, and out-of-range index", () => {
    const payload = buildContactPayload({
        name: "Client",
        email: "c@example.com",
        projectTypeIndex: 3,
        timelineIndex: null,
        message: "AWS setup",
    });
    assert.equal(payload.projectType, "Cloud / DevOps");
    assert.equal(payload.timeline, "Not specified");

    const fallback = buildContactPayload({
        name: "Client",
        email: "c@example.com",
        projectTypeIndex: 99,
        timelineIndex: 99,
        message: "Hi",
    });
    assert.equal(fallback.projectType, "Business Website");
    assert.equal(fallback.timeline, "Not specified");
});
