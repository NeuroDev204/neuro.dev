"use client";

import { motion, useTransform, type MotionValue } from "motion/react";

interface GalaxyBackdropProps {
    scrollProgress: MotionValue<number>;
}

/**
 * Calm, uncluttered deep-space canvas: two muted stationary nebula washes
 * and a sparse slow-drifting star layer with zero spinning rings or grid noise.
 */
export function GalaxyBackdrop({ scrollProgress }: GalaxyBackdropProps) {
    const starsY = useTransform(scrollProgress, [0, 1], [0, -32]);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#050814]"
        >
            <div
                className="absolute inset-0"
                style={{
                    backgroundImage:
                        "radial-gradient(52% 44% at 18% 18%, rgb(99 102 241 / 0.16), transparent 72%), radial-gradient(48% 44% at 84% 74%, rgb(20 184 166 / 0.12), transparent 74%)",
                }}
            />
            <motion.div
                style={{ y: starsY }}
                className="galaxy-stars-quiet absolute -inset-10 opacity-70 will-change-transform"
            />
        </div>
    );
}
