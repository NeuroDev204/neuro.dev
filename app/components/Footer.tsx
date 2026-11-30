"use client";

import { useLanguage } from "../i18n";

export function Footer() {
    const { t } = useLanguage();

    return (
        <footer className="border-t border-line bg-surface py-10">
            <div className="wrap flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-fg">
                        <span className="h-2 w-2 rounded-full bg-accent" />
                        <span>neuro.dev · © {new Date().getFullYear()} Pham Van Sy (neuro)</span>
                    </div>
                    <p className="font-mono text-xs text-muted">
                        Ho Chi Minh City · Next.js · Rust · Kafka · PhoBERT ONNX
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-fg-2">
                    <a
                        href="https://morphix.neuro.io.vn"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-accent"
                    >
                        Morphix
                    </a>
                    <a
                        href="https://github.com/NeuroDev204"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-accent"
                    >
                        GitHub
                    </a>
                    <a
                        href="https://www.linkedin.com/in/syvan2004/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-accent"
                    >
                        LinkedIn
                    </a>
                    <a
                        href="mailto:phamvansy204@gmail.com"
                        className="transition-colors hover:text-accent"
                    >
                        phamvansy204@gmail.com
                    </a>
                    <button
                        type="button"
                        onClick={() =>
                            window.scrollTo({ top: 0, behavior: "smooth" })
                        }
                        className="rounded-full border border-line bg-bg px-3 py-1 font-mono text-[11px] text-fg-2 transition-colors hover:border-line-strong hover:text-fg"
                    >
                        {t.footer.backToTop} ↑
                    </button>
                </div>
            </div>
        </footer>
    );
}
