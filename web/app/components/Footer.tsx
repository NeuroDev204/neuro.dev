"use client";

import { useLanguage } from "../i18n";

export function Footer() {
    const { t } = useLanguage();
    const year = new Date().getFullYear();

    return (
        <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-[#040714]/96 py-2.5 text-slate-300 backdrop-blur-md sm:py-3.5">
            <div className="wrap flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center text-xs font-semibold text-white sm:text-sm">
                    <span className="truncate">
                        neuro.dev · © {year}
                        <span className="hidden sm:inline"> Pham Van Sy (neuro)</span>
                    </span>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-[11px] font-medium text-slate-300 sm:gap-4 sm:text-xs">
                    <a
                        href="https://morphix.neuro.io.vn"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-teal-300"
                    >
                        Morphix
                    </a>
                    <a
                        href="https://github.com/NeuroDev204"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-teal-300"
                    >
                        GitHub
                    </a>
                    <a
                        href="https://www.linkedin.com/in/syvan2004/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden transition-colors hover:text-teal-300 xs:inline sm:inline"
                    >
                        LinkedIn
                    </a>
                    <a
                        href="mailto:phamvansy204@gmail.com"
                        className="hidden transition-colors hover:text-teal-300 md:inline"
                    >
                        phamvansy204@gmail.com
                    </a>
                    <button
                        type="button"
                        onClick={() =>
                            window.scrollTo({ top: 0, behavior: "smooth" })
                        }
                        className="rounded-md border border-white/14 bg-white/6 px-2.5 py-1 font-mono text-[10px] text-white transition-colors hover:bg-white/14 sm:px-3 sm:py-1.5 sm:text-[11px]"
                    >
                        {t.footer.backToTop} ↑
                    </button>
                </div>
            </div>
        </footer>
    );
}
