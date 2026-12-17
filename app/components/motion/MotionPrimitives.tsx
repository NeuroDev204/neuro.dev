"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
    motion,
    useInView,
    useMotionTemplate,
    useMotionValue,
    useReducedMotion,
    useSpring,
} from "motion/react";

export const EASE_OUT_EXPO: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];
const VIEWPORT_ONCE = { once: true, amount: 0.15 } as const;

export function BlurReveal({
    children,
    className = "",
    delay = 0,
    y = 26,
    duration = 0.72,
    immediate = false,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
    y?: number;
    duration?: number;
    immediate?: boolean;
}): React.JSX.Element {
    const reduced = useReducedMotion();
    if (reduced) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            initial={{ opacity: 0, y, filter: "blur(8px)" }}
            {...(immediate
                ? { animate: { opacity: 1, y: 0, filter: "blur(0px)" } }
                : { whileInView: { opacity: 1, y: 0, filter: "blur(0px)" }, viewport: VIEWPORT_ONCE })}
            transition={{ duration, delay, ease: EASE_OUT_EXPO }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function StaggerGroup({
    children,
    className = "",
    staggerDelay = 0.09,
    delayChildren = 0.06,
}: {
    children: ReactNode;
    className?: string;
    staggerDelay?: number;
    delayChildren?: number;
}): React.JSX.Element {
    const reduced = useReducedMotion();
    if (reduced) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            variants={{
                hidden: {},
                visible: { transition: { staggerChildren: staggerDelay, delayChildren } },
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function StaggerItem({
    children,
    className = "",
    preset = "rise",
}: {
    children: ReactNode;
    className?: string;
    preset?: "rise" | "slideRight" | "scalePop" | "flipUp" | "blur";
}): React.JSX.Element {
    const reduced = useReducedMotion();
    if (reduced) {
        return <div className={className}>{children}</div>;
    }

    const variants = {
        rise: {
            hidden: { opacity: 0, y: 26 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_OUT_EXPO } },
        },
        slideRight: {
            hidden: { opacity: 0, x: 36 },
            visible: { opacity: 1, x: 0, transition: { duration: 0.68, ease: EASE_OUT_EXPO } },
        },
        scalePop: {
            hidden: { opacity: 0, scale: 0.9, y: 22 },
            visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.62, ease: EASE_OUT_EXPO } },
        },
        flipUp: {
            hidden: { opacity: 0, y: 28, rotateX: 18, transformPerspective: 900 },
            visible: {
                opacity: 1,
                y: 0,
                rotateX: 0,
                transformPerspective: 900,
                transition: { duration: 0.72, ease: EASE_OUT_EXPO },
            },
        },
        blur: {
            hidden: { opacity: 0, y: 20, filter: "blur(7px)" },
            visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.68, ease: EASE_OUT_EXPO } },
        },
    }[preset];

    return (
        <motion.div variants={variants} className={className}>
            {children}
        </motion.div>
    );
}

export function AnimatedDivider({
    className = "",
    delay = 0.08,
}: {
    className?: string;
    delay?: number;
}): React.JSX.Element {
    const reduced = useReducedMotion();
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.2 });

    if (reduced) {
        return <div aria-hidden="true" className={`h-px w-full bg-zinc-200 dark:bg-zinc-800 ${className}`} />;
    }

    return (
        <div ref={ref} aria-hidden="true" className={`w-full ${className}`}>
            <motion.div
                initial={{ scaleX: 0 }}
                animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.85, delay, ease: EASE_OUT_EXPO }}
                className="h-px w-full bg-zinc-200 dark:bg-zinc-800 origin-left"
            />
        </div>
    );
}

export function CountUpValue({
    value,
    className = "",
    durationMs = 1350,
}: {
    value: string;
    className?: string;
    durationMs?: number;
}): React.JSX.Element {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.4 });
    const reduced = useReducedMotion();

    const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
    const target = match ? parseFloat(match[1]) : null;
    const decimals = match && match[1].includes(".") ? match[1].split(".")[1].length : 0;
    const suffix = match ? match[2] : "";

    const [display, setDisplay] = useState<string>(
        reduced || target === null ? value : `${(0).toFixed(decimals)}${suffix}`,
    );

    useEffect(() => {
        if (reduced || target === null) {
            setDisplay(value);
            return;
        }
        if (!inView) return;

        let raf = 0;
        const start = performance.now();
        const tick = (now: number): void => {
            const progress = Math.min((now - start) / durationMs, 1);
            const eased = 1 - (1 - progress) ** 4;
            setDisplay(`${(target * eased).toFixed(decimals)}${suffix}`);
            if (progress < 1) {
                raf = requestAnimationFrame(tick);
            } else {
                setDisplay(value);
            }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [inView, reduced, target, decimals, suffix, value, durationMs]);

    return (
        <span ref={ref} className={className}>
            {display}
        </span>
    );
}

export function TiltCard({
    children,
    className = "",
    spotlightColor = "rgba(37, 99, 235, 0.06)",
    maxTilt = 5,
}: {
    children: ReactNode;
    className?: string;
    spotlightColor?: string;
    maxTilt?: number;
}): React.JSX.Element {
    const reduced = useReducedMotion();
    const mouseX = useMotionValue(-260);
    const mouseY = useMotionValue(-260);
    const rawRotateX = useMotionValue(0);
    const rawRotateY = useMotionValue(0);
    const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 20 });
    const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 20 });
    const spotlightBg = useMotionTemplate`radial-gradient(180px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 68%)`;

    if (reduced) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const lx = e.clientX - rect.left;
                const ly = e.clientY - rect.top;
                mouseX.set(lx);
                mouseY.set(ly);
                rawRotateY.set((lx / rect.width - 0.5) * maxTilt * 2);
                rawRotateX.set(-(ly / rect.height - 0.5) * maxTilt * 2);
            }}
            onMouseLeave={() => {
                mouseX.set(-260);
                mouseY.set(-260);
                rawRotateX.set(0);
                rawRotateY.set(0);
            }}
            style={{ rotateX, rotateY, transformPerspective: 1000 }}
            className={`group/tilt relative overflow-hidden will-change-transform ${className}`}
        >
            <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
                style={{ background: spotlightBg }}
            />
            <div className="relative z-10 h-full">{children}</div>
        </motion.div>
    );
}

export function Magnetic({
    children,
    className = "",
    strength = 0.22,
}: {
    children: ReactNode;
    className?: string;
    strength?: number;
}): React.JSX.Element {
    const reduced = useReducedMotion();
    const rawX = useMotionValue(0);
    const rawY = useMotionValue(0);
    const x = useSpring(rawX, { stiffness: 220, damping: 16, mass: 0.4 });
    const y = useSpring(rawY, { stiffness: 220, damping: 16, mass: 0.4 });

    if (reduced) {
        return <div className={`inline-block ${className}`}>{children}</div>;
    }

    return (
        <motion.div
            onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                rawX.set((e.clientX - rect.left - rect.width / 2) * strength);
                rawY.set((e.clientY - rect.top - rect.height / 2) * strength);
            }}
            onMouseLeave={() => {
                rawX.set(0);
                rawY.set(0);
            }}
            style={{ x, y }}
            className={`inline-block ${className}`}
        >
            {children}
        </motion.div>
    );
}
