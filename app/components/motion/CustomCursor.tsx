"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { LuArrowUpRight } from "react-icons/lu";
import { computeLabelPlacement, computeSnapTarget, type CursorMode } from "./cursorGeometry";
import { EASE_OUT_EXPO } from "./MotionPrimitives";

interface Ripple {
    id: number;
    x: number;
    y: number;
}

const INTERACTIVE_SELECTOR = "a, button, [role='button'], [data-cursor-snap]";
const TEXT_INPUT_SELECTOR = "input:not([type='button']):not([type='submit']), textarea, [contenteditable='true']";

export function CustomCursor(): React.JSX.Element | null {
    const reduced = useReducedMotion();

    const [enabled, setEnabled] = useState(false);
    const [visible, setVisible] = useState(false);
    const [pressed, setPressed] = useState(false);
    const [mode, setMode] = useState<CursorMode>("default");
    const [label, setLabel] = useState("");
    const [flipLeft, setFlipLeft] = useState(false);
    const [flipTop, setFlipTop] = useState(false);
    const [ripples, setRipples] = useState<Ripple[]>([]);

    const rippleIdRef = useRef(0);
    const modeRef = useRef<CursorMode>("default");
    const labelRef = useRef("");
    const pointerRef = useRef({ x: -120, y: -120 });

    const rawX = useMotionValue(-120);
    const rawY = useMotionValue(-120);

    const frameTargetX = useMotionValue(-120);
    const frameTargetY = useMotionValue(-120);
    const frameTargetW = useMotionValue(26);
    const frameTargetH = useMotionValue(26);
    const frameTargetR = useMotionValue(6);

    const frameX = useSpring(frameTargetX, { stiffness: 360, damping: 30, mass: 0.4 });
    const frameY = useSpring(frameTargetY, { stiffness: 360, damping: 30, mass: 0.4 });
    const frameW = useSpring(frameTargetW, { stiffness: 320, damping: 28, mass: 0.42 });
    const frameH = useSpring(frameTargetH, { stiffness: 320, damping: 28, mass: 0.42 });
    const frameR = useSpring(frameTargetR, { stiffness: 320, damping: 28, mass: 0.42 });

    const coreX = useSpring(rawX, { stiffness: 1000, damping: 42, mass: 0.1 });
    const coreY = useSpring(rawY, { stiffness: 1000, damping: 42, mass: 0.1 });
    const pillX = useSpring(rawX, { stiffness: 600, damping: 40, mass: 0.2 });
    const pillY = useSpring(rawY, { stiffness: 600, damping: 40, mass: 0.2 });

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

        const setNextMode = (next: CursorMode): void => {
            if (modeRef.current !== next) {
                modeRef.current = next;
                setMode(next);
            }
        };

        const setNextLabel = (next: string): void => {
            if (labelRef.current !== next) {
                labelRef.current = next;
                setLabel(next);
            }
        };

        const inspectTarget = (target: EventTarget | null, px: number, py: number): void => {
            const placement = computeLabelPlacement(
                { x: px, y: py },
                { width: window.innerWidth, height: window.innerHeight },
            );
            setFlipLeft(placement.flipLeft);
            setFlipTop(placement.flipTop);

            if (!(target instanceof Element)) {
                setNextMode("default");
                setNextLabel("");
                frameTargetX.set(px);
                frameTargetY.set(py);
                frameTargetW.set(26);
                frameTargetH.set(26);
                frameTargetR.set(6);
                return;
            }

            const cursorLabel = target.closest("[data-cursor-label]")?.getAttribute("data-cursor-label") ?? "";
            setNextLabel(cursorLabel);

            if (target.closest(TEXT_INPUT_SELECTOR)) {
                setNextMode("text");
                frameTargetX.set(px);
                frameTargetY.set(py);
                frameTargetW.set(3);
                frameTargetH.set(22);
                frameTargetR.set(2);
                return;
            }

            const interactive = target.closest(INTERACTIVE_SELECTOR);
            if (interactive) {
                const rect = interactive.getBoundingClientRect();
                const computed = window.getComputedStyle(interactive);
                const parsedRadius = parseFloat(computed.borderRadius) || 8;
                const isCompact = rect.width <= 46 && rect.height <= 46;
                const snap = computeSnapTarget(
                    {
                        left: rect.left,
                        top: rect.top,
                        width: rect.width,
                        height: rect.height,
                        borderRadius: parsedRadius,
                    },
                    { x: px, y: py },
                    isCompact,
                );
                if (snap) {
                    setNextMode("snap");
                    frameTargetX.set(snap.x);
                    frameTargetY.set(snap.y);
                    frameTargetW.set(snap.width);
                    frameTargetH.set(snap.height);
                    frameTargetR.set(snap.borderRadius);
                    return;
                }
                setNextMode("reticle");
                frameTargetX.set(px);
                frameTargetY.set(py);
                frameTargetW.set(30);
                frameTargetH.set(30);
                frameTargetR.set(8);
                return;
            }

            setNextMode("default");
            frameTargetX.set(px);
            frameTargetY.set(py);
            frameTargetW.set(26);
            frameTargetH.set(26);
            frameTargetR.set(6);
        };

        const onMouseMove = (e: MouseEvent): void => {
            const { clientX: px, clientY: py } = e;
            pointerRef.current = { x: px, y: py };
            rawX.set(px);
            rawY.set(py);
            setVisible(true);
            inspectTarget(e.target, px, py);
        };

        const onScroll = (): void => {
            const { x: px, y: py } = pointerRef.current;
            if (px < 0 || py < 0) return;
            inspectTarget(document.elementFromPoint(px, py), px, py);
        };

        const onMouseDown = (e: MouseEvent): void => {
            setPressed(true);
            const id = ++rippleIdRef.current;
            setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
            window.setTimeout(() => {
                setRipples((prev) => prev.filter((r) => r.id !== id));
            }, 480);
        };

        const onMouseUp = (): void => setPressed(false);
        const onLeave = (): void => {
            setVisible(false);
            setPressed(false);
            setNextLabel("");
            setNextMode("default");
        };
        const onEnter = (): void => setVisible(true);

        window.addEventListener("mousemove", onMouseMove, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true, capture: true });
        window.addEventListener("mousedown", onMouseDown, { passive: true });
        window.addEventListener("mouseup", onMouseUp, { passive: true });
        document.addEventListener("mouseleave", onLeave);
        document.addEventListener("mouseenter", onEnter);
        window.addEventListener("blur", onLeave);

        return () => {
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("mousedown", onMouseDown);
            window.removeEventListener("mouseup", onMouseUp);
            document.removeEventListener("mouseleave", onLeave);
            document.removeEventListener("mouseenter", onEnter);
            window.removeEventListener("blur", onLeave);
        };
    }, [enabled, reduced, rawX, rawY, frameTargetX, frameTargetY, frameTargetW, frameTargetH, frameTargetR]);

    if (!enabled || reduced) return null;

    const showLabel = visible && Boolean(label);

    return (
        <>
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[58] overflow-hidden no-print">
                <AnimatePresence>
                    {ripples.map((r) => (
                        <motion.span
                            key={r.id}
                            initial={{ opacity: 0.55, scale: 0.3 }}
                            animate={{ opacity: 0, scale: 2.1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                            style={{ left: r.x - 16, top: r.y - 16 }}
                            className="fixed w-8 h-8 rounded-lg border border-[#2563EB] dark:border-[#60A5FA]"
                        />
                    ))}
                </AnimatePresence>
            </div>

            <motion.div
                aria-hidden="true"
                style={{ x: frameX, y: frameY }}
                animate={{ opacity: visible ? 1 : 0 }}
                transition={{ duration: 0.15 }}
                className="pointer-events-none fixed top-0 left-0 z-[60] will-change-transform no-print"
            >
                <div className="-translate-x-1/2 -translate-y-1/2">
                    <motion.div
                        style={{ width: frameW, height: frameH, borderRadius: frameR }}
                        animate={{ scale: pressed ? 0.9 : 1 }}
                        transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                        className={`transition-[background-color,border-color] duration-200 ${
                            mode === "snap"
                                ? "border-[1.5px] border-[#2563EB]/75 dark:border-[#60A5FA]/80 bg-[#2563EB]/[0.05] dark:bg-[#60A5FA]/[0.08]"
                                : mode === "reticle"
                                  ? "border-[1.5px] border-[#2563EB]/80 dark:border-[#60A5FA]/85 bg-[#2563EB]/[0.06]"
                                  : mode === "text"
                                    ? "border-0 bg-[#2563EB]/85 dark:bg-[#60A5FA]/90"
                                    : "border border-zinc-900/25 dark:border-zinc-100/30 bg-transparent"
                        }`}
                    />
                </div>
            </motion.div>

            <motion.div
                aria-hidden="true"
                style={{ x: pillX, y: pillY }}
                className="pointer-events-none fixed top-0 left-0 z-[61] will-change-transform no-print"
            >
                <motion.div
                    initial={false}
                    animate={{
                        opacity: showLabel ? 1 : 0,
                        scale: showLabel ? (pressed ? 0.94 : 1) : 0.88,
                    }}
                    transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                    className={`absolute inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-950/90 dark:bg-zinc-100/95 text-white dark:text-zinc-950 text-[11px] font-mono font-medium shadow-md whitespace-nowrap ${
                        flipLeft ? "right-4" : "left-4"
                    } ${flipTop ? "bottom-4" : "top-4"}`}
                >
                    <span>{label}</span>
                    <LuArrowUpRight className="w-3 h-3 shrink-0 text-[#60A5FA] dark:text-[#2563EB]" aria-hidden />
                </motion.div>
            </motion.div>

            <motion.div
                aria-hidden="true"
                style={{ x: coreX, y: coreY }}
                animate={{
                    opacity: visible ? (mode === "text" ? 0 : mode === "snap" ? 0.5 : 1) : 0,
                    scale: pressed ? 1.35 : 1,
                }}
                transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                className="pointer-events-none fixed top-0 left-0 z-[62] -ml-[2.5px] -mt-[2.5px] w-[5px] h-[5px] rounded-[1.5px] bg-[#2563EB] dark:bg-[#60A5FA] will-change-transform no-print"
            />
        </>
    );
}
