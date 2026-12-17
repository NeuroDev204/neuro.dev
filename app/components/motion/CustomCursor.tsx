"use client";

import { useEffect, useRef, useState } from "react";
import {
    AnimatePresence,
    motion,
    useMotionTemplate,
    useMotionValue,
    useReducedMotion,
    useSpring,
} from "motion/react";
import { LuArrowUpRight } from "react-icons/lu";
import { useTheme } from "../ThemeContext";
import { computeLabelPlacement, computeSnapTarget, type CursorMode } from "./cursorGeometry";
import { EASE_OUT_EXPO } from "./MotionPrimitives";

interface Orb {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    size: number;
    hue: "blue" | "indigo";
}

interface Ripple {
    id: number;
    x: number;
    y: number;
}

const INTERACTIVE_SELECTOR = "a, button, [role='button'], [data-cursor-snap]";
const TEXT_INPUT_SELECTOR = "input:not([type='button']):not([type='submit']), textarea, [contenteditable='true']";

export function CustomCursor(): React.JSX.Element | null {
    const { isDark } = useTheme();
    const reduced = useReducedMotion();

    const [enabled, setEnabled] = useState(false);
    const [visible, setVisible] = useState(false);
    const [pressed, setPressed] = useState(false);
    const [mode, setMode] = useState<CursorMode>("default");
    const [label, setLabel] = useState("");
    const [flipLeft, setFlipLeft] = useState(false);
    const [flipTop, setFlipTop] = useState(false);
    const [ripples, setRipples] = useState<Ripple[]>([]);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const isDarkRef = useRef(isDark);
    const rippleIdRef = useRef(0);
    const modeRef = useRef<CursorMode>("default");
    const labelRef = useRef("");
    const pointerRef = useRef({ x: -120, y: -120 });

    const rawX = useMotionValue(-120);
    const rawY = useMotionValue(-120);
    const glowX = useSpring(rawX, { stiffness: 140, damping: 24, mass: 0.5 });
    const glowY = useSpring(rawY, { stiffness: 140, damping: 24, mass: 0.5 });

    const ringTargetX = useMotionValue(-120);
    const ringTargetY = useMotionValue(-120);
    const ringTargetW = useMotionValue(28);
    const ringTargetH = useMotionValue(28);
    const ringTargetR = useMotionValue(14);

    const ringX = useSpring(ringTargetX, { stiffness: 320, damping: 28, mass: 0.45 });
    const ringY = useSpring(ringTargetY, { stiffness: 320, damping: 28, mass: 0.45 });
    const ringW = useSpring(ringTargetW, { stiffness: 290, damping: 27, mass: 0.48 });
    const ringH = useSpring(ringTargetH, { stiffness: 290, damping: 27, mass: 0.48 });
    const ringR = useSpring(ringTargetR, { stiffness: 290, damping: 27, mass: 0.48 });

    const dotX = useSpring(rawX, { stiffness: 950, damping: 40, mass: 0.12 });
    const dotY = useSpring(rawY, { stiffness: 950, damping: 40, mass: 0.12 });
    const pillX = useSpring(rawX, { stiffness: 580, damping: 40, mass: 0.22 });
    const pillY = useSpring(rawY, { stiffness: 580, damping: 40, mass: 0.22 });

    const spotlightBg = useMotionTemplate`radial-gradient(180px circle at ${glowX}px ${glowY}px, ${
        isDark ? "rgba(99, 102, 241, 0.08)" : "rgba(124, 92, 191, 0.04)"
    }, transparent 70%)`;

    useEffect(() => {
        isDarkRef.current = isDark;
    }, [isDark]);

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

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d") ?? null;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const resizeCanvas = (): void => {
            if (!canvas) return;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(window.innerWidth * dpr);
            canvas.height = Math.floor(window.innerHeight * dpr);
            canvas.style.width = `${window.innerWidth}px`;
            canvas.style.height = `${window.innerHeight}px`;
        };
        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        const orbs: Orb[] = [];
        let rafId = 0;
        let animating = false;
        let prevX = -1;
        let prevY = -1;

        const drawFrame = (): void => {
            if (!ctx || !canvas) {
                animating = false;
                return;
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

            const dark = isDarkRef.current;
            const rgb = dark ? "167, 139, 250" : "124, 92, 191";
            for (let i = orbs.length - 1; i >= 0; i--) {
                const o = orbs[i];
                o.x += o.vx;
                o.y += o.vy;
                o.vx *= 0.95;
                o.vy *= 0.95;
                o.life -= 0.026;
                if (o.life <= 0) {
                    orbs.splice(i, 1);
                }
            }

            ctx.lineWidth = 0.9;
            for (let i = 0; i < orbs.length; i++) {
                for (let j = i + 1; j < orbs.length; j++) {
                    const a = orbs[i];
                    const b = orbs[j];
                    const dist = Math.hypot(a.x - b.x, a.y - b.y);
                    if (dist < 62) {
                        const lineAlpha = (1 - dist / 62) * Math.min(a.life, b.life) * (dark ? 0.45 : 0.34);
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.strokeStyle = `rgba(${rgb}, ${lineAlpha.toFixed(3)})`;
                        ctx.stroke();
                    }
                }
            }

            for (let i = 0; i < orbs.length; i++) {
                const o = orbs[i];
                const alpha = o.life * (dark ? 0.72 : 0.52);
                ctx.beginPath();
                ctx.arc(o.x, o.y, Math.max(0.7, o.size * o.life), 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
                ctx.fill();
            }

            if (orbs.length > 0) {
                rafId = requestAnimationFrame(drawFrame);
            } else {
                animating = false;
            }
        };

        const ensureAnimating = (): void => {
            if (!animating) {
                animating = true;
                rafId = requestAnimationFrame(drawFrame);
            }
        };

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
                ringTargetX.set(px);
                ringTargetY.set(py);
                ringTargetW.set(28);
                ringTargetH.set(28);
                ringTargetR.set(14);
                return;
            }

            const cursorLabel = target.closest("[data-cursor-label]")?.getAttribute("data-cursor-label") ?? "";
            setNextLabel(cursorLabel);

            if (target.closest(TEXT_INPUT_SELECTOR)) {
                setNextMode("text");
                ringTargetX.set(px);
                ringTargetY.set(py);
                ringTargetW.set(3);
                ringTargetH.set(22);
                ringTargetR.set(3);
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
                    ringTargetX.set(snap.x);
                    ringTargetY.set(snap.y);
                    ringTargetW.set(snap.width);
                    ringTargetH.set(snap.height);
                    ringTargetR.set(snap.borderRadius);
                    return;
                }
                setNextMode("reticle");
                ringTargetX.set(px);
                ringTargetY.set(py);
                ringTargetW.set(32);
                ringTargetH.set(32);
                ringTargetR.set(16);
                return;
            }

            setNextMode("default");
            ringTargetX.set(px);
            ringTargetY.set(py);
            ringTargetW.set(28);
            ringTargetH.set(28);
            ringTargetR.set(14);
        };

        const onMouseMove = (e: MouseEvent): void => {
            const { clientX: px, clientY: py } = e;
            pointerRef.current = { x: px, y: py };
            rawX.set(px);
            rawY.set(py);
            setVisible(true);
            inspectTarget(e.target, px, py);

            if (prevX >= 0 && prevY >= 0) {
                const dx = px - prevX;
                const dy = py - prevY;
                const dist = Math.hypot(dx, dy);
                if (dist > 6 && orbs.length < 36) {
                    orbs.push({
                        x: px + (Math.random() - 0.5) * 4,
                        y: py + (Math.random() - 0.5) * 4,
                        vx: -dx * 0.03 + (Math.random() - 0.5) * 0.6,
                        vy: -dy * 0.03 + (Math.random() - 0.5) * 0.6,
                        life: 0.85,
                        size: 2.2 + Math.random() * 1.4,
                        hue: orbs.length % 2 === 0 ? "blue" : "indigo",
                    });
                    ensureAnimating();
                }
            }
            prevX = px;
            prevY = py;
        };

        const onScroll = (): void => {
            const { x: px, y: py } = pointerRef.current;
            if (px < 0 || py < 0) return;
            inspectTarget(document.elementFromPoint(px, py), px, py);
        };

        const onMouseDown = (e: MouseEvent): void => {
            setPressed(true);
            const id = ++rippleIdRef.current;
            setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
            for (let i = 0; i < 8; i++) {
                const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.25;
                const speed = 1.8 + Math.random() * 1.8;
                orbs.push({
                    x: e.clientX,
                    y: e.clientY,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 0.95,
                    size: 2.1 + Math.random() * 1.3,
                    hue: i % 2 === 0 ? "blue" : "indigo",
                });
            }
            ensureAnimating();
            window.setTimeout(() => {
                setRipples((prev) => prev.filter((r) => r.id !== id));
            }, 600);
        };

        const onMouseUp = (): void => setPressed(false);
        const onLeave = (): void => {
            setVisible(false);
            setPressed(false);
            setNextLabel("");
            setNextMode("default");
            prevX = -1;
            prevY = -1;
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
            window.removeEventListener("resize", resizeCanvas);
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("mousedown", onMouseDown);
            window.removeEventListener("mouseup", onMouseUp);
            document.removeEventListener("mouseleave", onLeave);
            document.removeEventListener("mouseenter", onEnter);
            window.removeEventListener("blur", onLeave);
            cancelAnimationFrame(rafId);
        };
    }, [enabled, reduced, rawX, rawY, ringTargetX, ringTargetY, ringTargetW, ringTargetH, ringTargetR]);

    if (!enabled || reduced) return null;

    const showLabel = visible && Boolean(label);

    return (
        <>
            <motion.div
                aria-hidden="true"
                style={{ background: spotlightBg }}
                animate={{ opacity: visible ? 1 : 0 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                className="pointer-events-none fixed inset-0 z-30 no-print"
            />
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[55] no-print" />
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[58] overflow-hidden no-print">
                <AnimatePresence>
                    {ripples.map((r) => (
                        <motion.span
                            key={r.id}
                            initial={{ opacity: 0.6, scale: 0.25 }}
                            animate={{ opacity: 0, scale: 2.4 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                            style={{ left: r.x - 18, top: r.y - 18 }}
                            className="fixed w-9 h-9 rounded-full border border-[#7C5CBF]/80 dark:border-[#A78BFA]/80"
                        />
                    ))}
                    {ripples.map((r) => (
                        <motion.span
                            key={`${r.id}-outer`}
                            initial={{ opacity: 0.4, scale: 0.2 }}
                            animate={{ opacity: 0, scale: 3.1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.7, delay: 0.06, ease: EASE_OUT_EXPO }}
                            style={{ left: r.x - 18, top: r.y - 18 }}
                            className="fixed w-9 h-9 rounded-full border border-[#7C5CBF]/50 dark:border-[#A78BFA]/50"
                        />
                    ))}
                </AnimatePresence>
            </div>
            <motion.div
                aria-hidden="true"
                style={{ x: ringX, y: ringY }}
                animate={{ opacity: visible ? 1 : 0 }}
                transition={{ duration: 0.16 }}
                className="pointer-events-none fixed top-0 left-0 z-[60] will-change-transform no-print"
            >
                <div className="-translate-x-1/2 -translate-y-1/2">
                    <motion.div
                        style={{ width: ringW, height: ringH, borderRadius: ringR }}
                        animate={{ scale: pressed ? 0.88 : 1 }}
                        transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                        className={`transition-[background-color,border-color,box-shadow] duration-200 ${
                            mode === "snap"
                                ? "border-[1.5px] border-indigo-500/75 dark:border-indigo-400/80 bg-[#7C5CBF]/[0.06] dark:bg-indigo-400/[0.1]"
                                : mode === "reticle"
                                  ? "border-[1.5px] border-[#7C5CBF]/85 dark:border-[#A78BFA]/85 bg-[#7C5CBF]/[0.06]"
                                  : mode === "text"
                                    ? "border-0 bg-[#7C5CBF]/85 dark:bg-[#A78BFA]/90"
                                    : "border-[1.5px] border-indigo-500/35 dark:border-indigo-400/40 bg-transparent"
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
                        scale: showLabel ? (pressed ? 0.94 : 1) : 0.86,
                    }}
                    transition={{ duration: 0.15, ease: EASE_OUT_EXPO }}
                    className={`absolute inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#18181B]/92 dark:bg-zinc-100/95 text-white dark:text-zinc-950 text-[11px] font-medium shadow-md whitespace-nowrap ${
                        flipLeft ? "right-4" : "left-4"
                    } ${flipTop ? "bottom-4" : "top-4"}`}
                >
                    <span>{label}</span>
                    <LuArrowUpRight className="w-3 h-3 shrink-0 text-indigo-400 dark:text-[#7C5CBF]" aria-hidden />
                </motion.div>
            </motion.div>
            <motion.div
                aria-hidden="true"
                style={{ x: dotX, y: dotY }}
                animate={{
                    opacity: visible ? (mode === "text" ? 0 : mode === "snap" ? 0.55 : 1) : 0,
                    scale: pressed ? 1.4 : 1,
                }}
                transition={{ duration: 0.15, ease: EASE_OUT_EXPO }}
                className="pointer-events-none fixed top-0 left-0 z-[62] -ml-[3px] -mt-[3px] w-[6px] h-[6px] rounded-full bg-indigo-600 dark:bg-indigo-400 shadow-[0_0_8px_rgba(79,70,229,0.5)] will-change-transform no-print"
            />
        </>
    );
}
