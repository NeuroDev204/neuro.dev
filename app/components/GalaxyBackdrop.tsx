"use client";

import { motion, useSpring, useTransform, type MotionValue } from "motion/react";

interface GalaxyBackdropProps {
    scrollProgress: MotionValue<number>;
}

/**
 * Restrained zero-gravity galaxy atmosphere:
 * Subtle opacity cross-fades across muted indigo, teal, and violet nebula tones,
 * slow starfield parallax, and delicate low-contrast orbital hairlines.
 */
export function GalaxyBackdrop({ scrollProgress }: GalaxyBackdropProps) {
    const smoothProgress = useSpring(scrollProgress, {
        stiffness: 65,
        damping: 26,
        restDelta: 0.0005,
    });

    const auroraAOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.75, 0.25, 0.15, 0.55],
    );
    const auroraBOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.15, 0.75, 0.3, 0.2],
    );
    const auroraCOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.12, 0.22, 0.72, 0.65],
    );

    const wheelRotate = useTransform(smoothProgress, [0, 1], [0, 36]);
    const innerWheelRotate = useTransform(smoothProgress, [0, 1], [0, -24]);
    const starsY = useTransform(smoothProgress, [0, 1], [0, -56]);
    const farStarsY = useTransform(smoothProgress, [0, 1], [0, -24]);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#040714]"
        >
            <motion.div
                style={{ opacity: auroraAOpacity }}
                className="galaxy-float-slow absolute -inset-12 will-change-[opacity,transform]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            "radial-gradient(50% 46% at 20% 26%, rgb(99 102 241 / 0.26), transparent 72%), radial-gradient(48% 46% at 80% 34%, rgb(20 184 166 / 0.22), transparent 74%)",
                    }}
                />
            </motion.div>

            <motion.div
                style={{ opacity: auroraBOpacity }}
                className="absolute -inset-12 will-change-[opacity]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            "radial-gradient(52% 48% at 72% 28%, rgb(56 189 248 / 0.22), transparent 72%), radial-gradient(48% 46% at 26% 72%, rgb(45 212 191 / 0.2), transparent 74%)",
                    }}
                />
            </motion.div>

            <motion.div
                style={{ opacity: auroraCOpacity }}
                className="absolute -inset-12 will-change-[opacity]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            "radial-gradient(52% 48% at 30% 32%, rgb(139 92 246 / 0.24), transparent 72%), radial-gradient(50% 48% at 76% 70%, rgb(167 139 250 / 0.18), transparent 74%)",
                    }}
                />
            </motion.div>

            <motion.div
                style={{ y: farStarsY }}
                className="galaxy-stars-far absolute -inset-12 opacity-60 will-change-transform"
            />

            <motion.div
                style={{ y: starsY }}
                className="galaxy-stars absolute -inset-16 opacity-75 will-change-transform"
            />

            <div className="ambient-grid absolute inset-0 opacity-28" />

            <motion.div
                style={{ rotate: wheelRotate }}
                className="absolute left-1/2 top-1/2 h-[110vmax] w-[110vmax] -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-400/10 will-change-transform"
            />

            <motion.div
                style={{ rotate: innerWheelRotate }}
                className="absolute left-1/2 top-1/2 h-[74vmax] w-[74vmax] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/10 will-change-transform"
            />
        </div>
    );
}
