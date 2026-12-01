"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { Navigation } from "./components/Navigation";
import { GalaxyBackdrop } from "./components/GalaxyBackdrop";
import { HeroBeat } from "./components/beats/HeroBeat";

function SectionPlaceholder({ id }: { id: string }) {
    return (
        <section
            id={id}
            aria-hidden="true"
            className="wrap my-16 min-h-[380px] border-t border-line pt-16"
        >
            <div className="h-6 w-48 animate-pulse rounded-md bg-white/[0.04]" />
            <div className="mt-4 h-10 w-2/3 animate-pulse rounded-md bg-white/[0.03]" />
            <div className="mt-8 h-56 w-full animate-pulse rounded-lg border border-line bg-white/[0.02]" />
        </section>
    );
}

const MorphixBeat = dynamic(
    () => import("./components/beats/MorphixBeat").then((m) => m.MorphixBeat),
    { loading: () => <SectionPlaceholder id="morphix" /> },
);

const BlurBeat = dynamic(
    () => import("./components/beats/BlurBeat").then((m) => m.BlurBeat),
    { loading: () => <SectionPlaceholder id="blur" /> },
);

const SystemsBeat = dynamic(
    () => import("./components/beats/SystemsBeat").then((m) => m.SystemsBeat),
    { loading: () => <SectionPlaceholder id="systems" /> },
);

const CapabilitiesBeat = dynamic(
    () =>
        import("./components/beats/CapabilitiesBeat").then(
            (m) => m.CapabilitiesBeat,
        ),
    { loading: () => <SectionPlaceholder id="capabilities" /> },
);

const ContactBeat = dynamic(
    () => import("./components/beats/ContactBeat").then((m) => m.ContactBeat),
    { loading: () => <SectionPlaceholder id="contact" /> },
);

const Footer = dynamic(
    () => import("./components/Footer").then((m) => m.Footer),
    { loading: () => <div className="h-24 border-t border-line" /> },
);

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

        const observeAll = () => {
            observer.disconnect();
            SECTION_IDS.forEach((id) => {
                const el = document.getElementById(id);
                if (el) observer.observe(el);
            });
        };

        observeAll();
        const mainEl = document.querySelector("main");
        const mut = mainEl
            ? new MutationObserver(() => observeAll())
            : null;
        if (mainEl && mut) {
            mut.observe(mainEl, { childList: true });
        }

        return () => {
            mut?.disconnect();
            observer.disconnect();
        };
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
