"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useTheme } from "../ThemeContext";
import { EASE_OUT_EXPO } from "./MotionPrimitives";

interface NodePoint {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    size: number;
}

export function CustomCursor(): React.JSX.Element | null {
    const { isDark } = useTheme();
    const reduced = useReducedMotion();

    const [enabled, setEnabled] = useState(false);
    const [visible, setVisible] = useState(false);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const isDarkRef = useRef(isDark);

    const rawX = useMotionValue(-120);
    const rawY = useMotionValue(-120);
    const auraX = useSpring(rawX, { stiffness: 220, damping: 26, mass: 0.4 });
    const auraY = useSpring(rawY, { stiffness: 220, damping: 26, mass: 0.4 });

    const auraBg = useMotionTemplate`radial-gradient(44px circle at ${auraX}px ${auraY}px, ${
        isDark ? "rgba(167, 139, 250, 0.22)" : "rgba(124, 92, 191, 0.16)"
    }, transparent 75%)`;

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

        const nodes: NodePoint[] = [];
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

            for (let i = nodes.length - 1; i >= 0; i--) {
                const n = nodes[i];
                n.x += n.vx;
                n.y += n.vy;
                n.vx *= 0.95;
                n.vy *= 0.95;
                n.life -= 0.025;
                if (n.life <= 0) {
                    nodes.splice(i, 1);
                }
            }

            ctx.lineWidth = 0.9;
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const a = nodes[i];
                    const b = nodes[j];
                    const dist = Math.hypot(a.x - b.x, a.y - b.y);
                    if (dist < 68) {
                        const lineAlpha = (1 - dist / 68) * Math.min(a.life, b.life) * (dark ? 0.45 : 0.35);
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.strokeStyle = `rgba(${rgb}, ${lineAlpha.toFixed(3)})`;
                        ctx.stroke();
                    }
                }
            }

            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                const alpha = n.life * (dark ? 0.72 : 0.55);
                ctx.beginPath();
                ctx.arc(n.x, n.y, Math.max(0.7, n.size * n.life), 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
                ctx.fill();
            }

            if (nodes.length > 0) {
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

        const onMouseMove = (e: MouseEvent): void => {
            const { clientX: px, clientY: py } = e;
            rawX.set(px);
            rawY.set(py);
            setVisible(true);

            if (prevX >= 0 && prevY >= 0) {
                const dx = px - prevX;
                const dy = py - prevY;
                const dist = Math.hypot(dx, dy);
                if (dist > 7 && nodes.length < 34) {
                    nodes.push({
                        x: px + (Math.random() - 0.5) * 6,
                        y: py + (Math.random() - 0.5) * 6,
                        vx: -dx * 0.03 + (Math.random() - 0.5) * 0.65,
                        vy: -dy * 0.03 + (Math.random() - 0.5) * 0.65,
                        life: 0.9,
                        size: 2.1 + Math.random() * 1.4,
                    });
                    ensureAnimating();
                }
            }
            prevX = px;
            prevY = py;
        };

        const onMouseDown = (e: MouseEvent): void => {
            for (let i = 0; i < 9; i++) {
                const angle = (Math.PI * 2 * i) / 9 + Math.random() * 0.25;
                const speed = 1.9 + Math.random() * 1.7;
                nodes.push({
                    x: e.clientX,
                    y: e.clientY,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    size: 2.2 + Math.random() * 1.2,
                });
            }
            ensureAnimating();
        };

        const onLeave = (): void => {
            setVisible(false);
            prevX = -1;
            prevY = -1;
        };
        const onEnter = (): void => setVisible(true);

        window.addEventListener("mousemove", onMouseMove, { passive: true });
        window.addEventListener("mousedown", onMouseDown, { passive: true });
        document.addEventListener("mouseleave", onLeave);
        document.addEventListener("mouseenter", onEnter);
        window.addEventListener("blur", onLeave);

        return () => {
            window.removeEventListener("resize", resizeCanvas);
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mousedown", onMouseDown);
            document.removeEventListener("mouseleave", onLeave);
            document.removeEventListener("mouseenter", onEnter);
            window.removeEventListener("blur", onLeave);
            cancelAnimationFrame(rafId);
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
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[55] no-print" />
        </>
    );
}
