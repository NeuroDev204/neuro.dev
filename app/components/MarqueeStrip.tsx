"use client";

import { useLanguage } from "../i18n";

export function MarqueeStrip(): React.JSX.Element {
    const { t } = useLanguage();

    return (
        <div
            aria-hidden="true"
            className="marquee-wrapper border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#111114] py-3 overflow-hidden whitespace-nowrap select-none"
        >
            <div className="animate-editorial-marquee inline-flex items-center gap-6 text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                {[...t.marquee, ...t.marquee].map((item, idx) => (
                    <span key={`${item}-${idx}`} className="inline-flex items-center gap-6">
                        <span>{item}</span>
                        <span className="text-[#2563EB] dark:text-[#60A5FA]">·</span>
                    </span>
                ))}
            </div>
        </div>
    );
}
