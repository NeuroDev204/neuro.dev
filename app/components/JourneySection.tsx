"use client";

import { useState } from "react";
import { LuArrowUpRight } from "react-icons/lu";
import { useLanguage } from "../i18n";
import { filterAndSortJourney, type JourneyFilter } from "./journeyHelpers";
import { BlurReveal, TiltCard } from "./motion/MotionPrimitives";

interface JourneySectionProps {
    onOpenCv: () => void;
}

export function JourneySection({ onOpenCv }: JourneySectionProps): React.JSX.Element {
    const { t } = useLanguage();
    const [filter, setFilter] = useState<JourneyFilter>("all");
    const [descending, setDescending] = useState(true);

    const visibleItems = filterAndSortJourney(t.journey.items, filter, descending);

    return (
        <section
            id="hanh-trinh"
            className="scroll-mt-16 py-14 sm:py-20 lg:py-24 border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors duration-300"
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <BlurReveal className="flex flex-wrap items-end justify-between gap-4 mb-7">
                    <div>
                        <span className="font-mono text-xs font-medium text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
                            {t.journey.eyebrow}
                        </span>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 max-w-2xl">
                            {t.journey.title}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onOpenCv}
                        data-cursor-label={t.common.viewCvCursor}
                        className="px-3.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#111114] text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:border-[#7C5CBF] dark:hover:border-[#A78BFA] hover:text-[#7C5CBF] dark:hover:text-[#A78BFA] transition-colors cursor-pointer"
                    >
                        {t.journey.viewFullCv} →
                    </button>
                </BlurReveal>

                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                    <div className="flex flex-wrap gap-1.5">
                        {t.journey.filters.map((f) => {
                            const active = filter === f.key;
                            return (
                                <button
                                    key={f.key}
                                    type="button"
                                    onClick={() => setFilter(f.key as JourneyFilter)}
                                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                                        active
                                            ? "border-[#7C5CBF] dark:border-[#A78BFA] bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15 text-[#7C5CBF] dark:text-[#A78BFA] font-semibold"
                                            : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                                    }`}
                                >
                                    {f.label}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => setDescending((prev) => !prev)}
                        className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] font-mono text-xs text-zinc-600 dark:text-zinc-300 hover:border-[#7C5CBF] transition-colors cursor-pointer"
                    >
                        {descending ? t.journey.sortNewest : t.journey.sortOldest}
                    </button>
                </div>

                <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-[6px] before:top-3 before:bottom-3 before:w-[1.5px] before:bg-zinc-300 dark:before:bg-zinc-700">
                    {visibleItems.map((item) => (
                        <div
                            key={`${item.order}-${item.period}`}
                            className="relative rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] px-5 py-4 transition-colors hover:border-[#7C5CBF]/40 dark:hover:border-[#A78BFA]/40"
                        >
                            <span
                                aria-hidden="true"
                                className="absolute -left-[23px] top-5 w-3 h-3 rounded-full bg-[#7C5CBF] dark:bg-[#A78BFA] border-[3px] border-[#FAFAFA] dark:border-[#09090B]"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                                <span className="font-mono text-xs font-semibold text-[#7C5CBF] dark:text-[#A78BFA]">
                                    {item.period}
                                </span>
                                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                    {item.organization}
                                </span>
                            </div>
                            <h3 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50">
                                {item.title}
                            </h3>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                                {item.summary}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-7">
                    <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
                        <span className="font-mono text-[11px] font-semibold text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
                            {t.journey.education.tag}
                        </span>
                        <h3 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50">
                            {t.journey.education.school}
                        </h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {t.journey.education.program}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3.5">
                            {t.journey.education.stats.map((st) => (
                                <div
                                    key={st.label}
                                    className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] px-3 py-2"
                                >
                                    <strong className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50 block">
                                        {st.value}
                                    </strong>
                                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                        {st.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
                        <span className="font-mono text-[11px] font-semibold text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
                            {t.journey.certifications.tag}
                        </span>
                        <h3 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50 mb-2.5">
                            {t.journey.certifications.heading}
                        </h3>
                        <ul className="space-y-2 text-[13.5px]">
                            {t.journey.certifications.items.map((cert) => (
                                <li key={cert.title}>
                                    <a
                                        href={cert.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-[#7C5CBF] dark:hover:text-[#A78BFA] transition-colors"
                                    >
                                        <span className="font-semibold">{cert.title}</span>
                                        <span className="text-zinc-500 dark:text-zinc-400">— {cert.issuer}</span>
                                        <LuArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {t.journey.vision.map((v) => (
                        <TiltCard
                            key={v.tag}
                            className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5"
                        >
                            <span className="font-mono text-[11px] font-semibold text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
                                {v.tag}
                            </span>
                            <h3 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50 mb-1">
                                {v.title}
                            </h3>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400">{v.description}</p>
                        </TiltCard>
                    ))}
                </div>
            </div>
        </section>
    );
}
