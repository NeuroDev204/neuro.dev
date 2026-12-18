import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parseStoredTheme, parseStoredLanguage } from "../app/lib/storageParsers.ts";
import { translations } from "../app/i18n/translations.ts";

test("parseStoredTheme defaults to light and accepts only light|dark", () => {
    assert.equal(parseStoredTheme("dark"), "dark");
    assert.equal(parseStoredTheme("light"), "light");
    assert.equal(parseStoredTheme(null), "light");
    assert.equal(parseStoredTheme("bogus"), "light");
});

test("parseStoredLanguage defaults to vi and accepts only vi|en", () => {
    assert.equal(parseStoredLanguage("en"), "en");
    assert.equal(parseStoredLanguage("vi"), "vi");
    assert.equal(parseStoredLanguage(null), "vi");
    assert.equal(parseStoredLanguage("fr"), "vi");
});

test("translations satisfy project, journey, FAQ, contact, and zero-BA invariants", () => {
    for (const lang of ["vi", "en"] as const) {
        const t = translations[lang];
        assert.deepEqual(
            t.projects.items.map((p) => p.id),
            ["social-heartbeat", "greentech", "morphix", "blur", "ecommerce", "coral"],
        );
        for (const p of t.projects.items) {
            assert.equal(p.layers.length, 4);
            for (const layer of p.layers) {
                assert.ok(layer.label.trim().length > 0);
                assert.ok(layer.value.trim().length > 0);
                assert.equal(layer.value.includes("N/A"), false);
            }
        }

        const awsItem = t.journey.items.find(
            (i) => i.period.includes("04/2026") && i.period.includes("07/2026"),
        );
        assert.ok(awsItem, `Missing AWS 04/2026-07/2026 milestone in ${lang}`);
        assert.match(`${awsItem.title} ${awsItem.organization}`, /AWS First Cloud AI Journey/);

        assert.equal(t.faq.items.length, 4);
        assert.deepEqual(
            t.contact.socials.map((s) => s.id),
            ["zalo", "github", "linkedin", "morphix"],
        );
        assert.equal(t.contact.email, "phamvansy204@gmail.com");
        assert.equal(t.contact.phoneRaw, "0978275054");
        assert.equal("budgets" in t.contact.form, false);
    }

    const serialized = JSON.stringify(translations);
    assert.equal(
        /khánh duy|khanhduy|business analy|technical ba|\bsrs\b|\bbpmn\b/i.test(serialized),
        false,
    );
});

test("social-heartbeat uses full-bleed 16:10 dashboard preview asset in card and modal", () => {
    const publicAsset = path.resolve("public/social-heartbeat-preview.png");
    assert.equal(fs.existsSync(publicAsset), true);

    const cardSource = fs.readFileSync(path.resolve("app/components/ProjectsSection.tsx"), "utf8");
    const modalSource = fs.readFileSync(path.resolve("app/components/ProjectModal.tsx"), "utf8");

    assert.match(cardSource, /case "social-heartbeat":[\s\S]*?src="\/social-heartbeat-preview\.png"[\s\S]*?unoptimized[\s\S]*?object-cover/);
    assert.match(modalSource, /"social-heartbeat": "\/social-heartbeat-preview\.png"/);
    assert.match(modalSource, /project\.id === "social-heartbeat" \? "aspect-\[16\/10\]" : "aspect-\[16\/8\.5\]"/);
    assert.match(modalSource, /unoptimized=\{project\.id === "social-heartbeat"\}/);
    assert.match(modalSource, /className="object-cover object-top"/);
});

test("OpenGraph metadata includes canonical og:url and 1200x630 PNG og-image", () => {
    const ogAsset = path.resolve("public/og-image.png");
    const robots = path.resolve("public/robots.txt");
    assert.equal(fs.existsSync(ogAsset), true);
    assert.equal(fs.existsSync(robots), true);

    const layoutSource = fs.readFileSync(path.resolve("app/layout.tsx"), "utf8");
    assert.match(layoutSource, /url:\s*"https:\/\/neuro\.io\.vn\/"/);
    assert.match(layoutSource, /url:\s*"\/og-image\.png"/);
    assert.match(layoutSource, /type:\s*"image\/png"/);
});
