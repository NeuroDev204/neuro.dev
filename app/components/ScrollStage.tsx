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

export interface BeatItem {
    id: string;
    tone: "hero" | "morphix" | "blur" | "systems" | "capabilities" | "contact";
    render: (isActive: boolean) => ReactNode;
}

interface ScrollStageProps {
    beats: BeatItem[];
    labels: readonly string[];
    activeBeat: number;
    onActiveBeatChange: (index: number) => void;
    scrollProgress: MotionValue<number>;
    onRegisterJump: (jumpFn: (index: number) => void) => void;
}

const TONE_GLOWS: Record<BeatItem["tone"], string> = {
    hero: "radial-gradient(60% 55% at 74% 38%, rgb(15 118 110 / 0.11), transparent 72%)",
    morphix:
        "radial-gradient(60% 55% at 28% 42%, rgb(20 184 166 / 0.12), transparent 72%)",
    blur: "radial-gradient(62% 55% at 70% 45%, rgb(15 118 110 / 0.13), transparent 74%)",
    systems:
        "radial-gradient(60% 55% at 50% 48%, rgb(180 83 9 / 0.09), transparent 72%)",
    capabilities:
        "radial-gradient(60% 55% at 32% 46%, rgb(15 118 110 / 0.1), transparent 72%)",
    contact:
        "radial-gradient(62% 55% at 68% 50%, rgb(15 118 110 / 0.12), transparent 74%)",
};

interface BeatLayerProps {
    index: number;
    total: number;
    activeBeat: number;
    smoothProgress: MotionValue<number>;
    onFocusJump: (index: number) => void;
    tone: BeatItem["tone"];
    children: ReactNode;
}

function BeatLayer({
    index,
    total,
    activeBeat,
    smoothProgress,
    onFocusJump,
    tone,
    children,
}: BeatLayerProps) {
    const step = 1 / (total - 1);
    const center = index * step;
    const isFirst = index === 0;
    const isLast = index === total - 1;

    const inputRange = isFirst
        ? [0, 0.06, 0.16, 1]
        : isLast
          ? [0, center - 0.13, center - 0.04, 1]
          : [0, center - 0.13, center - 0.04, center + 0.04, center + 0.13, 1];

    const opacityRange = isFirst
        ? [1, 1, 0, 0]
        : isLast
          ? [0, 0, 1, 1]
          : [0, 0, 1, 1, 0, 0];

    const yRange = isFirst
        ? [0, 0, -34, -34]
        : isLast
          ? [40, 40, 0, 0]
          : [40, 40, 0, 0, -34, -34];

    const scaleRange = isFirst
        ? [1, 1, 0.96, 0.96]
        : isLast
          ? [0.96, 0.96, 1, 1]
          : [0.96, 0.96, 1, 1, 0.96, 0.96];

    const opacity = useTransform(smoothProgress, inputRange, opacityRange);
    const y = useTransform(smoothProgress, inputRange, yRange);
    const scale = useTransform(smoothProgress, inputRange, scaleRange);
    const isActive = activeBeat === index;

    return (
        <motion.div
            style={{ opacity, y, scale }}
            data-beat-index={index}
            data-beat-active={isActive ? "true" : "false"}
            onFocusCapture={() => {
                if (!isActive) {
                    onFocusJump(index);
                }
            }}
            className={`absolute inset-0 flex items-center will-change-transform ${
                isActive ? "pointer-events-auto z-20" : "pointer-events-none z-10"
            }`}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                style={{ background: TONE_GLOWS[tone] }}
            />
            <div className="wrap relative z-10 w-full py-3 pb-14 xl:py-6 xl:pb-12">{children}</div>
        </motion.div>
    );
}

export function ScrollStage({
    beats,
    labels,
    activeBeat,
    onActiveBeatChange,
    scrollProgress,
    onRegisterJump,
}: ScrollStageProps) {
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

    const isStageActive = viewportEligible && !prefersReducedMotion;

    const { scrollYProgress: runwayProgress } = useScroll({
        target: runwayRef,
        offset: ["start start", "end end"],
    });
    const { scrollYProgress: pageProgress } = useScroll();

    const smoothRunwayProgress = useSpring(runwayProgress, {
        stiffness: 170,
        damping: 26,
        restDelta: 0.0005,
    });

    const gridY = useTransform(smoothRunwayProgress, [0, 1], [0, -56]);
    const gridRotate = useTransform(smoothRunwayProgress, [0, 1], [-0.8, 0.8]);
    const ringsX = useTransform(smoothRunwayProgress, [0, 1], ["-3%", "3%"]);
    const ringsY = useTransform(smoothRunwayProgress, [0, 1], ["4%", "-4%"]);
    const ringsRotate = useTransform(smoothRunwayProgress, [0, 1], [0, 42]);
    const ringsScale = useTransform(
        smoothRunwayProgress,
        [0, 0.5, 1],
        [0.95, 1.05, 0.98],
    );

    useMotionValueEvent(runwayProgress, "change", (latest) => {
        if (!isStageActive) return;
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
        if (isStageActive) return;
        scrollProgress.set(latest);
    });

    useEffect(() => {
        if (isStageActive) return;

        const observed = beats
            .map((beat, idx) => ({
                idx,
                el: document.getElementById(beat.id),
            }))
            .filter(
                (entry): entry is { idx: number; el: HTMLElement } =>
                    entry.el !== null,
            );

        if (observed.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible.length === 0) return;
                const matched = observed.find(
                    (o) => o.el === visible[0].target,
                );
                if (matched) {
                    onActiveBeatChange(matched.idx);
                }
            },
            { threshold: [0.25, 0.55], rootMargin: "-15% 0px -30% 0px" },
        );

        observed.forEach(({ el }) => observer.observe(el));
        return () => observer.disconnect();
    }, [beats, isStageActive, onActiveBeatChange]);

    const jumpToBeat = useCallback(
        (index: number, instant = false) => {
            const clamped = Math.max(0, Math.min(beats.length - 1, index));

            if (isStageActive && runwayRef.current) {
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
        [beats, isStageActive, onActiveBeatChange, prefersReducedMotion],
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

    if (!isStageActive) {
        return (
            <div ref={runwayRef} className="relative bg-bg">
                {beats.map((beat) => (
                    <section
                        key={beat.id}
                        id={beat.id}
                        className="relative scroll-mt-20 border-b border-line py-12 last:border-b-0 sm:py-16"
                        style={{ background: TONE_GLOWS[beat.tone] }}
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
                                duration: 0.45,
                                ease: [0.22, 1, 0.36, 1],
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
            className="relative bg-bg"
            style={{ height: "540vh" }}
        >
            <div className="sticky top-[66px] h-[calc(100dvh-66px)] w-full overflow-hidden">
                <motion.div
                    aria-hidden="true"
                    style={{ y: gridY, rotate: gridRotate }}
                    className="ambient-grid pointer-events-none absolute -inset-16 opacity-65"
                />

                <motion.div
                    aria-hidden="true"
                    style={{
                        x: ringsX,
                        y: ringsY,
                        rotate: ringsRotate,
                        scale: ringsScale,
                    }}
                    className="ambient-rings pointer-events-none absolute -inset-16"
                />

                {beats.map((beat, index) => (
                    <BeatLayer
                        key={beat.id}
                        index={index}
                        total={beats.length}
                        activeBeat={activeBeat}
                        smoothProgress={smoothRunwayProgress}
                        onFocusJump={handleFocusJump}
                        tone={beat.tone}
                    >
                        {beat.render(activeBeat === index)}
                    </BeatLayer>
                ))}

                <div
                    aria-label="Section progress"
                    className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex justify-center"
                >
                    <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-line bg-surface/85 px-3 py-1.5 shadow-sm backdrop-blur-md">
                        {beats.map((beat, index) => {
                            const isActive = activeBeat === index;
                            return (
                                <button
                                    key={beat.id}
                                    type="button"
                                    onClick={() => jumpToBeat(index, false)}
                                    aria-label={labels[index] ?? beat.id}
                                    title={labels[index] ?? beat.id}
                                    className="group relative flex items-center gap-1.5 rounded-full p-1"
                                >
                                    <span
                                        className={`block h-2 rounded-full transition-all duration-300 ${
                                            isActive
                                                ? "w-6 bg-accent"
                                                : "w-2 bg-line-strong group-hover:bg-muted"
                                        }`}
                                    />
                                </button>
                            );
                        })}
                        <span className="ml-1 font-mono text-[11px] font-medium text-muted">
                            {labels[activeBeat]}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
