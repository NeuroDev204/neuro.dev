"use client";

import { motion, useSpring, useTransform, type MotionValue } from "motion/react";

interface GalaxyBackdropProps {
    scrollProgress: MotionValue<number>;
}

/**
 * Continuous full-viewport galaxy canvas spanning from Hero to Footer.
 * Shifts nebula hue, scale, and parallax star depth smoothly as the user scrolls.
 */
export function GalaxyBackdrop({ scrollProgress }: GalaxyBackdropProps) {
    const smoothProgress = useSpring(scrollProgress, {
        stiffness: 110,
        damping: 26,
        restDelta: 0.0005,
    });

    const nebulaHue = useTransform(
        smoothProgress,
        [0, 0.2, 0.4, 0.6, 0.8, 1],
        [
            "hue-rotate(0deg) saturate(1.1)",
            "hue-rotate(48deg) saturate(1.22)",
            "hue-rotate(112deg) saturate(1.25)",
            "hue-rotate(176deg) saturate(1.2)",
            "hue-rotate(242deg) saturate(1.24)",
            "hue-rotate(308deg) saturate(1.18)",
        ],
    );

    const nebulaRotate = useTransform(smoothProgress, [0, 1], [-4, 18]);
    const nebulaScale = useTransform(
        smoothProgress,
        [0, 0.5, 1],
        [1, 1.1, 1.04],
    );
    const starsY = useTransform(smoothProgress, [0, 1], [0, -140]);
    const farStarsY = useTransform(smoothProgress, [0, 1], [0, -64]);
    const gridY = useTransform(smoothProgress, [0, 1], [0, -80]);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#040714]"
        >
            <motion.div
                style={{
                    filter: nebulaHue,
                    rotate: nebulaRotate,
                    scale: nebulaScale,
                }}
                className="absolute -inset-28 will-change-transform"
            >
                <div className="galaxy-aurora h-full w-full" />
            </motion.div>

            <motion.div
                style={{ y: farStarsY }}
                className="galaxy-stars-far absolute -inset-24 opacity-80"
            />

            <motion.div
                style={{ y: starsY }}
                className="galaxy-stars absolute -inset-28"
            />

            <motion.div
                style={{ y: gridY }}
                className="ambient-grid absolute -inset-24 opacity-60"
            />

            <div
                className="absolute inset-0 opacity-20 mix-blend-overlay"
                style={{ backgroundImage: "var(--grain)" }}
            />
        </div>
    );
}
