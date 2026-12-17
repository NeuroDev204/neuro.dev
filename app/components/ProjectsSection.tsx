"use client";

import Image from "next/image";
import { LuArrowUpRight } from "react-icons/lu";
import { useLanguage } from "../i18n";
import type { ProjectId } from "../i18n/translations";
import BlurVideo from "./BlurVideo";
import { MorphixSimulator } from "./MorphixSimulator";
import { BlurReveal, StaggerGroup, StaggerItem } from "./motion/MotionPrimitives";

interface ProjectsSectionProps {
    onSelectProject: (id: ProjectId) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps): React.JSX.Element {
    const { t } = useLanguage();
    const items = t.projects.items;
    const greentech = items.find((p) => p.id === "greentech")!;
    const morphix = items.find((p) => p.id === "morphix")!;
    const blur = items.find((p) => p.id === "blur")!;
    const ecommerce = items.find((p) => p.id === "ecommerce")!;
    const coral = items.find((p) => p.id === "coral")!;

    return (
        <section
            id="du-an"
            className="scroll-mt-16 py-20 lg:py-24 border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors duration-300"
        >
            <div className="max-w-6xl mx-auto px-6">
                <BlurReveal className="mb-9">
                    <span className="font-mono text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] block mb-1.5">
                        {t.projects.eyebrow}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 max-w-2xl">
                        {t.projects.title}
                    </h2>
                    <p className="mt-2 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 max-w-xl">
                        {t.projects.subtitle}
                    </p>
                </BlurReveal>

                <div className="space-y-6">
                    {/* 1. GreenTech */}
                    <BlurReveal>
                        <article className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-center rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 transition-colors hover:border-[#2563EB]/50 dark:hover:border-[#60A5FA]/50">
                            <div className="space-y-3">
                                <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{greentech.meta}</div>
                                <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">{greentech.title}</h3>
                                <div className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">{greentech.category}</div>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{greentech.summary}</p>
                                <div className="text-[13px] text-zinc-800 dark:text-zinc-200 pl-3 py-2 border-l-2 border-[#2563EB] dark:border-[#60A5FA] bg-[#FAFAFA] dark:bg-[#09090B] rounded-r-lg">
                                    <strong>{t.projects.highlightPrefix}</strong> {greentech.highlight}
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {greentech.stack.map((s) => (
                                        <span key={s} className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-[#FAFAFA] dark:bg-[#09090B] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => onSelectProject(greentech.id)}
                                        data-cursor-label={t.common.viewProject}
                                        className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        {t.projects.viewArchitecture}
                                    </button>
                                    <a
                                        href={greentech.liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors"
                                    >
                                        <span>{t.projects.visitSite}</span>
                                        <LuArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                                    </a>
                                </div>
                            </div>

                            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden">
                                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80 px-3.5 py-2 font-mono text-[11px] text-zinc-500">
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                                        <span className="ml-2">{t.projects.greentechPreview.windowTitle}</span>
                                    </div>
                                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">● {t.projects.liveStatus}</span>
                                </div>
                                <div className="p-3.5 space-y-2">
                                    <div className="flex items-center gap-2.5 mb-2">
                                        <Image
                                            src="/logos/greentech.png"
                                            alt={t.projects.greentechPreview.company}
                                            width={36}
                                            height={36}
                                            className="w-9 h-9 rounded-lg bg-white p-1 border border-zinc-200 object-contain"
                                        />
                                        <strong className="text-sm text-zinc-950 dark:text-zinc-50">{t.projects.greentechPreview.company}</strong>
                                    </div>
                                    {t.projects.greentechPreview.routes.map((r) => (
                                        <div
                                            key={r.path}
                                            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 font-mono text-[11.5px]"
                                        >
                                            <span className="text-zinc-700 dark:text-zinc-300">{r.path}</span>
                                            <span className="px-2 py-0.5 rounded bg-[#FAFAFA] dark:bg-[#09090B] border border-zinc-200 dark:border-zinc-800 text-[11px] text-[#2563EB] dark:text-[#60A5FA]">
                                                {r.label}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </article>
                    </BlurReveal>

                    {/* 2. Morphix */}
                    <BlurReveal>
                        <article className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-center rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 transition-colors hover:border-[#2563EB]/50 dark:hover:border-[#60A5FA]/50">
                            <div className="space-y-3">
                                <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{morphix.meta}</div>
                                <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">{morphix.title}</h3>
                                <div className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">{morphix.category}</div>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{morphix.summary}</p>
                                <div className="text-[13px] text-zinc-800 dark:text-zinc-200 pl-3 py-2 border-l-2 border-[#2563EB] dark:border-[#60A5FA] bg-[#FAFAFA] dark:bg-[#09090B] rounded-r-lg">
                                    <strong>{t.projects.highlightPrefix}</strong> {morphix.highlight}
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {morphix.stack.map((s) => (
                                        <span key={s} className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-[#FAFAFA] dark:bg-[#09090B] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => onSelectProject(morphix.id)}
                                        data-cursor-label={t.common.viewProject}
                                        className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        {t.projects.viewArchitecture}
                                    </button>
                                    <a
                                        href={morphix.liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors"
                                    >
                                        <span>{t.projects.visitSite}</span>
                                        <LuArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                                    </a>
                                    <a
                                        href={morphix.repoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors"
                                    >
                                        <span>{t.projects.source}</span>
                                        <LuArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                                    </a>
                                </div>
                            </div>

                            <MorphixSimulator />
                        </article>
                    </BlurReveal>

                    {/* 3. Blur */}
                    <BlurReveal>
                        <article className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-center rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 transition-colors hover:border-[#2563EB]/50 dark:hover:border-[#60A5FA]/50">
                            <div className="space-y-3">
                                <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{blur.meta}</div>
                                <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">{blur.title}</h3>
                                <div className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">{blur.category}</div>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{blur.summary}</p>
                                <div className="text-[13px] text-zinc-800 dark:text-zinc-200 pl-3 py-2 border-l-2 border-[#2563EB] dark:border-[#60A5FA] bg-[#FAFAFA] dark:bg-[#09090B] rounded-r-lg">
                                    <strong>{t.projects.highlightPrefix}</strong> {blur.highlight}
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {blur.stack.map((s) => (
                                        <span key={s} className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-[#FAFAFA] dark:bg-[#09090B] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => onSelectProject(blur.id)}
                                        data-cursor-label={t.common.viewProject}
                                        className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        {t.projects.viewArchitecture}
                                    </button>
                                    <a
                                        href={blur.repoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors"
                                    >
                                        <span>{t.projects.source}</span>
                                        <LuArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                                    </a>
                                </div>
                            </div>

                            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden">
                                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80 px-3.5 py-2 font-mono text-[11px] text-zinc-500">
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                                        <span className="ml-2">{t.projects.blurVideo.windowTitle}</span>
                                    </div>
                                    <span className="text-[#2563EB] dark:text-[#60A5FA] font-semibold">
                                        {t.projects.blurVideo.latencyBadge}
                                    </span>
                                </div>
                                <BlurVideo
                                    sources={[
                                        { src: "/Blur_Demo.webm", type: "video/webm" },
                                        { src: "/Blur_Demo.mp4", type: "video/mp4" },
                                    ]}
                                    poster="/blur-demo-poster.webp"
                                    pauseLabel={t.projects.blurVideo.pauseVideo}
                                    playLabel={t.projects.blurVideo.playVideo}
                                    durationLabel={t.projects.blurVideo.durationLabel}
                                />
                            </div>
                        </article>
                    </BlurReveal>

                    {/* 4 & 5. Ecommerce & Coral compact 2-col row */}
                    <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {[ecommerce, coral].map((proj) => (
                            <StaggerItem key={proj.id} preset="rise">
                                <article className="h-full flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 transition-colors hover:border-[#2563EB]/50 dark:hover:border-[#60A5FA]/50">
                                    <div className="space-y-2.5">
                                        <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{proj.meta}</div>
                                        <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50">{proj.title}</h3>
                                        <div className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">{proj.category}</div>
                                        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{proj.summary}</p>
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {proj.stack.map((s) => (
                                                <span key={s} className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-[#FAFAFA] dark:bg-[#09090B] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300">
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => onSelectProject(proj.id)}
                                            data-cursor-label={t.common.viewProject}
                                            className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                                        >
                                            {t.projects.viewArchitectureShort}
                                        </button>
                                        {proj.repoUrl && (
                                            <a
                                                href={proj.repoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors"
                                            >
                                                <span>{t.projects.source}</span>
                                                <LuArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                                            </a>
                                        )}
                                    </div>
                                </article>
                            </StaggerItem>
                        ))}
                    </StaggerGroup>
                </div>
            </div>
        </section>
    );
}
