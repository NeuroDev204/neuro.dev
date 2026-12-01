"use client";

import { motion, useSpring, useTransform, type MotionValue } from "motion/react";

interface GalaxyBackdropProps {
    scrollProgress: MotionValue<number>;
}

/**
 * Continuous full-viewport color-shifting galaxy sky paired with a giant
 * orbital ring wheel that rotates smoothly as the cylindrical stage turns.
 */
export function GalaxyBackdrop({ scrollProgress }: GalaxyBackdropProps) {
    const smoothProgress = useSpring(scrollProgress, {
        stiffness: 110,
        damping: 24,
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

    const nebulaRotate = useTransform(smoothProgress, [0, 1], [-8, 36]);
    const wheelRotate = useTransform(smoothProgress, [0, 1], [0, 180]);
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
                className="ambient-grid absolute -inset-24 opacity-50"
            />

            <motion.svg
                style={{ rotate: wheelRotate }}
                viewBox="0 0 1000 1000"
                className="absolute left-1/2 top-1/2 h-[145vmax] w-[145vmax] -translate-x-1/2 -translate-y-1/2 opacity-25 will-change-transform"
                fill="none"
            >
                <circle
                    cx="500"
                    cy="500"
                    r="230"
                    stroke="url(#ringGrad)"
                    strokeWidth="1"
                    strokeDasharray="6 14"
                />
                <circle
                    cx="500"
                    cy="500"
                    r="345"
                    stroke="rgb(45 212 191 / 0.35)"
                    strokeWidth="0.9"
                />
                <circle
                    cx="500"
                    cy="500"
                    r="455"
                    stroke="rgb(167 139 250 / 0.25)"
                    strokeWidth="1"
                    strokeDasharray="2 18"
                />
                <defs>
                    <linearGradient id="ringGrad" x1="0" y1="0" x2="1000" y2="1000">
                        <stop offset="0%" stopColor="#2dd4bf" />
                        <stop offset="100%" stopColor="#a78bfa" />
                    </linearGradient>
                </defs>
            </motion.svg>

            <div
                className="absolute inset-0 opacity-20 mix-blend-overlay"
                style={{ backgroundImage: "var(--grain)" }}
            />
        </div>
    );
}
