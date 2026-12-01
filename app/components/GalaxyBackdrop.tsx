"use client";

import { motion, useSpring, useTransform, type MotionValue } from "motion/react";
import { EarthGlobe } from "./EarthGlobe";

interface GalaxyBackdropProps {
    scrollProgress: MotionValue<number>;
}

/**
 * Quiet deep-space backdrop overhead paired with an illuminated NASA night-Earth
 * horizon curving cleanly along only the bottom strip of the viewport.
 */
export function GalaxyBackdrop({ scrollProgress }: GalaxyBackdropProps) {
    const smoothProgress = useSpring(scrollProgress, {
        stiffness: 65,
        damping: 22,
        restDelta: 0.0005,
    });

    const auroraAOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.65, 0.2, 0.14, 0.48],
    );
    const auroraBOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.14, 0.65, 0.22, 0.18],
    );
    const starsY = useTransform(smoothProgress, [0, 1], [0, -56]);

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
                            "radial-gradient(50% 45% at 18% 20%, rgb(99 102 241 / 0.22), transparent 72%), radial-gradient(48% 45% at 82% 28%, rgb(20 184 166 / 0.18), transparent 74%)",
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
                            "radial-gradient(52% 46% at 74% 24%, rgb(56 189 248 / 0.2), transparent 72%), radial-gradient(48% 45% at 24% 62%, rgb(139 92 246 / 0.18), transparent 74%)",
                    }}
                />
            </motion.div>

            <motion.div
                style={{ y: starsY }}
                className="galaxy-stars absolute -inset-24 opacity-80 will-change-transform"
            />

            {/* Illuminated night-Earth horizon curve anchored by viewport height (always ~25vh visible) */}
            <div className="absolute -bottom-[174vh] left-1/2 h-[210vh] w-[210vh] -translate-x-1/2">
                <EarthGlobe scrollProgress={smoothProgress} />
            </div>
        </div>
    );
}
