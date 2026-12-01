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

    const globeAngle = useTransform(smoothOrbitProgress, [0, 1], [0, -180]);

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
            <div ref={runwayRef} className="relative lg:pb-24">
                {beats.map((beat, idx) => (
                    <section
                        key={beat.id}
                        id={beat.id}
                        className={`relative scroll-mt-20 py-14 sm:py-20 ${
                            idx === 0 ? "pt-24 sm:pt-28" : "border-t border-line"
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

                <div
                    aria-label="Orbital progress"
                    className="pointer-events-none absolute inset-x-0 bottom-[78px] z-30 flex justify-center"
                >
                    <div className="pointer-events-auto inline-flex items-center gap-3 rounded-lg border border-line bg-[#060a1c]/90 px-3.5 py-1.5">
                        <motion.svg
                            style={{ rotate: globeAngle }}
                            viewBox="0 0 24 24"
                            className="h-4 w-4 text-accent will-change-transform"
                            fill="none"
                            aria-hidden="true"
                        >
                            <circle
                                cx="12"
                                cy="12"
                                r="9"
                                stroke="currentColor"
                                strokeOpacity="0.45"
                                strokeWidth="1.4"
                            />
                            <ellipse
                                cx="12"
                                cy="12"
                                rx="4.5"
                                ry="9"
                                stroke="currentColor"
                                strokeWidth="1.3"
                            />
                            <path
                                d="M3.5 12h17"
                                stroke="currentColor"
                                strokeOpacity="0.55"
                                strokeWidth="1.2"
                            />
                        </motion.svg>

                        <div className="flex items-center gap-1.5">
                            {beats.map((beat, index) => {
                                const isActive = activeBeat === index;
                                return (
                                    <button
                                        key={beat.id}
                                        type="button"
                                        onClick={() => jumpToBeat(index, false)}
                                        aria-label={labels[index] ?? beat.id}
                                        title={labels[index] ?? beat.id}
                                        className="group p-1"
                                    >
                                        <span
                                            className={`block h-1.5 rounded-xs transition-all duration-300 ${
                                                isActive
                                                    ? "w-5 bg-accent"
                                                    : "w-1.5 bg-white/25 group-hover:bg-white/55"
                                            }`}
                                        />
                                    </button>
                                );
                            })}
                        </div>

                        <span className="font-mono text-[11px] font-medium text-fg-2">
                            {labels[activeBeat]}
                        </span>

                        <button
                            type="button"
                            onClick={() =>
                                jumpToBeat(
                                    activeBeat < beats.length - 1
                                        ? activeBeat + 1
                                        : 0,
                                    false,
                                )
                            }
                            aria-label={
                                activeBeat < beats.length - 1
                                    ? "Scroll down to next section"
                                    : "Back to top"
                            }
                            title={
                                activeBeat < beats.length - 1
                                    ? "Scroll"
                                    : labels[0]
                            }
                            className="ml-0.5 inline-flex h-5 w-5 items-center justify-center rounded-xs border border-white/12 bg-white/6 text-accent transition-colors hover:bg-white/14"
                        >
                            {activeBeat < beats.length - 1 ? (
                                <motion.svg
                                    animate={
                                        prefersReducedMotion
                                            ? undefined
                                            : { y: [-1, 1.5, -1] }
                                    }
                                    transition={{
                                        duration: 1.5,
                                        repeat: Infinity,
                                        ease: "easeInOut",
                                    }}
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M8 3v10m0 0-3.5-3.5M8 13l3.5-3.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </motion.svg>
                            ) : (
                                <svg
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M8 13V3m0 0L4.5 6.5M8 3l3.5 3.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
