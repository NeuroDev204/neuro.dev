"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { LuArrowUpRight } from "react-icons/lu";
import { useTheme } from "../ThemeContext";
import { computeLabelPlacement, computeSnapTarget, type CursorMode } from "./cursorGeometry";
import { EASE_OUT_EXPO } from "./MotionPrimitives";

interface TrailPoint {
    x: number;
    y: number;
    life: number;
}

interface Spark {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    size: number;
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
    const glowX = useSpring(rawX, { stiffness: 160, damping: 26, mass: 0.45 });
    const glowY = useSpring(rawY, { stiffness: 160, damping: 26, mass: 0.45 });

    const ringTargetX = useMotionValue(-120);
    const ringTargetY = useMotionValue(-120);
    const ringTargetW = useMotionValue(32);
    const ringTargetH = useMotionValue(32);
    const ringTargetR = useMotionValue(16);
    const ringTargetRot = useMotionValue(0);

    const ringX = useSpring(ringTargetX, { stiffness: 320, damping: 28, mass: 0.45 });
    const ringY = useSpring(ringTargetY, { stiffness: 320, damping: 28, mass: 0.45 });
    const ringW = useSpring(ringTargetW, { stiffness: 290, damping: 27, mass: 0.48 });
    const ringH = useSpring(ringTargetH, { stiffness: 290, damping: 27, mass: 0.48 });
    const ringR = useSpring(ringTargetR, { stiffness: 290, damping: 27, mass: 0.48 });
    const ringRot = useSpring(ringTargetRot, { stiffness: 290, damping: 26, mass: 0.46 });

    const dotX = useSpring(rawX, { stiffness: 950, damping: 40, mass: 0.12 });
    const dotY = useSpring(rawY, { stiffness: 950, damping: 40, mass: 0.12 });
    const pillX = useSpring(rawX, { stiffness: 580, damping: 40, mass: 0.22 });
    const pillY = useSpring(rawY, { stiffness: 580, damping: 40, mass: 0.22 });

    const spotlightBg = useMotionTemplate`radial-gradient(160px circle at ${glowX}px ${glowY}px, ${
        isDark ? "rgba(59, 130, 246, 0.065)" : "rgba(37, 99, 235, 0.032)"
    }, transparent 68%)`;

    useEffect(() => {
        isDarkRef.current = isDark;
    }, [isDark]);

    useEffect(() => {
        if (typeof window === "undefined" || reduced) {
            setEnabled(false);
            return;
        }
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

        const trail: TrailPoint[] = [];
        const sparks: Spark[] = [];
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
            const rgb = dark ? "96, 165, 250" : "37, 99, 235";

            for (let i = trail.length - 1; i >= 0; i--) {
                trail[i].life -= 0.055;
                if (trail[i].life <= 0) trail.splice(i, 1);
            }

            if (trail.length >= 2) {
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                for (let i = 1; i < trail.length; i++) {
                    const a = trail[i - 1];
                    const b = trail[i];
                    const ratio = i / trail.length;
                    const alpha = Math.min(b.life, a.life) * ratio * (dark ? 0.42 : 0.28);
                    if (alpha <= 0.005) continue;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
                    ctx.lineWidth = Math.max(0.6, ratio * 2.4 * b.life);
                    ctx.stroke();
                }
            }

            for (let i = sparks.length - 1; i >= 0; i--) {
                const sp = sparks[i];
                sp.x += sp.vx;
                sp.y += sp.vy;
                sp.vx *= 0.94;
                sp.vy *= 0.94;
                sp.life -= 0.036;
                if (sp.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                const alpha = sp.life * (dark ? 0.65 : 0.45);
                ctx.beginPath();
                ctx.arc(sp.x, sp.y, Math.max(0.5, sp.size * sp.life), 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
                ctx.fill();
            }

            if (trail.length > 0 || sparks.length > 0) {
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
                ringTargetW.set(32);
                ringTargetH.set(32);
                ringTargetR.set(16);
                ringTargetRot.set(0);
                return;
            }

            const cursorLabel = target.closest("[data-cursor-label]")?.getAttribute("data-cursor-label") ?? "";
            setNextLabel(cursorLabel);

            if (target.closest(TEXT_INPUT_SELECTOR)) {
                setNextMode("text");
                ringTargetX.set(px);
                ringTargetY.set(py);
                ringTargetW.set(4);
                ringTargetH.set(24);
                ringTargetR.set(4);
                ringTargetRot.set(0);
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
                    ringTargetRot.set(snap.rotate);
                    return;
                }
                setNextMode("reticle");
                ringTargetX.set(px);
                ringTargetY.set(py);
                ringTargetW.set(28);
                ringTargetH.set(28);
                ringTargetR.set(8);
                ringTargetRot.set(45);
                return;
            }

            setNextMode("default");
            ringTargetX.set(px);
            ringTargetY.set(py);
            ringTargetW.set(32);
            ringTargetH.set(32);
            ringTargetR.set(16);
            ringTargetRot.set(0);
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
                if (dist > 3) {
                    trail.push({ x: px, y: py, life: 1 });
                    if (trail.length > 18) trail.shift();
                    if (dist > 14 && sparks.length < 22) {
                        const count = dist > 32 ? 2 : 1;
                        for (let i = 0; i < count; i++) {
                            sparks.push({
                                x: px + (Math.random() - 0.5) * 6,
                                y: py + (Math.random() - 0.5) * 6,
                                vx: -dx * 0.04 + (Math.random() - 0.5) * 0.9,
                                vy: -dy * 0.04 + (Math.random() - 0.5) * 0.9,
                                life: 0.75 + Math.random() * 0.25,
                                size: 1.4 + Math.random() * 1.4,
                            });
                        }
                    }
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
            for (let i = 0; i < 6; i++) {
                const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.35;
                const speed = 1.6 + Math.random() * 1.6;
                sparks.push({
                    x: e.clientX,
                    y: e.clientY,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 0.9,
                    size: 1.8 + Math.random() * 1.2,
                });
            }
            ensureAnimating();
            window.setTimeout(() => {
                setRipples((prev) => prev.filter((r) => r.id !== id));
            }, 650);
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
    }, [enabled, reduced, rawX, rawY, ringTargetX, ringTargetY, ringTargetW, ringTargetH, ringTargetR, ringTargetRot]);

    if (!enabled || reduced) return null;

    const ringScale = pressed ? (mode === "snap" ? 0.96 : 0.82) : 1;
    const showLabel = visible && Boolean(label);

    return (
        <>
            <motion.div
                aria-hidden="true"
                style={{ background: spotlightBg }}
                animate={{ opacity: visible ? 1 : 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                className="pointer-events-none fixed inset-0 z-30 no-print"
            />
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[55] no-print" />
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[58] overflow-hidden no-print">
                <AnimatePresence>
                    {ripples.map((r) => (
                        <motion.span
                            key={r.id}
                            initial={{ opacity: 0.65, scale: 0.25 }}
                            animate={{ opacity: 0, scale: 2.35 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.58, ease: EASE_OUT_EXPO }}
                            style={{ left: r.x - 18, top: r.y - 18 }}
                            className="fixed w-9 h-9 rounded-full border border-[#2563EB] dark:border-[#60A5FA]"
                        />
                    ))}
                </AnimatePresence>
            </div>
            <motion.div
                aria-hidden="true"
                style={{ x: ringX, y: ringY }}
                animate={{ opacity: visible ? 1 : 0 }}
                transition={{ duration: 0.18 }}
                className="pointer-events-none fixed top-0 left-0 z-[60] will-change-transform no-print"
            >
                <div className="-translate-x-1/2 -translate-y-1/2">
                    <motion.div
                        style={{ width: ringW, height: ringH, borderRadius: ringR, rotate: ringRot }}
                        animate={{ scale: ringScale }}
                        transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                        className={`transition-[background-color,border-color,box-shadow] duration-300 ease-out will-change-[width,height,border-radius,transform] ${
                            mode === "snap"
                                ? "border-[1.5px] border-[#2563EB]/80 dark:border-[#60A5FA]/85 bg-[#2563EB]/[0.06] dark:bg-[#60A5FA]/[0.1] shadow-[0_0_20px_-6px_rgba(37,99,235,0.36)] dark:shadow-[0_0_24px_-6px_rgba(96,165,250,0.4)]"
                                : mode === "reticle"
                                  ? "border-[1.5px] border-[#2563EB]/85 dark:border-[#60A5FA]/90 bg-[#2563EB]/[0.07] dark:bg-[#60A5FA]/[0.11] shadow-[0_0_16px_-4px_rgba(37,99,235,0.35)]"
                                  : mode === "text"
                                    ? "border-0 bg-[#2563EB]/85 dark:bg-[#60A5FA]/90"
                                    : "border-[1.5px] border-zinc-900/25 dark:border-zinc-100/32 bg-transparent shadow-none"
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
                    transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                    className={`absolute inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#18181B]/92 dark:bg-zinc-100/95 text-white dark:text-zinc-950 text-[11px] font-medium tracking-tight shadow-[0_8px_20px_-6px_rgba(0,0,0,0.35)] backdrop-blur-md whitespace-nowrap ${
                        flipLeft ? "right-4" : "left-4"
                    } ${flipTop ? "bottom-4" : "top-4"}`}
                >
                    <span>{label}</span>
                    <LuArrowUpRight className="w-3 h-3 shrink-0 text-[#60A5FA] dark:text-[#2563EB]" aria-hidden />
                </motion.div>
            </motion.div>
            <motion.div
                aria-hidden="true"
                style={{ x: dotX, y: dotY }}
                animate={{
                    opacity: visible ? (mode === "text" ? 0 : mode === "snap" ? 0.55 : 1) : 0,
                    scale: pressed ? 1.45 : mode === "snap" ? 0.7 : 1,
                }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="pointer-events-none fixed top-0 left-0 z-[62] -ml-[3px] -mt-[3px] w-[6px] h-[6px] rounded-full bg-[#2563EB] dark:bg-[#60A5FA] shadow-[0_0_8px_rgba(37,99,235,0.55)] will-change-transform no-print"
            />
        </>
    );
}
