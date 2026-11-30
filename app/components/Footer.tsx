"use client";

import { LuArrowUp } from "react-icons/lu";
import { useLanguage } from "../i18n";

const linkClass = "transition-colors hover:text-accent";

export default function Footer() {
    const { t } = useLanguage();

    return (
        <footer className="mt-4 border-t border-line bg-surface">
            <div className="wrap flex flex-col gap-3 py-5.5 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
                <p>© {new Date().getFullYear()} Pham Van Sy (neuro)</p>
                <div className="flex flex-wrap items-center gap-5 font-mono">
                    <a href="https://github.com/NeuroDev204" target="_blank" rel="noopener noreferrer" className={linkClass}>
                        GitHub
                    </a>
                    <a
                        href="https://www.linkedin.com/in/syvan2004/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClass}
                    >
                        LinkedIn
                    </a>
                    <a href="https://morphix.neuro.io.vn" target="_blank" rel="noopener noreferrer" className={linkClass}>
                        Morphix
                    </a>
                    <a href="#top" className={`inline-flex items-center gap-1 ${linkClass}`}>
                        {t.footer.backToTop}
                        <LuArrowUp className="size-3.5" aria-hidden />
                    </a>
                </div>
            </div>
        </footer>
    );
}
