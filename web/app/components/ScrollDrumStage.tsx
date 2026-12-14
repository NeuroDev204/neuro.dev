"use client";

import {
    startTransition,
    useCallback,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from "react";
import {
    motion,
    useMotionValueEvent,
    useScroll,
    useSpring,
    useTransform,
    type MotionValue,
} from "motion/react";

export interface DrumBeatItem {
    id: string;
    render: (isActive: boolean) => ReactNode;
}

interface ScrollDrumStageProps {
    beats: DrumBeatItem[];
    labels: readonly string[];
    activeBeat: number;
    onActiveBeatChange: (index: number) => void;
    scrollProgress: MotionValue<number>;
    onRegisterJump: (jumpFn: (index: number) => void) => void;
}

interface PlanetaryBeatProps {
    index: number;
    total: number;
    activeBeat: number;
    smoothProgress: MotionValue<number>;
    onFocusJump: (index: number) => void;
    children: ReactNode;
}

/**
 * Orbital beat orbiting Earth's horizon curvature with strict non-overlapping
 * fade windows (outgoing hits 0 opacity at c + 0.095 before incoming rises at c - 0.095)
 * so text from adjacent beats NEVER collides or overlaps on screen.
 */
function PlanetaryBeat({
    index,
    total,
    activeBeat,
    smoothProgress,
    onFocusJump,
    children,
}: PlanetaryBeatProps) {
    const step = 1 / (total - 1);
    const c = index * step;
    const isFirst = index === 0;
    const isLast = index === total - 1;

    const inputRange = isFirst
        ? [0, 0.03, 0.095, 1]
        : isLast
          ? [0, c - 0.095, c - 0.03, 1]
          : [
                0,
                Math.max(0, c - 0.095),
                Math.max(0, c - 0.03),
                c,
                Math.min(1, c + 0.03),
                Math.min(1, c + 0.095),
                1,
            ];

    const opacityRange = isFirst
        ? [1, 1, 0, 0]
        : isLast
          ? [0, 0, 1, 1]
          : [0, 0, 1, 1, 1, 0, 0];

    const yRange = isFirst
        ? ["0vh", "0vh", "5vh", "5vh"]
        : isLast
          ? ["-4vh", "-4vh", "0vh", "0vh"]
          : ["-4vh", "-4vh", "0vh", "0vh", "0vh", "5vh", "5vh"];

    const rotateXRange = isFirst
        ? [0, 0, -9, -9]
        : isLast
          ? [7, 7, 0, 0]
          : [7, 7, 0, 0, 0, -9, -9];

    const scaleRange = isFirst
        ? [1, 1, 0.94, 0.94]
        : isLast
          ? [0.95, 0.95, 1, 1]
          : [0.95, 0.95, 1, 1, 1, 0.94, 0.94];

    const opacity = useTransform(smoothProgress, inputRange, opacityRange);
    const y = useTransform(smoothProgress, inputRange, yRange);
    const rotateX = useTransform(smoothProgress, inputRange, rotateXRange);
    const scale = useTransform(smoothProgress, inputRange, scaleRange);
    const isActive = activeBeat === index;

    return (
        <motion.div
            data-beat-index={index}
            data-beat-active={isActive ? "true" : "false"}
            style={{
                opacity,
                y,
                rotateX,
                scale,
                transformOrigin: "50% 60%",
            }}
            onFocusCapture={() => {
                if (!isActive) {
                    onFocusJump(index);
                }
            }}
            className={`absolute inset-0 flex items-center will-change-transform ${
                isActive ? "pointer-events-auto z-20" : "pointer-events-none z-10"
            }`}
        >
            <div className="wrap w-full pt-8 pb-44 xl:pb-48">{children}</div>
        </motion.div>
    );
}

interface ScrollCueProps {
    nextLabel: string;
    prefersReducedMotion: boolean;
    onClick: () => void;
    positioningClass: string;
}

/**
 * Shared sunken scroll-down indicator rendered over Earth's horizon on both desktop and mobile.
 */
function ScrollCue({
    nextLabel,
    prefersReducedMotion,
    onClick,
    positioningClass,
}: ScrollCueProps) {
    return (
        <div
            className={`pointer-events-none inset-x-0 z-30 flex justify-center ${positioningClass}`}
        >
            <button
                type="button"
                onClick={onClick}
                aria-label={`Scroll down to ${nextLabel}`}
                className="pointer-events-auto group flex flex-col items-center gap-0.5 text-white/45 transition-colors duration-300 hover:text-white/80"
            >
                <motion.svg
                    animate={
                        prefersReducedMotion ? undefined : { y: [0, 5, 0] }
                    }
                    transition={{
                        duration: 2.0,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    viewBox="0 0 32 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-7 w-7 drop-shadow-[0_1px_4px_rgba(4,7,20,0.65)] sm:h-8 sm:w-8"
                    aria-hidden="true"
                >
                    <path
                        d="M16 5v20m0 0-7-7m7 7 7-7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </motion.svg>
                <span className="font-mono text-[10px] font-medium tracking-[0.14em] uppercase drop-shadow-[0_1px_4px_rgba(4,7,20,0.75)] sm:text-[11px]">
                    {nextLabel}
                </span>
            </button>
        </div>
    );
}

export function ScrollDrumStage({
    beats,
    labels,
    activeBeat,
    onActiveBeatChange,
    scrollProgress,
    onRegisterJump,
}: ScrollDrumStageProps) {
    const runwayRef = useRef<HTMLDivElement>(null);
    const [viewportEligible, setViewportEligible] = useState(false);
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

    useEffect(() => {
        const vpMq = window.matchMedia(
            "(min-width: 1024px) and (min-height: 720px)",
        );
        const rmMq = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => {
            setViewportEligible(vpMq.matches);
            setPrefersReducedMotion(rmMq.matches);
        };
        update();
        vpMq.addEventListener("change", update);
        rmMq.addEventListener("change", update);
        return () => {
            vpMq.removeEventListener("change", update);
            rmMq.removeEventListener("change", update);
        };
    }, []);

    const isOrbitActive = viewportEligible && !prefersReducedMotion;

    const { scrollYProgress: runwayProgress } = useScroll({
        target: runwayRef,
        offset: ["start start", "end end"],
    });
    const { scrollYProgress: pageProgress } = useScroll();

    const smoothOrbitProgress = useSpring(runwayProgress, {
        stiffness: 56,
        damping: 20,
        mass: 0.55,
        restDelta: 0.0004,
    });

    useMotionValueEvent(runwayProgress, "change", (latest) => {
        if (!isOrbitActive) return;
        scrollProgress.set(latest);
        const nextBeat = Math.min(
            beats.length - 1,
            Math.max(0, Math.round(latest * (beats.length - 1))),
        );
        if (nextBeat !== activeBeat) {
            startTransition(() => {
                onActiveBeatChange(nextBeat);
            });
        }
    });

    useMotionValueEvent(pageProgress, "change", (latest) => {
        if (isOrbitActive) return;
        scrollProgress.set(latest);
    });

    useEffect(() => {
        if (isOrbitActive) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible.length === 0) return;
                const matchedIdx = beats.findIndex(
                    (b) => b.id === visible[0].target.id,
                );
                if (matchedIdx !== -1) {
                    startTransition(() => {
                        onActiveBeatChange(matchedIdx);
                    });
                }
            },
            { threshold: [0.2, 0.5], rootMargin: "-12% 0px -35% 0px" },
        );

        beats.forEach((beat) => {
            const el = document.getElementById(beat.id);
            if (el) observer.observe(el);
        });
        return () => observer.disconnect();
    }, [beats, isOrbitActive, onActiveBeatChange]);

    const jumpToBeat = useCallback(
        (index: number, instant = false) => {
            const clamped = Math.max(0, Math.min(beats.length - 1, index));

            if (isOrbitActive && runwayRef.current) {
                const runwayEl = runwayRef.current;
                const runwayTop =
                    runwayEl.getBoundingClientRect().top + window.scrollY;
                const maxDistance = Math.max(
                    1,
                    runwayEl.offsetHeight - window.innerHeight,
                );
                const targetY =
                    clamped === 0
                        ? 0
                        : runwayTop +
                          (clamped / Math.max(1, beats.length - 1)) *
                              maxDistance;

                window.scrollTo({
                    top: targetY,
                    behavior: instant ? "instant" : "smooth",
                });
                if (instant) {
                    onActiveBeatChange(clamped);
                }
                return;
            }

            const targetEl = document.getElementById(beats[clamped].id);
            if (targetEl) {
                targetEl.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                    block: "start",
                });
                onActiveBeatChange(clamped);
            }
        },
        [beats, isOrbitActive, onActiveBeatChange, prefersReducedMotion],
    );

    const handleFocusJump = useCallback(
        (index: number) => {
            requestAnimationFrame(() => {
                jumpToBeat(index, true);
            });
        },
        [jumpToBeat],
    );

    useEffect(() => {
        onRegisterJump((index: number) => jumpToBeat(index, false));
    }, [jumpToBeat, onRegisterJump]);

    if (!isOrbitActive) {
        return (
            <div ref={runwayRef} className="relative">
                {beats.map((beat, idx) => (
                    <section
                        key={beat.id}
                        id={beat.id}
                        className={`relative scroll-mt-16 ${
                            idx === 0
                                ? "flex min-h-[100svh] items-center pt-18 pb-44 sm:pt-20 sm:pb-48"
                                : idx === beats.length - 1
                                  ? "border-t border-line pt-12 pb-60 sm:pt-16 sm:pb-64"
                                  : "border-t border-line py-12 sm:py-16"
                        }`}
                    >
                        <motion.div
                            initial={
                                prefersReducedMotion
                                    ? undefined
                                    : { opacity: 0, y: 18 }
                            }
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.12 }}
                            transition={{
                                duration: 0.45,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            className="wrap"
                        >
                            {beat.render(true)}
                        </motion.div>
                    </section>
                ))}

                {activeBeat === 0 && (
                    <ScrollCue
                        nextLabel={labels[1] ?? ""}
                        prefersReducedMotion={prefersReducedMotion}
                        onClick={() => jumpToBeat(1, false)}
                        positioningClass="fixed bottom-[54px] sm:bottom-[64px]"
                    />
                )}
            </div>
        );
    }

    return (
        <div
            id="runway"
            ref={runwayRef}
            className="relative"
            style={{ height: "440vh" }}
        >
            <div
                className="sticky top-0 h-dvh w-full overflow-hidden"
                style={{
                    perspective: "1500px",
                    perspectiveOrigin: "50% 50%",
                }}
            >
                {beats.map((beat, index) => (
                    <PlanetaryBeat
                        key={beat.id}
                        index={index}
                        total={beats.length}
                        activeBeat={activeBeat}
                        smoothProgress={smoothOrbitProgress}
                        onFocusJump={handleFocusJump}
                    >
                        {beat.render(activeBeat === index)}
                    </PlanetaryBeat>
                ))}

                {activeBeat < beats.length - 1 && (
                    <ScrollCue
                        nextLabel={labels[activeBeat + 1] ?? ""}
                        prefersReducedMotion={prefersReducedMotion}
                        onClick={() => jumpToBeat(activeBeat + 1, false)}
                        positioningClass="absolute bottom-[10vh]"
                    />
                )}
            </div>
        </div>
    );
}
