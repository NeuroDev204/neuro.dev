"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { LuMenu, LuMoon, LuSun, LuX } from "react-icons/lu";
import { useLanguage } from "../i18n";
import { useTheme } from "./ThemeContext";
import { EASE_OUT_EXPO } from "./motion/MotionPrimitives";

interface NavigationProps {
    onOpenCv: () => void;
}

const SECTION_IDS = ["chuyen-mon", "du-an", "cong-nghe", "hanh-trinh", "lien-he"] as const;

export function Navigation({ onOpenCv }: NavigationProps): React.JSX.Element {
    const { language, setLanguage, t } = useLanguage();
    const { isDark, toggleTheme } = useTheme();
    const { scrollYProgress } = useScroll();
    const [activeId, setActiveId] = useState<string>("");
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const onScroll = (): void => {
            const offset = window.scrollY + 120;
            let current = "";
            for (const id of SECTION_IDS) {
                const el = document.getElementById(id);
                if (el && el.offsetTop <= offset) {
                    current = id;
                }
            }
            setActiveId(current);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const navItems = [
        { id: "chuyen-mon", label: t.nav.expertise },
        { id: "du-an", label: t.nav.projects },
        { id: "cong-nghe", label: t.nav.tech },
        { id: "hanh-trinh", label: t.nav.journey },
        { id: "lien-he", label: t.nav.contact },
    ];

    return (
        <header className="sticky top-0 z-40 h-16 bg-white/85 dark:bg-[#111114]/85 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors duration-300 no-print">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-2 sm:gap-4">
                <a
                    href="#gioi-thieu"
                    className="inline-flex items-center gap-2 sm:gap-2.5 font-display font-bold text-sm sm:text-[15px] text-zinc-950 dark:text-zinc-50 min-w-0"
                >
                    <Image
                        src="/neuro-icon.webp"
                        alt={t.nav.brandNick}
                        width={28}
                        height={28}
                        className="w-7 h-7 rounded-md border border-zinc-200 dark:border-zinc-800 object-cover shrink-0"
                    />
                    <span className="truncate">{t.nav.brandName}</span>
                </a>

                <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
                    {navItems.map((item) => {
                        const isActive = activeId === item.id;
                        return (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                                    isActive
                                        ? "text-[#7C5CBF] dark:text-[#A78BFA] bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15"
                                        : "text-zinc-600 dark:text-zinc-400 hover:text-[#7C5CBF] dark:hover:text-[#A78BFA] hover:bg-[#7C5CBF]/5 dark:hover:bg-[#8B5CF6]/10"
                                }`}
                            >
                                {item.label}
                            </a>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <div
                        className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 p-0.5 text-[11.5px] font-mono font-medium"
                        role="group"
                        aria-label={t.nav.languageAria}
                    >
                        <button
                            type="button"
                            onClick={() => setLanguage("vi")}
                            className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                                language === "vi"
                                    ? "bg-white dark:bg-zinc-800 text-[#7C5CBF] dark:text-[#A78BFA] shadow-xs font-semibold"
                                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                            }`}
                        >
                            VI
                        </button>
                        <button
                            type="button"
                            onClick={() => setLanguage("en")}
                            className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                                language === "en"
                                    ? "bg-white dark:bg-zinc-800 text-[#7C5CBF] dark:text-[#A78BFA] shadow-xs font-semibold"
                                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                            }`}
                        >
                            EN
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={isDark ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
                        title={isDark ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:border-[#7C5CBF] dark:hover:border-[#A78BFA] hover:text-[#7C5CBF] dark:hover:text-[#A78BFA] transition-colors cursor-pointer"
                    >
                        {isDark ? <LuSun className="w-4 h-4" aria-hidden /> : <LuMoon className="w-4 h-4" aria-hidden />}
                    </button>

                    <button
                        type="button"
                        onClick={onOpenCv}
                        data-cursor-label={t.common.viewCvCursor}
                        className="hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-lg bg-[#7C5CBF] hover:bg-[#6B4BA8] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                    >
                        {t.nav.cvCta}
                    </button>

                    <button
                        type="button"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
                        aria-expanded={menuOpen}
                        className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 cursor-pointer"
                    >
                        {menuOpen ? <LuX className="w-4 h-4" aria-hidden /> : <LuMenu className="w-4 h-4" aria-hidden />}
                    </button>
                </div>
            </div>

            <motion.div
                aria-hidden="true"
                style={{ scaleX: scrollYProgress }}
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#7C5CBF] dark:bg-[#A78BFA] origin-left"
            />

            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                        className="md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] px-4 sm:px-6 py-4 space-y-2"
                    >
                        {navItems.map((item) => (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                onClick={() => setMenuOpen(false)}
                                className="block py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-[#7C5CBF] dark:hover:text-[#A78BFA]"
                            >
                                {item.label}
                            </a>
                        ))}
                        <button
                            type="button"
                            onClick={() => {
                                setMenuOpen(false);
                                onOpenCv();
                            }}
                            className="w-full mt-2 py-2.5 rounded-lg bg-[#7C5CBF] text-white text-sm font-semibold cursor-pointer"
                        >
                            {t.nav.cvCta}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
