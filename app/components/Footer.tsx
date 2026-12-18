"use client";

import { LuGithub, LuGlobe, LuLinkedin, LuMessageCircle } from "react-icons/lu";
import { useLanguage } from "../i18n";
import type { SocialId } from "../i18n/translations";

interface FooterProps {
    onOpenCv: () => void;
}

function renderSocialIcon(id: SocialId): React.JSX.Element {
    switch (id) {
        case "zalo":
            return <LuMessageCircle className="w-4 h-4" aria-hidden />;
        case "github":
            return <LuGithub className="w-4 h-4" aria-hidden />;
        case "linkedin":
            return <LuLinkedin className="w-4 h-4" aria-hidden />;
        case "morphix":
            return <LuGlobe className="w-4 h-4" aria-hidden />;
    }
}

export function Footer({ onOpenCv }: FooterProps): React.JSX.Element {
    const { t } = useLanguage();

    return (
        <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] transition-colors duration-300 no-print">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                <p className="text-center md:text-left">{t.footer.copyright}</p>

                <div className="flex items-center gap-2">
                    {t.contact.socials.map((s) => (
                        <a
                            key={s.id}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={s.name}
                            title={s.name}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-[#7C5CBF] dark:hover:text-[#A78BFA] transition-colors"
                        >
                            {renderSocialIcon(s.id)}
                        </a>
                    ))}
                </div>

                <div className="flex items-center gap-5">
                    <button
                        type="button"
                        onClick={onOpenCv}
                        className="hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors cursor-pointer"
                    >
                        {t.footer.viewCv}
                    </button>
                    <a
                        href="#gioi-thieu"
                        className="hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
                    >
                        {t.footer.backToTop} ↑
                    </a>
                </div>
            </div>
        </footer>
    );
}
