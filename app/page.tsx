"use client";

import { useEffect, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { Navigation } from "./components/Navigation";
import { GalaxyBackdrop } from "./components/GalaxyBackdrop";
import { Footer } from "./components/Footer";
import { HeroBeat } from "./components/beats/HeroBeat";
import { MorphixBeat } from "./components/beats/MorphixBeat";
import { BlurBeat } from "./components/beats/BlurBeat";
import { SystemsBeat } from "./components/beats/SystemsBeat";
import { CapabilitiesBeat } from "./components/beats/CapabilitiesBeat";
import { ContactBeat } from "./components/beats/ContactBeat";

const SECTION_IDS = [
    "intro",
    "morphix",
    "blur",
    "systems",
    "capabilities",
    "contact",
] as const;

export default function Home() {
    const [activeSection, setActiveSection] = useState<string>("intro");
    const { scrollYProgress } = useScroll();

    useMotionValueEvent(scrollYProgress, "change", () => {
        if (
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 48
        ) {
            setActiveSection("contact");
        }
    });

    useEffect(() => {
        const targets = SECTION_IDS.map((id) => ({
            id,
            el: document.getElementById(id),
        })).filter(
            (entry): entry is { id: (typeof SECTION_IDS)[number]; el: HTMLElement } =>
                entry.el !== null,
        );

        if (targets.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible.length > 0) {
                    setActiveSection(visible[0].target.id);
                }
            },
            { threshold: [0.15, 0.4, 0.7], rootMargin: "-12% 0px -35% 0px" },
        );

        targets.forEach(({ el }) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    return (
        <>
            <GalaxyBackdrop scrollProgress={scrollYProgress} />
            <Navigation
                activeSection={activeSection}
                scrollProgress={scrollYProgress}
            />
            <main className="relative z-10">
                <HeroBeat />
                <MorphixBeat />
                <BlurBeat />
                <SystemsBeat />
                <CapabilitiesBeat />
                <ContactBeat />
            </main>
            <Footer />
        </>
    );
}
