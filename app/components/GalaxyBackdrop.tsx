"use client";

import { motion, useSpring, useTransform, type MotionValue } from "motion/react";

interface GalaxyBackdropProps {
    scrollProgress: MotionValue<number>;
}

/**
 * Planetary horizon galaxy backdrop:
 * A giant luminous curved Earth dome sits along the lower horizon and rotates
 * counter-clockwise on its axis as you scroll, paired with deep nebula glow
 * and a softly drifting starfield overhead (zero heavy shader filters).
 */
export function GalaxyBackdrop({ scrollProgress }: GalaxyBackdropProps) {
    const smoothProgress = useSpring(scrollProgress, {
        stiffness: 56,
        damping: 20,
        mass: 0.55,
        restDelta: 0.0005,
    });

    const auroraAOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.72, 0.22, 0.15, 0.52],
    );
    const auroraBOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.14, 0.72, 0.26, 0.18],
    );
    const auroraCOpacity = useTransform(
        smoothProgress,
        [0, 0.35, 0.7, 1],
        [0.12, 0.2, 0.68, 0.62],
    );

    // Earth spins counter-clockwise in sync with sections arching right -> center -> left
    const planetRotate = useTransform(smoothProgress, [0, 1], [0, -72]);
    const skyRotate = useTransform(smoothProgress, [0, 1], [0, 10]);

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
                            "radial-gradient(50% 46% at 22% 24%, rgb(99 102 241 / 0.24), transparent 72%), radial-gradient(48% 46% at 80% 30%, rgb(20 184 166 / 0.2), transparent 74%)",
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
                            "radial-gradient(52% 48% at 72% 26%, rgb(56 189 248 / 0.22), transparent 72%), radial-gradient(48% 46% at 24% 68%, rgb(45 212 191 / 0.18), transparent 74%)",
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
                            "radial-gradient(52% 48% at 32% 28%, rgb(139 92 246 / 0.22), transparent 72%), radial-gradient(50% 48% at 74% 68%, rgb(167 139 250 / 0.16), transparent 74%)",
                    }}
                />
            </motion.div>

            <motion.div
                style={{ rotate: skyRotate }}
                className="galaxy-stars absolute -inset-24 opacity-80 will-change-transform"
            />

            {/* Curved Rotating Planet Earth Horizon */}
            <motion.div
                style={{ rotate: planetRotate }}
                className="absolute left-1/2 top-[68%] h-[160vmax] w-[160vmax] -translate-x-1/2 rounded-full border border-teal-300/25 will-change-transform"
            >
                {/* Atmospheric limb glow */}
                <div
                    className="h-full w-full rounded-full"
                    style={{
                        background:
                            "radial-gradient(circle at 50% 50%, rgb(6 12 34 / 0.96) 56%, rgb(15 44 82 / 0.65) 84%, rgb(45 212 191 / 0.22) 98%, rgb(165 243 252 / 0.32) 100%)",
                        boxShadow:
                            "0 -18px 90px -12px rgb(45 212 191 / 0.24), inset 0 24px 80px -12px rgb(94 234 212 / 0.22)",
                    }}
                />

                {/* Latitude & orbital rings spinning with Earth */}
                <div className="absolute inset-[7%] rounded-full border border-dashed border-cyan-300/15" />
                <div className="absolute inset-[16%] rounded-full border border-indigo-300/12" />
                <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-teal-300/18 to-transparent" />
                <div className="absolute inset-y-0 left-1/2 w-px bg-gradient-to-b from-teal-300/20 via-transparent to-violet-300/18" />

                {/* Luminous meridian nodes riding along Earth's surface */}
                <span className="absolute left-[18%] top-[14%] h-2 w-2 rounded-full bg-teal-300/75 shadow-[0_0_16px_4px_rgba(45,212,191,0.55)]" />
                <span className="absolute right-[22%] top-[10%] h-1.5 w-1.5 rounded-full bg-cyan-200/75 shadow-[0_0_14px_3px_rgba(165,243,252,0.55)]" />
                <span className="absolute left-[46%] top-[4%] h-2 w-2 rounded-full bg-violet-300/70 shadow-[0_0_14px_4px_rgba(167,139,250,0.5)]" />
                <span className="absolute bottom-[16%] right-[18%] h-2 w-2 rounded-full bg-teal-300/70 shadow-[0_0_14px_4px_rgba(45,212,191,0.5)]" />
            </motion.div>
        </div>
    );
}
