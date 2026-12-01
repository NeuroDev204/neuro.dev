"use client";

import { motion, useSpring, useTransform, type MotionValue } from "motion/react";
import { EarthGlobe } from "./EarthGlobe";

interface GalaxyBackdropProps {
    scrollProgress: MotionValue<number>;
}

/**
 * Outer-space backdrop featuring real NASA/SolarSystemScope Earth rotating
 * with Vietnam positioned toward the top horizon, deep starfield parallax,
 * and muted nebula glow behind translucent text scrims for clear readability.
 */
export function GalaxyBackdrop({ scrollProgress }: GalaxyBackdropProps) {
    const smoothProgress = useSpring(scrollProgress, {
        stiffness: 65,
        damping: 22,
        restDelta: 0.0005,
    });

    const auroraOpacity = useTransform(
        smoothProgress,
        [0, 0.5, 1],
        [0.55, 0.35, 0.55],
    );
    const starsY = useTransform(smoothProgress, [0, 1], [0, -70]);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#03050e]"
        >
            <motion.div
                style={{ opacity: auroraOpacity }}
                className="absolute inset-0 will-change-[opacity]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            "radial-gradient(50% 45% at 18% 20%, rgb(67 56 202 / 0.22), transparent 72%), radial-gradient(48% 45% at 84% 26%, rgb(13 148 136 / 0.18), transparent 74%)",
                    }}
                />
            </motion.div>

            <motion.div
                style={{ y: starsY }}
                className="galaxy-stars absolute -inset-24 opacity-85 will-change-transform"
            />

            {/* Real 3D NASA Earth oriented with Vietnam at upper sunlit face */}
            <div className="absolute left-1/2 top-[34%] h-[92vmin] w-[92vmin] -translate-x-1/2 sm:h-[112vmin] sm:w-[112vmin] lg:top-[30%] lg:h-[124vmin] lg:w-[124vmin]">
                <EarthGlobe scrollProgress={smoothProgress} />
            </div>

            {/* Subtle top/left readability scrim preserving foreground text contrast */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        "radial-gradient(85% 75% at 50% 42%, rgb(3 5 14 / 0.52) 0%, rgb(3 5 14 / 0.28) 58%, rgb(3 5 14 / 0.65) 100%)",
                }}
            />
        </div>
    );
}
