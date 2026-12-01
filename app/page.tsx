"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useRef, useState } from "react";
import { useMotionValue } from "motion/react";
import { useLanguage } from "./i18n";
import { GalaxyBackdrop } from "./components/GalaxyBackdrop";
import { Navigation } from "./components/Navigation";
import {
    ScrollDrumStage,
    type DrumBeatItem,
} from "./components/ScrollDrumStage";
import { HeroBeat } from "./components/beats/HeroBeat";

function BeatLoader() {
    return (
        <div className="space-y-4">
            <div className="h-6 w-40 animate-pulse rounded-md bg-white/[0.06]" />
            <div className="h-10 w-2/3 animate-pulse rounded-md bg-white/[0.05]" />
            <div className="h-64 w-full animate-pulse rounded-lg border border-line bg-white/[0.03]" />
        </div>
    );
}

const MorphixBeat = dynamic(
    () => import("./components/beats/MorphixBeat").then((m) => m.MorphixBeat),
    { loading: () => <BeatLoader /> },
);

const BlurBeat = dynamic(
    () => import("./components/beats/BlurBeat").then((m) => m.BlurBeat),
    { loading: () => <BeatLoader /> },
);

const SystemsBeat = dynamic(
    () => import("./components/beats/SystemsBeat").then((m) => m.SystemsBeat),
    { loading: () => <BeatLoader /> },
);

const CapabilitiesBeat = dynamic(
    () =>
        import("./components/beats/CapabilitiesBeat").then(
            (m) => m.CapabilitiesBeat,
        ),
    { loading: () => <BeatLoader /> },
);

const ContactBeat = dynamic(
    () => import("./components/beats/ContactBeat").then((m) => m.ContactBeat),
    { loading: () => <BeatLoader /> },
);

const Footer = dynamic(
    () => import("./components/Footer").then((m) => m.Footer),
    { loading: () => <div className="h-24 border-t border-line" /> },
);

export default function Home() {
    const { t } = useLanguage();
    const [activeBeat, setActiveBeat] = useState(0);
    const scrollProgress = useMotionValue(0);
    const jumpFnRef = useRef<(index: number) => void>(() => {});

    const registerJump = useCallback((fn: (index: number) => void) => {
        jumpFnRef.current = fn;
    }, []);

    const handleSelectBeat = useCallback((index: number) => {
        jumpFnRef.current(index);
    }, []);

    const beats: DrumBeatItem[] = useMemo(
        () => [
            {
                id: "intro",
                render: () => (
                    <HeroBeat
                        onExploreWork={() => jumpFnRef.current(1)}
                        onStartProject={() => jumpFnRef.current(5)}
                    />
                ),
            },
            {
                id: "morphix",
                render: () => <MorphixBeat />,
            },
            {
                id: "blur",
                render: (isActive: boolean) => <BlurBeat isActive={isActive} />,
            },
            {
                id: "systems",
                render: () => <SystemsBeat />,
            },
            {
                id: "capabilities",
                render: () => <CapabilitiesBeat />,
            },
            {
                id: "contact",
                render: () => <ContactBeat />,
            },
        ],
        [],
    );

    return (
        <>
            <GalaxyBackdrop scrollProgress={scrollProgress} />
            <Navigation
                activeBeat={activeBeat}
                scrollProgress={scrollProgress}
                onSelectBeat={handleSelectBeat}
            />
            <main className="relative z-10">
                <ScrollDrumStage
                    beats={beats}
                    labels={t.nav.beats}
                    activeBeat={activeBeat}
                    onActiveBeatChange={setActiveBeat}
                    scrollProgress={scrollProgress}
                    onRegisterJump={registerJump}
                />
            </main>
            <Footer />
        </>
    );
}
