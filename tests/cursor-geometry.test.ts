import test from "node:test";
import assert from "node:assert/strict";
import { computeSnapTarget, computeLabelPlacement } from "../app/components/motion/cursorGeometry.ts";

test("computeSnapTarget snaps to standard interactive button with clamped magnetic pull", () => {
    const snap = computeSnapTarget(
        { left: 100, top: 200, width: 140, height: 40, borderRadius: 10 },
        { x: 260, y: 220 },
        false,
    );
    assert.ok(snap);
    assert.equal(snap.mode, "snap");
    assert.equal(snap.width, 158);
    assert.equal(snap.height, 50);
    assert.equal(snap.rotate, 0);
    // Center is (170, 220). Pointer x=260 -> (260-170)*0.12 = 10.8 -> clamped to +5
    assert.equal(snap.x, 175);
    assert.equal(snap.y, 220);
});

test("computeSnapTarget returns null for oversized cards or zero-dimension rects", () => {
    assert.equal(
        computeSnapTarget({ left: 0, top: 0, width: 420, height: 80, borderRadius: 12 }, { x: 100, y: 40 }, false),
        null,
    );
    assert.equal(
        computeSnapTarget({ left: 0, top: 0, width: 100, height: 0, borderRadius: 12 }, { x: 50, y: 0 }, false),
        null,
    );
});

test("computeSnapTarget uses compact padding and preserves pill radius", () => {
    const snap = computeSnapTarget(
        { left: 10, top: 10, width: 32, height: 32, borderRadius: 16 },
        { x: 26, y: 26 },
        true,
    );
    assert.ok(snap);
    assert.equal(snap.width, 40);
    assert.equal(snap.height, 40);
    assert.equal(snap.borderRadius, 20);
});

test("computeLabelPlacement flips near right and bottom viewport edges", () => {
    assert.deepEqual(computeLabelPlacement({ x: 500, y: 400 }, { width: 1280, height: 720 }), {
        flipLeft: false,
        flipTop: false,
    });
    assert.deepEqual(computeLabelPlacement({ x: 1200, y: 690 }, { width: 1280, height: 720 }), {
        flipLeft: true,
        flipTop: true,
    });
});
