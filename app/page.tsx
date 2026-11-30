"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useMotionValue } from "motion/react";
import { useLanguage } from "./i18n";
import { Navigation } from "./components/Navigation";
import { ScrollStage, type BeatItem } from "./components/ScrollStage";
import { Footer } from "./components/Footer";
import { HeroBeat } from "./components/beats/HeroBeat";
import { MorphixBeat } from "./components/beats/MorphixBeat";
import { BlurBeat } from "./components/beats/BlurBeat";
import { SystemsBeat } from "./components/beats/SystemsBeat";
import { CapabilitiesBeat } from "./components/beats/CapabilitiesBeat";
import { ContactBeat } from "./components/beats/ContactBeat";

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

    const beats: BeatItem[] = useMemo(
        () => [
            {
                id: "intro",
                tone: "hero",
                render: (isActive) => (
                    <HeroBeat
                        isActive={isActive}
                        onExploreWork={() => jumpFnRef.current(1)}
                        onStartProject={() => jumpFnRef.current(5)}
                    />
                ),
            },
            {
                id: "morphix",
                tone: "morphix",
                render: (isActive) => <MorphixBeat isActive={isActive} />,
            },
            {
                id: "blur",
                tone: "blur",
                render: (isActive) => <BlurBeat isActive={isActive} />,
            },
            {
                id: "systems",
                tone: "systems",
                render: (isActive) => <SystemsBeat isActive={isActive} />,
            },
            {
                id: "capabilities",
                tone: "capabilities",
                render: (isActive) => <CapabilitiesBeat isActive={isActive} />,
            },
            {
                id: "contact",
                tone: "contact",
                render: (isActive) => <ContactBeat isActive={isActive} />,
            },
        ],
        [],
    );

    return (
        <>
            <Navigation
                activeBeat={activeBeat}
                scrollProgress={scrollProgress}
                onSelectBeat={handleSelectBeat}
            />
            <main>
                <ScrollStage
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
