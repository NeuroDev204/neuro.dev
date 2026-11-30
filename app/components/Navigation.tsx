"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type MotionValue } from "motion/react";
import { useLanguage } from "../i18n";

interface NavigationProps {
    activeSection: string;
    scrollProgress: MotionValue<number>;
}

const SECTION_IDS = [
    "intro",
    "morphix",
    "blur",
    "systems",
    "capabilities",
    "contact",
] as const;

export function Navigation({
    activeSection,
    scrollProgress,
}: NavigationProps) {
    const { t, language, setLanguage } = useLanguage();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [tucked, setTucked] = useState(false);

    useEffect(() => {
        const onScroll = () => setTucked(window.scrollY > 120);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center px-3 sm:px-5">
            <nav
                aria-label={t.nav.primary}
                className={`pointer-events-auto relative flex h-12.5 w-full max-w-[920px] items-center justify-between gap-2 overflow-hidden rounded-2xl border px-2.5 backdrop-blur-xl transition-all duration-300 sm:px-3.5 ${
                    tucked
                        ? "border-slate-900/12 bg-white/86 text-slate-900 shadow-[0_12px_36px_-14px_rgba(15,23,42,0.28)]"
                        : "border-white/15 bg-[#090d22]/68 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_34px_-12px_rgba(2,6,23,0.6)]"
                }`}
            >
                <a
                    href="#intro"
                    className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight"
                >
                    <span className="relative h-2 w-2 rounded-full bg-teal-400 ping-dot" />
                    <span>neuro.dev</span>
                </a>

                <div className="hidden items-center gap-2.5 md:flex lg:gap-4">
                    {t.nav.beats.map((label, index) => {
                        const targetId = SECTION_IDS[index] ?? "intro";
                        const isActive = activeSection === targetId;
                        return (
                            <a
                                key={targetId}
                                href={`#${targetId}`}
                                aria-current={isActive ? "page" : undefined}
                                className={`relative whitespace-nowrap py-1 text-xs font-medium transition-colors lg:text-[13.5px] ${
                                    tucked
                                        ? isActive
                                            ? "text-slate-950"
                                            : "text-slate-600 hover:text-slate-950"
                                        : isActive
                                          ? "text-white"
                                          : "text-white/75 hover:text-white"
                                }`}
                            >
                                <span>{label}</span>
                                <span
                                    aria-hidden="true"
                                    className={`absolute inset-x-0 bottom-0 h-[1.5px] origin-left rounded-full transition-transform duration-200 ${
                                        tucked ? "bg-teal-700" : "bg-teal-300"
                                    } ${isActive ? "scale-x-100" : "scale-x-0"}`}
                                />
                            </a>
                        );
                    })}
                </div>

                <div className="hidden shrink-0 items-center gap-1.5 md:flex">
                    <a
                        href="/api/download-cv"
                        aria-label={t.nav.cv}
                        title={t.nav.cv}
                        className={`inline-flex h-8.5 items-center gap-1 rounded-xl border px-2 font-mono text-[11px] font-medium whitespace-nowrap transition-colors lg:px-2.5 ${
                            tucked
                                ? "border-slate-900/12 bg-slate-900/5 text-slate-700 hover:bg-slate-900/10"
                                : "border-white/15 bg-white/10 text-white/90 hover:bg-white/18"
                        }`}
                    >
                        <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                        >
                            <path d="M8 2.5v7.5m0 0-3-3m3 3 3-3M2.5 12.5h11" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span className="hidden lg:inline">{t.nav.cv}</span>
                    </a>

                    <div
                        role="group"
                        aria-label={t.nav.language}
                        className={`inline-flex h-8.5 items-center rounded-xl border p-0.5 font-mono text-[10px] lg:text-[11px] ${
                            tucked
                                ? "border-slate-900/12 bg-slate-900/5"
                                : "border-white/15 bg-white/10"
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => setLanguage("en")}
                            aria-pressed={language === "en"}
                            className={`rounded-lg px-1.5 py-1 whitespace-nowrap transition-colors lg:px-2 ${
                                language === "en"
                                    ? tucked
                                        ? "bg-slate-900 font-semibold text-white"
                                        : "bg-white font-semibold text-slate-950"
                                    : tucked
                                      ? "text-slate-600 hover:text-slate-950"
                                      : "text-white/75 hover:text-white"
                            }`}
                        >
                            EN
                        </button>
                        <button
                            type="button"
                            onClick={() => setLanguage("vi")}
                            aria-pressed={language === "vi"}
                            className={`rounded-lg px-1.5 py-1 whitespace-nowrap transition-colors lg:px-2 ${
                                language === "vi"
                                    ? tucked
                                        ? "bg-slate-900 font-semibold text-white"
                                        : "bg-white font-semibold text-slate-950"
                                    : tucked
                                      ? "text-slate-600 hover:text-slate-950"
                                      : "text-white/75 hover:text-white"
                            }`}
                        >
                            VI
                        </button>
                    </div>

                    <a
                        href="#contact"
                        className={`inline-flex h-8.5 items-center rounded-xl px-3 text-xs font-semibold whitespace-nowrap shadow-sm transition-all ${
                            tucked
                                ? "bg-slate-900 text-white hover:bg-slate-800"
                                : "bg-white text-slate-950 shadow-[inset_0_0_8px_1px_rgba(167,139,250,0.45),0_4px_12px_-4px_rgba(4,7,20,0.5)] hover:bg-teal-50"
                        }`}
                    >
                        {t.nav.cta}
                    </a>
                </div>

                <div className="flex items-center gap-1.5 md:hidden">
                    <div
                        role="group"
                        aria-label={t.nav.language}
                        className={`inline-flex items-center rounded-xl border p-0.5 font-mono text-[11px] ${
                            tucked
                                ? "border-slate-900/12 bg-slate-900/5"
                                : "border-white/15 bg-white/10"
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => setLanguage("en")}
                            aria-pressed={language === "en"}
                            className={`rounded-lg px-2 py-1 transition-colors ${
                                language === "en"
                                    ? tucked
                                        ? "bg-slate-900 font-semibold text-white"
                                        : "bg-white font-semibold text-slate-950"
                                    : ""
                            }`}
                        >
                            EN
                        </button>
                        <button
                            type="button"
                            onClick={() => setLanguage("vi")}
                            aria-pressed={language === "vi"}
                            className={`rounded-lg px-2 py-1 transition-colors ${
                                language === "vi"
                                    ? tucked
                                        ? "bg-slate-900 font-semibold text-white"
                                        : "bg-white font-semibold text-slate-950"
                                    : ""
                            }`}
                        >
                            VI
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-expanded={mobileOpen}
                        aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
                        className={`inline-flex h-8.5 w-8.5 items-center justify-center rounded-xl ${
                            tucked ? "bg-slate-900/8 text-slate-900" : "bg-white/14 text-white"
                        }`}
                    >
                        <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            className="h-4 w-4"
                            aria-hidden="true"
                        >
                            {mobileOpen ? (
                                <path d="M4 4l8 8m0-8-8 8" strokeLinecap="round" />
                            ) : (
                                <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" strokeLinecap="round" />
                            )}
                        </svg>
                    </button>
                </div>

                <motion.div
                    aria-hidden="true"
                    style={{ scaleX: scrollProgress }}
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left ${
                        tucked ? "bg-teal-600" : "bg-teal-300"
                    }`}
                />
            </nav>

            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18 }}
                        className="pointer-events-auto mt-2 w-full max-w-[920px] rounded-2xl border border-slate-900/10 bg-white/95 p-4 text-slate-900 shadow-xl backdrop-blur-xl md:hidden"
                    >
                        <div className="flex flex-col gap-1">
                            {t.nav.beats.map((label, index) => {
                                const targetId = SECTION_IDS[index] ?? "intro";
                                const isActive = activeSection === targetId;
                                return (
                                    <a
                                        key={targetId}
                                        href={`#${targetId}`}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                                            isActive
                                                ? "bg-accent-soft text-accent"
                                                : "text-fg-2 hover:bg-bg-soft hover:text-fg"
                                        }`}
                                    >
                                        <span>{label}</span>
                                        {isActive && (
                                            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                                        )}
                                    </a>
                                );
                            })}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                            <a
                                href="/api/download-cv"
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-bg px-3 py-2 font-mono text-xs font-medium text-fg-2"
                            >
                                <span>{t.nav.cv}</span>
                            </a>
                            <a
                                href="#contact"
                                onClick={() => setMobileOpen(false)}
                                className="inline-flex flex-1 items-center justify-center rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-fg"
                            >
                                {t.nav.cta}
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
