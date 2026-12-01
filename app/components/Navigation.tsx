"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLanguage } from "../i18n";

interface NavigationProps {
    activeBeat: number;
    onSelectBeat: (index: number) => void;
}

export function Navigation({
    activeBeat,
    onSelectBeat,
}: NavigationProps) {
    const { t, language, setLanguage } = useLanguage();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleBeatClick = (index: number) => {
        setMobileOpen(false);
        onSelectBeat(index);
    };

    return (
        <header className="pointer-events-none fixed inset-x-0 top-3.5 z-50 flex flex-col items-center px-3 sm:px-5">
            <nav
                aria-label={t.nav.primary}
                className="pointer-events-auto relative flex h-12 w-full max-w-[960px] items-center justify-between gap-2 overflow-hidden rounded-lg border border-white/15 bg-[#070b1e]/82 px-3 text-white shadow-[0_12px_36px_-14px_rgba(2,6,23,0.85)] backdrop-blur-xl sm:px-4"
            >
                <button
                    type="button"
                    onClick={() => handleBeatClick(0)}
                    className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium tracking-tight text-white"
                >
                    <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full border border-white/20 bg-[#0b1830]">
                        <Image
                            src="/favicon.png"
                            alt=""
                            width={24}
                            height={24}
                            className="h-full w-full scale-[1.45] object-cover"
                        />
                    </span>
                    <span className="relative h-1.5 w-1.5 rounded-full bg-teal-400 ping-dot" />
                    <span>neuro.dev</span>
                </button>

                <div className="hidden items-center gap-2.5 md:flex lg:gap-4">
                    {t.nav.beats.map((label, index) => {
                        const isActive = activeBeat === index;
                        return (
                            <button
                                key={index}
                                type="button"
                                onClick={() => handleBeatClick(index)}
                                aria-current={isActive ? "step" : undefined}
                                className={`relative whitespace-nowrap py-1 text-xs font-medium transition-colors lg:text-[13.5px] ${
                                    isActive
                                        ? "text-white"
                                        : "text-white/70 hover:text-white"
                                }`}
                            >
                                <span>{label}</span>
                                <span
                                    aria-hidden="true"
                                    className={`absolute inset-x-0 bottom-0 h-[1.5px] origin-left rounded-full bg-teal-300 transition-transform duration-200 ${
                                        isActive ? "scale-x-100" : "scale-x-0"
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>

                <div className="hidden shrink-0 items-center gap-1.5 md:flex">
                    <a
                        href="/api/download-cv"
                        aria-label={t.nav.cv}
                        title={t.nav.cv}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-white/15 bg-white/8 px-2 font-mono text-[11px] font-medium whitespace-nowrap text-white/90 transition-colors hover:bg-white/16 lg:px-2.5"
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
                        className="inline-flex h-8 items-center rounded-md border border-white/15 bg-white/8 p-0.5 font-mono text-[10px] lg:text-[11px]"
                    >
                        <button
                            type="button"
                            onClick={() => setLanguage("en")}
                            aria-pressed={language === "en"}
                            className={`rounded-xs px-1.5 py-0.5 whitespace-nowrap transition-colors lg:px-2 ${
                                language === "en"
                                    ? "bg-white font-semibold text-slate-950"
                                    : "text-white/75 hover:text-white"
                            }`}
                        >
                            EN
                        </button>
                        <button
                            type="button"
                            onClick={() => setLanguage("vi")}
                            aria-pressed={language === "vi"}
                            className={`rounded-xs px-1.5 py-0.5 whitespace-nowrap transition-colors lg:px-2 ${
                                language === "vi"
                                    ? "bg-white font-semibold text-slate-950"
                                    : "text-white/75 hover:text-white"
                            }`}
                        >
                            VI
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => handleBeatClick(t.nav.beats.length - 1)}
                        className="inline-flex h-8 items-center rounded-md bg-white px-3 text-xs font-medium whitespace-nowrap text-slate-950 transition-colors hover:bg-teal-100"
                    >
                        {t.nav.cta}
                    </button>
                </div>

                <div className="flex items-center gap-1.5 md:hidden">
                    <div
                        role="group"
                        aria-label={t.nav.language}
                        className="inline-flex items-center rounded-md border border-white/15 bg-white/10 p-0.5 font-mono text-[11px]"
                    >
                        <button
                            type="button"
                            onClick={() => setLanguage("en")}
                            aria-pressed={language === "en"}
                            className={`rounded-xs px-2 py-0.5 transition-colors ${
                                language === "en"
                                    ? "bg-white font-semibold text-slate-950"
                                    : "text-white/75"
                            }`}
                        >
                            EN
                        </button>
                        <button
                            type="button"
                            onClick={() => setLanguage("vi")}
                            aria-pressed={language === "vi"}
                            className={`rounded-xs px-2 py-0.5 transition-colors ${
                                language === "vi"
                                    ? "bg-white font-semibold text-slate-950"
                                    : "text-white/75"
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
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/12 text-white"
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
            </nav>

            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18 }}
                        className="pointer-events-auto mt-2 w-full max-w-[960px] rounded-lg border border-white/15 bg-[#080d22]/96 p-4 text-white shadow-2xl backdrop-blur-xl md:hidden"
                    >
                        <div className="flex flex-col gap-1">
                            {t.nav.beats.map((label, index) => {
                                const isActive = activeBeat === index;
                                return (
                                    <button
                                        key={index}
                                        type="button"
                                        onClick={() => handleBeatClick(index)}
                                        className={`flex items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                                            isActive
                                                ? "bg-accent-soft text-accent"
                                                : "text-fg-2 hover:bg-white/5 hover:text-fg"
                                        }`}
                                    >
                                        <span>{label}</span>
                                        {isActive && (
                                            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                            <a
                                href="/api/download-cv"
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-line bg-white/5 px-3 py-2 font-mono text-xs font-medium text-fg-2"
                            >
                                <span>{t.nav.cv}</span>
                            </a>
                            <button
                                type="button"
                                onClick={() =>
                                    handleBeatClick(t.nav.beats.length - 1)
                                }
                                className="inline-flex flex-1 items-center justify-center rounded-md bg-accent px-4 py-2 text-xs font-medium text-accent-fg"
                            >
                                {t.nav.cta}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
