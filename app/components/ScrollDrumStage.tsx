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

interface DrumFaceProps {
    index: number;
    total: number;
    activeBeat: number;
    smoothProgress: MotionValue<number>;
    onFocusJump: (index: number) => void;
    children: ReactNode;
}

/**
 * Fluid 3D barrel/drum face with smooth continuous S-curve keyframes
 * (no abrupt stop-start corners) so scrolling feels like spinning a weighted cylinder.
 */
function DrumFace({
    index,
    total,
    activeBeat,
    smoothProgress,
    onFocusJump,
    children,
}: DrumFaceProps) {
    const step = 1 / (total - 1);
    const c = index * step;
    const isFirst = index === 0;
    const isLast = index === total - 1;

    const inputRange = isFirst
        ? [0, 0.055, 0.13, 0.21, 1]
        : isLast
          ? [0, c - 0.21, c - 0.13, c - 0.055, 1]
          : [
                0,
                Math.max(0, c - 0.21),
                Math.max(0, c - 0.13),
                Math.max(0, c - 0.055),
                c,
                Math.min(1, c + 0.055),
                Math.min(1, c + 0.13),
                Math.min(1, c + 0.21),
                1,
            ];

    const opacityRange = isFirst
        ? [1, 0.92, 0.45, 0, 0]
        : isLast
          ? [0, 0, 0.45, 0.92, 1]
          : [0, 0, 0.45, 0.92, 1, 0.92, 0.45, 0, 0];

    const yRange = isFirst
        ? ["0vh", "1vh", "3.5vh", "6vh", "6vh"]
        : isLast
          ? ["-4vh", "-4vh", "-2.5vh", "-0.8vh", "0vh"]
          : [
                "-4vh",
                "-4vh",
                "-2.5vh",
                "-0.8vh",
                "0vh",
                "1vh",
                "3.5vh",
                "6vh",
                "6vh",
            ];

    const rotateXRange = isFirst
        ? [0, -2, -6.5, -10, -10]
        : isLast
          ? [8, 8, 5, 1.5, 0]
          : [8, 8, 5, 1.5, 0, -2, -6.5, -10, -10];

    const scaleRange = isFirst
        ? [1, 0.992, 0.968, 0.935, 0.935]
        : isLast
          ? [0.955, 0.955, 0.975, 0.994, 1]
          : [0.955, 0.955, 0.975, 0.994, 1, 0.992, 0.968, 0.935, 0.935];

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
                transformOrigin: "50% 62%",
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
            <div className="wrap w-full pt-14 pb-12">{children}</div>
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

    const isDrumActive = viewportEligible && !prefersReducedMotion;

    const { scrollYProgress: runwayProgress } = useScroll({
        target: runwayRef,
        offset: ["start start", "end end"],
    });
    const { scrollYProgress: pageProgress } = useScroll();

    // Extra-silky low-stiffness spring for effortless flip-down & fade scroll
    const smoothDrumProgress = useSpring(runwayProgress, {
        stiffness: 52,
        damping: 20,
        mass: 0.55,
        restDelta: 0.0004,
    });

    const dialAngle = useTransform(smoothDrumProgress, [0, 1], [0, -180]);

    useMotionValueEvent(runwayProgress, "change", (latest) => {
        if (!isDrumActive) return;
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
        if (isDrumActive) return;
        scrollProgress.set(latest);
    });

    useEffect(() => {
        if (isDrumActive) return;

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
    }, [beats, isDrumActive, onActiveBeatChange]);

    const jumpToBeat = useCallback(
        (index: number, instant = false) => {
            const clamped = Math.max(0, Math.min(beats.length - 1, index));

            if (isDrumActive && runwayRef.current) {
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
        [beats, isDrumActive, onActiveBeatChange, prefersReducedMotion],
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

    if (!isDrumActive) {
        return (
            <div ref={runwayRef} className="relative">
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
                    perspective: "1600px",
                    perspectiveOrigin: "50% 50%",
                }}
            >
                {beats.map((beat, index) => (
                    <DrumFace
                        key={beat.id}
                        index={index}
                        total={beats.length}
                        activeBeat={activeBeat}
                        smoothProgress={smoothDrumProgress}
                        onFocusJump={handleFocusJump}
                    >
                        {beat.render(activeBeat === index)}
                    </DrumFace>
                ))}

                <div
                    aria-label="Rotary progress"
                    className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex justify-center"
                >
                    <div className="pointer-events-auto inline-flex items-center gap-3 rounded-lg border border-line bg-[#060a1c]/90 px-3.5 py-1.5">
                        <motion.svg
                            style={{ rotate: dialAngle }}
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
                                strokeOpacity="0.35"
                                strokeWidth="1.5"
                            />
                            <path
                                d="M12 3a9 9 0 0 1 9 9"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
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
                    </div>
                </div>
            </div>
        </div>
    );
}
