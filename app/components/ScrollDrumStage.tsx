"use client";

import {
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
 * Single cylindrical drum face curving gracefully around the 3D horizontal axis:
 * enters rolling up from the bottom arc (-32deg), rests flat facing the reader (0deg),
 * and exits rolling back over the upper arc (+32deg).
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
    const center = index * step;
    const isFirst = index === 0;
    const isLast = index === total - 1;

    const inputRange = isFirst
        ? [0, 0.04, 0.17, 1]
        : isLast
          ? [0, center - 0.17, center - 0.04, 1]
          : [0, center - 0.17, center - 0.04, center + 0.04, center + 0.17, 1];

    const opacityRange = isFirst
        ? [1, 1, 0, 0]
        : isLast
          ? [0, 0, 1, 1]
          : [0, 0, 1, 1, 0, 0];

    const yRange = isFirst
        ? ["0%", "0%", "-42%", "-42%"]
        : isLast
          ? ["42%", "42%", "0%", "0%"]
          : ["42%", "42%", "0%", "0%", "-42%", "-42%"];

    const rotateXRange = isFirst
        ? [0, 0, 32, 32]
        : isLast
          ? [-32, -32, 0, 0]
          : [-32, -32, 0, 0, 32, 32];

    const scaleRange = isFirst
        ? [1, 1, 0.86, 0.86]
        : isLast
          ? [0.86, 0.86, 1, 1]
          : [0.86, 0.86, 1, 1, 0.86, 0.86];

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
                transformStyle: "preserve-3d",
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

    // Weighted spring makes scrolling feel like turning a smooth precision wheel
    const smoothDrumProgress = useSpring(runwayProgress, {
        stiffness: 125,
        damping: 24,
        mass: 0.9,
        restDelta: 0.0005,
    });

    const dialAngle = useTransform(
        smoothDrumProgress,
        [0, 1],
        [0, -300],
    );

    useMotionValueEvent(runwayProgress, "change", (latest) => {
        if (!isDrumActive) return;
        scrollProgress.set(latest);
        const nextBeat = Math.min(
            beats.length - 1,
            Math.max(0, Math.round(latest * (beats.length - 1))),
        );
        if (nextBeat !== activeBeat) {
            onActiveBeatChange(nextBeat);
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
                    onActiveBeatChange(matchedIdx);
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
                                    : { opacity: 0, y: 20 }
                            }
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.12 }}
                            transition={{
                                duration: 0.5,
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
            style={{ height: "520vh" }}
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
                    <div className="pointer-events-auto inline-flex items-center gap-3 rounded-lg border border-line bg-[#060a1c]/80 px-3.5 py-1.5 backdrop-blur-md">
                        <motion.svg
                            style={{ rotate: dialAngle }}
                            viewBox="0 0 24 24"
                            className="h-4 w-4 text-accent"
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
