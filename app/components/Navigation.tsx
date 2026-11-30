"use client";

import { useState } from "react";
import { AnimatePresence, motion, type MotionValue } from "motion/react";
import { useLanguage } from "../i18n";

interface NavigationProps {
    activeBeat: number;
    scrollProgress: MotionValue<number>;
    onSelectBeat: (index: number) => void;
}

const COMPACT_INDICES = new Set([0, 1, 4, 5]);

export function Navigation({
    activeBeat,
    scrollProgress,
    onSelectBeat,
}: NavigationProps) {
    const { t, language, setLanguage } = useLanguage();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleBeatClick = (index: number) => {
        setMobileOpen(false);
        onSelectBeat(index);
    };

    const toggleLanguage = (lang: "en" | "vi") => {
        setLanguage(lang);
    };

    return (
        <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
            <div className="wrap flex h-16 items-center justify-between gap-2 lg:gap-4">
                <a
                    href="#intro"
                    onClick={(e) => {
                        e.preventDefault();
                        handleBeatClick(0);
                    }}
                    className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight text-fg"
                >
                    <span className="h-2 w-2 rounded-full bg-accent ping-dot relative" />
                    <span>neuro.dev</span>
                    <span className="hidden font-normal text-muted xl:inline">
                        · Pham Van Sy
                    </span>
                </a>

                <nav
                    aria-label={t.nav.primary}
                    className="hidden items-center gap-0.5 rounded-full border border-line bg-surface/80 p-1 md:flex lg:gap-1"
                >
                    {t.nav.beats.map((label, index) => {
                        const isActive = activeBeat === index;
                        const hideAtMd = !COMPACT_INDICES.has(index);
                        return (
                            <button
                                key={label}
                                type="button"
                                onClick={() => handleBeatClick(index)}
                                aria-current={isActive ? "step" : undefined}
                                className={`${
                                    hideAtMd ? "hidden lg:inline-flex" : "inline-flex"
                                } relative shrink-0 items-center whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium transition-colors lg:px-2.5 lg:text-[13px] ${
                                    isActive
                                        ? "text-surface"
                                        : "text-fg-2 hover:text-fg"
                                }`}
                            >
                                {isActive && (
                                    <motion.span
                                        layoutId="nav-pill"
                                        transition={{
                                            type: "spring",
                                            stiffness: 420,
                                            damping: 34,
                                        }}
                                        className="absolute inset-0 rounded-full bg-fg shadow-xs"
                                    />
                                )}
                                <span className="relative z-10">{label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="hidden shrink-0 items-center gap-1.5 md:flex lg:gap-2">
                    <a
                        href="/api/download-cv"
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface px-2 py-1.5 font-mono text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg lg:px-3"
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
                        <span>{t.nav.cv}</span>
                    </a>

                    <div
                        role="group"
                        aria-label={t.nav.language}
                        className="inline-flex shrink-0 items-center rounded-full border border-line bg-surface p-0.5 font-mono text-[11px]"
                    >
                        <button
                            type="button"
                            onClick={() => toggleLanguage("en")}
                            aria-pressed={language === "en"}
                            className={`rounded-full px-2 py-1 whitespace-nowrap transition-colors ${
                                language === "en"
                                    ? "bg-fg font-semibold text-surface"
                                    : "text-muted hover:text-fg"
                            }`}
                        >
                            EN
                        </button>
                        <button
                            type="button"
                            onClick={() => toggleLanguage("vi")}
                            aria-pressed={language === "vi"}
                            className={`rounded-full px-2 py-1 whitespace-nowrap transition-colors ${
                                language === "vi"
                                    ? "bg-fg font-semibold text-surface"
                                    : "text-muted hover:text-fg"
                            }`}
                        >
                            VI
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => handleBeatClick(t.nav.beats.length - 1)}
                        className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover lg:px-4"
                    >
                        {t.nav.cta}
                    </button>
                </div>

                <div className="flex items-center gap-2 md:hidden">
                    <div
                        role="group"
                        aria-label={t.nav.language}
                        className="inline-flex items-center rounded-full border border-line bg-surface p-0.5 font-mono text-[11px]"
                    >
                        <button
                            type="button"
                            onClick={() => toggleLanguage("en")}
                            aria-pressed={language === "en"}
                            className={`rounded-full px-2 py-1 transition-colors ${
                                language === "en"
                                    ? "bg-fg font-semibold text-surface"
                                    : "text-muted hover:text-fg"
                            }`}
                        >
                            EN
                        </button>
                        <button
                            type="button"
                            onClick={() => toggleLanguage("vi")}
                            aria-pressed={language === "vi"}
                            className={`rounded-full px-2 py-1 transition-colors ${
                                language === "vi"
                                    ? "bg-fg font-semibold text-surface"
                                    : "text-muted hover:text-fg"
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
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-fg"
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
            </div>

            <motion.div
                aria-hidden="true"
                style={{ scaleX: scrollProgress }}
                className="h-[2px] w-full origin-left bg-accent"
            />

            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18 }}
                        className="border-t border-line bg-surface px-4 py-4 md:hidden"
                    >
                        <div className="flex flex-col gap-1">
                            {t.nav.beats.map((label, index) => {
                                const isActive = activeBeat === index;
                                return (
                                    <button
                                        key={label}
                                        type="button"
                                        onClick={() => handleBeatClick(index)}
                                        className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                                            isActive
                                                ? "bg-accent-soft text-accent"
                                                : "text-fg-2 hover:bg-bg-soft hover:text-fg"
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

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                            <a
                                href="/api/download-cv"
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-bg px-3 py-2 font-mono text-xs font-medium text-fg-2"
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
                                <span>{t.nav.cv}</span>
                            </a>
                            <button
                                type="button"
                                onClick={() =>
                                    handleBeatClick(t.nav.beats.length - 1)
                                }
                                className="inline-flex flex-1 items-center justify-center rounded-full bg-accent px-4 py-2 text-xs font-medium text-accent-fg"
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
