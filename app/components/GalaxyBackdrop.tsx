"use client";

import { motion, useSpring, useTransform, type MotionValue } from "motion/react";

interface GalaxyBackdropProps {
    scrollProgress: MotionValue<number>;
}

/**
 * Pure GPU-composited continuous galaxy backdrop:
 * Cross-fades 3 pre-rendered nebula color palettes via opacity (zero filter shader cost)
 * and rotates lightweight CSS orbital rings smoothly at 60/120fps.
 */
export function GalaxyBackdrop({ scrollProgress }: GalaxyBackdropProps) {
    const smoothProgress = useSpring(scrollProgress, {
        stiffness: 90,
        damping: 24,
        restDelta: 0.0005,
    });

    const auroraAOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.95, 0.15, 0.1, 0.7],
    );
    const auroraBOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.1, 0.95, 0.25, 0.15],
    );
    const auroraCOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.1, 0.2, 0.95, 0.85],
    );

    const wheelRotate = useTransform(smoothProgress, [0, 1], [0, 150]);
    const innerWheelRotate = useTransform(smoothProgress, [0, 1], [0, -90]);
    const starsY = useTransform(smoothProgress, [0, 1], [0, -110]);
    const farStarsY = useTransform(smoothProgress, [0, 1], [0, -48]);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#040714]"
        >
            <motion.div
                style={{ opacity: auroraAOpacity }}
                className="absolute inset-0 will-change-[opacity]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            "radial-gradient(52% 48% at 18% 24%, rgb(124 58 237 / 0.42), transparent 70%), radial-gradient(50% 48% at 82% 30%, rgb(20 184 166 / 0.34), transparent 72%)",
                    }}
                />
            </motion.div>

            <motion.div
                style={{ opacity: auroraBOpacity }}
                className="absolute inset-0 will-change-[opacity]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            "radial-gradient(54% 50% at 74% 26%, rgb(14 165 233 / 0.4), transparent 70%), radial-gradient(48% 46% at 24% 72%, rgb(16 185 129 / 0.34), transparent 72%)",
                    }}
                />
            </motion.div>

            <motion.div
                style={{ opacity: auroraCOpacity }}
                className="absolute inset-0 will-change-[opacity]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            "radial-gradient(52% 48% at 30% 30%, rgb(192 132 252 / 0.38), transparent 70%), radial-gradient(50% 50% at 78% 72%, rgb(236 72 153 / 0.32), transparent 72%)",
                    }}
                />
            </motion.div>

            <motion.div
                style={{ y: farStarsY }}
                className="galaxy-stars-far absolute -inset-16 opacity-75 will-change-transform"
            />

            <motion.div
                style={{ y: starsY }}
                className="galaxy-stars absolute -inset-20 will-change-transform"
            />

            <div className="ambient-grid absolute inset-0 opacity-45" />

            <motion.div
                style={{ rotate: wheelRotate }}
                className="absolute left-1/2 top-1/2 h-[115vmax] w-[115vmax] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-teal-400/20 will-change-transform"
            />

            <motion.div
                style={{ rotate: innerWheelRotate }}
                className="absolute left-1/2 top-1/2 h-[78vmax] w-[78vmax] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/18 will-change-transform"
            />

            <div className="absolute left-1/2 top-1/2 h-[50vmax] w-[50vmax] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/12" />
        </div>
    );
}
