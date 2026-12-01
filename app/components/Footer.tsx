"use client";

import { useLanguage } from "../i18n";

export function Footer() {
    const { t } = useLanguage();

    return (
        <footer className="relative z-30 border-t border-white/12 bg-[#040714]/96 py-6 text-slate-300 backdrop-blur-md lg:fixed lg:inset-x-0 lg:bottom-0 lg:py-3.5">
            <div className="wrap flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                        <span className="h-2 w-2 rounded-full bg-teal-400" />
                        <span>
                            neuro.dev · © {new Date().getFullYear()} Pham Van Sy
                            (neuro)
                        </span>
                    </div>
                    <p className="font-mono text-xs text-slate-400">
                        Ho Chi Minh City · Next.js · Rust · Kafka · PhoBERT ONNX ·{" "}
                        <a
                            href="https://www.solarsystemscope.com/textures/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-white/20 hover:text-teal-300"
                        >
                            Earth: NASA / Solar System Scope (CC BY 4.0)
                        </a>
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300">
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
                        className="transition-colors hover:text-teal-300"
                    >
                        LinkedIn
                    </a>
                    <a
                        href="mailto:phamvansy204@gmail.com"
                        className="transition-colors hover:text-teal-300"
                    >
                        phamvansy204@gmail.com
                    </a>
                    <button
                        type="button"
                        onClick={() =>
                            window.scrollTo({ top: 0, behavior: "smooth" })
                        }
                        className="rounded-md border border-white/14 bg-white/6 px-3 py-1.5 font-mono text-[11px] text-white transition-colors hover:bg-white/14"
                    >
                        {t.footer.backToTop} ↑
                    </button>
                </div>
            </div>
        </footer>
    );
}
