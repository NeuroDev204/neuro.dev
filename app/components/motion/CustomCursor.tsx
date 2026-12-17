"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { EASE_OUT_EXPO } from "./MotionPrimitives";

interface Ripple {
    id: number;
    x: number;
    y: number;
}

export function CustomCursor(): React.JSX.Element | null {
    const reduced = useReducedMotion();
    const [enabled, setEnabled] = useState(false);
    const [visible, setVisible] = useState(false);
    const [ripples, setRipples] = useState<Ripple[]>([]);
    const rippleIdRef = useRef(0);

    const rawX = useMotionValue(-120);
    const rawY = useMotionValue(-120);
    const auraX = useSpring(rawX, { stiffness: 220, damping: 26, mass: 0.4 });
    const auraY = useSpring(rawY, { stiffness: 220, damping: 26, mass: 0.4 });

    const auraBg = useMotionTemplate`radial-gradient(44px circle at ${auraX}px ${auraY}px, rgba(167, 139, 250, 0.16), transparent 75%)`;

    useEffect(() => {
        if (typeof window === "undefined" || reduced) return;
        const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
        const sync = (): void => setEnabled(mq.matches);
        sync();
        mq.addEventListener("change", sync);
        return () => mq.removeEventListener("change", sync);
    }, [reduced]);

    useEffect(() => {
        if (!enabled || reduced) return;

        const onMouseMove = (e: MouseEvent): void => {
            rawX.set(e.clientX);
            rawY.set(e.clientY);
            setVisible(true);
        };

        const onMouseDown = (e: MouseEvent): void => {
            const id = ++rippleIdRef.current;
            setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
            window.setTimeout(() => {
                setRipples((prev) => prev.filter((r) => r.id !== id));
            }, 520);
        };

        const onLeave = (): void => setVisible(false);
        const onEnter = (): void => setVisible(true);

        window.addEventListener("mousemove", onMouseMove, { passive: true });
        window.addEventListener("mousedown", onMouseDown, { passive: true });
        document.addEventListener("mouseleave", onLeave);
        document.addEventListener("mouseenter", onEnter);
        window.addEventListener("blur", onLeave);

        return () => {
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mousedown", onMouseDown);
            document.removeEventListener("mouseleave", onLeave);
            document.removeEventListener("mouseenter", onEnter);
            window.removeEventListener("blur", onLeave);
        };
    }, [enabled, reduced, rawX, rawY]);

    if (!enabled || reduced) return null;

    return (
        <>
            <motion.div
                aria-hidden="true"
                style={{ background: auraBg }}
                animate={{ opacity: visible ? 1 : 0 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="pointer-events-none fixed inset-0 z-30 no-print"
            />
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[58] overflow-hidden no-print">
                <AnimatePresence>
                    {ripples.map((r) => (
                        <motion.span
                            key={r.id}
                            initial={{ opacity: 0.6, scale: 0.25 }}
                            animate={{ opacity: 0, scale: 2.3 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                            style={{ left: r.x - 16, top: r.y - 16 }}
                            className="fixed w-8 h-8 rounded-full border border-[#7C5CBF]/80 dark:border-[#A78BFA]/80"
                        />
                    ))}
                </AnimatePresence>
            </div>
        </>
    );
}
