"use client";

import { useEffect, useState } from "react";
import { LuArrowDownToLine, LuMenu, LuX } from "react-icons/lu";
import { useLanguage } from "../i18n";
import type { Language } from "../i18n";

const LANGUAGES: Language[] = ["en", "vi"];

export default function Navigation() {
    const { t, language, setLanguage } = useLanguage();
    const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

    const links: { href: string; label: string }[] = [
        { href: "#work", label: t.nav.work },
        { href: "#capabilities", label: t.nav.capabilities },
        { href: "#process", label: t.nav.process },
        { href: "#contact", label: t.nav.contact },
    ];

    useEffect(() => {
        if (!isMenuOpen) return;
        const closeOnEscape = (event: KeyboardEvent): void => {
            if (event.key === "Escape") setIsMenuOpen(false);
        };
        document.addEventListener("keydown", closeOnEscape);
        return () => document.removeEventListener("keydown", closeOnEscape);
    }, [isMenuOpen]);

    const closeMenu = (): void => setIsMenuOpen(false);

    return (
        <>
            <header className="sticky top-0 z-40 border-b border-line bg-surface/88 backdrop-blur-md">
                <div className="wrap flex h-16 items-center justify-between gap-2 lg:gap-4">
                    <a
                        href="#top"
                        className="flex shrink-0 items-center gap-2.5 text-[15px] font-semibold tracking-tight text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <span className="grid size-8 place-items-center rounded-lg bg-accent font-mono text-[14px] font-bold text-accent-fg shadow-[0_4px_12px_-2px_rgb(15_118_110/0.35)]">
                            N
                        </span>
                        <span>neuro</span>
                        <span className="hidden text-[13px] font-normal text-muted lg:inline">· Pham Van Sy</span>
                    </a>

                    <nav className="hidden items-center gap-0.5 md:flex lg:gap-1" aria-label={t.nav.primary}>
                        {links.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                className="whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium text-fg-2 transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:px-3.5"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
                        <a
                            href="/api/download-cv"
                            className="hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 font-mono text-[13px] font-medium text-fg-2 transition-colors hover:bg-accent-soft hover:text-accent sm:inline-flex lg:px-3"
                        >
                            <LuArrowDownToLine className="size-3.5" aria-hidden />
                            {t.nav.cv}
                        </a>

                        <div
                            className="inline-flex h-9 items-center rounded-lg border border-line bg-surface-2 p-0.5 font-mono text-xs"
                            role="group"
                            aria-label={t.nav.language}
                        >
                            {LANGUAGES.map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    aria-pressed={language === code}
                                    onClick={() => setLanguage(code)}
                                    className={`h-full cursor-pointer rounded-md px-2.5 font-semibold uppercase transition-colors ${
                                        language === code
                                            ? "bg-surface text-fg shadow-xs"
                                            : "text-muted hover:text-fg"
                                    }`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>

                        <a
                            href="#contact"
                            className="hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-accent px-3.5 text-[13px] font-semibold text-accent-fg shadow-[0_4px_14px_-4px_rgb(15_118_110/0.45)] transition-all hover:bg-accent-hover active:translate-y-px sm:inline-flex lg:px-4"
                        >
                            {t.nav.cta}
                        </a>

                        <button
                            type="button"
                            onClick={() => setIsMenuOpen(true)}
                            aria-label={t.nav.openMenu}
                            aria-expanded={isMenuOpen}
                            aria-controls="mobile-menu"
                            className="grid size-9 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-fg-2 transition-colors hover:border-line-strong hover:text-fg md:hidden"
                        >
                            <LuMenu className="size-[18px]" aria-hidden />
                        </button>
                    </div>
                </div>
            </header>

            <div
                className={`fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-xs transition-opacity duration-200 md:hidden ${
                    isMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
                onClick={closeMenu}
                aria-hidden
            />
            <div
                id="mobile-menu"
                role="dialog"
                aria-modal="true"
                aria-label={t.nav.menu}
                inert={!isMenuOpen}
                className={`fixed inset-x-0 top-0 z-50 border-b border-line-strong bg-surface px-4 pb-6 pt-4 shadow-xl transition-transform duration-200 ease-out md:hidden ${
                    isMenuOpen ? "translate-y-0" : "-translate-y-full"
                }`}
            >
                <div className="mb-4 flex h-9 items-center justify-between">
                    <span className="text-sm font-semibold text-fg">{t.nav.menu}</span>
                    <button
                        type="button"
                        onClick={closeMenu}
                        aria-label={t.nav.closeMenu}
                        className="grid size-9 cursor-pointer place-items-center rounded-lg text-fg-2 hover:bg-surface-2 hover:text-fg"
                    >
                        <LuX className="size-[18px]" aria-hidden />
                    </button>
                </div>
                <nav className="grid gap-1 text-base" aria-label={t.nav.primary}>
                    {links.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            onClick={closeMenu}
                            className="rounded-lg px-3 py-3 font-medium text-fg-2 hover:bg-surface-2 hover:text-fg"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>
                <div className="mt-4 grid grid-cols-2 gap-2">
                    <a
                        href="/api/download-cv"
                        onClick={closeMenu}
                        className="flex h-11 items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-surface text-sm font-semibold text-fg"
                    >
                        <LuArrowDownToLine className="size-4" aria-hidden />
                        {t.nav.cv}
                    </a>
                    <a
                        href="#contact"
                        onClick={closeMenu}
                        className="flex h-11 items-center justify-center rounded-lg bg-accent text-sm font-semibold text-accent-fg"
                    >
                        {t.nav.cta}
                    </a>
                </div>
            </div>
        </>
    );
}
