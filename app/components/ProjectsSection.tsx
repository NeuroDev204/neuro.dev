"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import { useLanguage } from "../i18n";
import type { ProjectId } from "../i18n/translations";
import BlurVideo from "./BlurVideo";
import { BlurReveal } from "./motion/MotionPrimitives";

interface ProjectsSectionProps {
    onSelectProject: (id: ProjectId) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps): React.JSX.Element {
    const { t } = useLanguage();
    const reduced = useReducedMotion();
    const containerRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const [maxShift, setMaxShift] = useState(0);

    useEffect(() => {
        const update = (): void => {
            if (trackRef.current) {
                const shift = Math.max(0, trackRef.current.scrollWidth - window.innerWidth + 96);
                setMaxShift(shift);
            }
        };
        update();
        const ro = new ResizeObserver(update);
        if (trackRef.current) ro.observe(trackRef.current);
        window.addEventListener("resize", update);
        return () => {
            ro.disconnect();
            window.removeEventListener("resize", update);
        };
    }, [t.projects.items.length]);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });
    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 190,
        damping: 30,
        restDelta: 0.001,
    });
    const x = useTransform(smoothProgress, [0, 1], [0, -maxShift]);

    const renderProjectVisual = (id: ProjectId): React.JSX.Element => {
        switch (id) {
            case "greentech":
                return (
                    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden">
                        <div className="flex items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80 px-3.5 py-2 font-mono text-[11px] text-zinc-500">
                            <div className="flex items-center gap-1.5 min-w-0">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 shrink-0" />
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shrink-0" />
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 shrink-0" />
                                <span className="ml-2 truncate">{t.projects.greentechPreview.windowTitle}</span>
                            </div>
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">
                                ● {t.projects.liveStatus}
                            </span>
                        </div>
                        <div className="relative aspect-[16/10] w-full bg-zinc-100 dark:bg-zinc-900">
                            <Image
                                src="/greentech-preview.png"
                                alt={t.projects.greentechPreview.company}
                                fill
                                sizes="(max-width: 1024px) 100vw, 440px"
                                className="object-cover object-top"
                            />
                        </div>
                    </div>
                );
            case "morphix":
                return (
                    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden">
                        <div className="flex items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80 px-3.5 py-2 font-mono text-[11px] text-zinc-500">
                            <div className="flex items-center gap-1.5 min-w-0">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 shrink-0" />
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shrink-0" />
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 shrink-0" />
                                <span className="ml-2 truncate">morphix.neuro.io.vn</span>
                            </div>
                            <span className="text-[#7C5CBF] dark:text-[#A78BFA] font-semibold shrink-0">Rust · Web</span>
                        </div>
                        <div className="relative aspect-[16/10] w-full bg-zinc-100 dark:bg-zinc-900">
                            <Image
                                src="/morphix-preview.png"
                                alt="Morphix Website"
                                fill
                                sizes="(max-width: 1024px) 100vw, 440px"
                                className="object-cover object-top"
                            />
                        </div>
                    </div>
                );
            case "blur":
                return (
                    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden">
                        <div className="flex items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80 px-3.5 py-2 font-mono text-[11px] text-zinc-500">
                            <div className="flex items-center gap-1.5 min-w-0">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 shrink-0" />
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shrink-0" />
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 shrink-0" />
                                <span className="ml-2 truncate">{t.projects.blurVideo.windowTitle}</span>
                            </div>
                            <span className="text-[#7C5CBF] dark:text-[#A78BFA] font-semibold shrink-0">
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
                );
            case "social-heartbeat":
                return (
                    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden">
                        <div className="flex items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80 px-3.5 py-2 font-mono text-[11px] text-zinc-500">
                            <div className="flex items-center gap-1.5 min-w-0">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 shrink-0" />
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shrink-0" />
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 shrink-0" />
                                <span className="ml-2 truncate">social-heartbeat</span>
                            </div>
                            <span className="text-[#7C5CBF] dark:text-[#A78BFA] font-semibold shrink-0">6 services · RabbitMQ</span>
                        </div>
                        <div className="relative aspect-[16/10] w-full bg-[#F4F7FA]">
                            <Image
                                src="/social-heartbeat-preview.png"
                                alt="Social Heartbeat Dashboard"
                                fill
                                unoptimized
                                sizes="(max-width: 1024px) 100vw, 440px"
                                className="object-cover object-top"
                            />
                        </div>
                    </div>
                );
            case "ecommerce":
                return (
                    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden">
                        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80 px-3.5 py-2 font-mono text-[11px] text-zinc-500">
                            <span>ecommerce-api</span>
                            <span className="text-[#7C5CBF] dark:text-[#A78BFA] font-semibold">Redis Lock</span>
                        </div>
                        <div className="relative aspect-[16/10] w-full">
                            <Image
                                src="/ecommerce.jpg"
                                alt="Neuro Ecommerce API"
                                fill
                                sizes="(max-width: 1024px) 100vw, 420px"
                                className="object-cover"
                            />
                        </div>
                    </div>
                );
            case "coral":
                return (
                    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden">
                        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80 px-3.5 py-2 font-mono text-[11px] text-zinc-500">
                            <span>coral-dsp · linux</span>
                            <span className="text-[#7C5CBF] dark:text-[#A78BFA] font-semibold">float32</span>
                        </div>
                        <div className="p-6 flex flex-col items-center justify-center text-center gap-3 aspect-[16/10] w-full">
                            <Image src="/logos/coral.svg" alt="Coral DSP" width={48} height={48} className="w-12 h-12" />
                            <strong className="text-sm text-zinc-950 dark:text-zinc-50">
                                PipeWire / PulseAudio Virtual Sink
                            </strong>
                            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                                C++ · JUCE · ~35–42 ms · 5 distros
                            </span>
                        </div>
                    </div>
                );
        }
    };

    const renderCard = (proj: (typeof t.projects.items)[number], isHorizontal: boolean): React.JSX.Element => (
        <article
            key={proj.id}
            className={`grid grid-cols-1 items-center rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] transition-colors hover:border-[#7C5CBF]/50 dark:hover:border-[#A78BFA]/50 ${
                isHorizontal
                    ? "lg:grid-cols-[1.04fr_0.96fr] w-[74vw] max-w-[740px] xl:max-w-[780px] 2xl:max-w-[840px] gap-4 xl:gap-5 p-4 xl:p-5 shrink-0 h-full"
                    : "gap-5 sm:gap-6 p-4 sm:p-6 h-full"
            }`}
        >
            <div className={isHorizontal ? "space-y-2 xl:space-y-2.5" : "space-y-3"}>
                <div className="font-mono text-[11px] xl:text-xs text-zinc-500 dark:text-zinc-400">{proj.meta}</div>
                <h3
                    className={`font-display font-bold text-zinc-950 dark:text-zinc-50 ${
                        isHorizontal ? "text-lg xl:text-[19px] leading-snug" : "text-xl"
                    }`}
                >
                    {proj.title}
                </h3>
                <div className="text-xs font-semibold text-[#7C5CBF] dark:text-[#A78BFA]">{proj.category}</div>
                <p
                    className={`text-zinc-600 dark:text-zinc-400 leading-relaxed ${
                        isHorizontal ? "text-[13px] xl:text-sm line-clamp-2" : "text-sm"
                    }`}
                >
                    {proj.summary}
                </p>
                <div
                    className={`text-zinc-800 dark:text-zinc-200 pl-3 py-1.5 border-l-2 border-[#7C5CBF] dark:border-[#A78BFA] bg-[#FAFAFA] dark:bg-[#09090B] rounded-r-lg ${
                        isHorizontal ? "text-xs xl:text-[12.5px] line-clamp-2" : "text-[13px] py-2"
                    }`}
                >
                    <strong>{t.projects.highlightPrefix}</strong> {proj.highlight}
                </div>
                <div className="flex flex-wrap gap-1.5">
                    {proj.stack.map((s) => (
                        <span
                            key={s}
                            className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-[#FAFAFA] dark:bg-[#09090B] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300"
                        >
                            {s}
                        </span>
                    ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-0.5">
                    <button
                        type="button"
                        onClick={() => onSelectProject(proj.id)}
                        data-cursor-label={t.common.viewProject}
                        className="px-3.5 py-1.5 rounded-lg bg-[#7C5CBF] hover:bg-[#6B4BA8] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                        {t.projects.viewArchitecture}
                    </button>
                    {proj.liveUrl && (
                        <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:border-[#7C5CBF] dark:hover:border-[#A78BFA] text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors"
                        >
                            <span>{proj.id === "morphix" ? t.projects.download : t.projects.visitSite}</span>
                            <LuArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                        </a>
                    )}
                    {proj.repoUrl && (
                        <a
                            href={proj.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:border-[#7C5CBF] dark:hover:border-[#A78BFA] text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors"
                        >
                            <span>{t.projects.source}</span>
                            <LuArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                        </a>
                    )}
                </div>
            </div>

            {renderProjectVisual(proj.id)}
        </article>
    );

    if (reduced) {
        return (
            <section
                id="du-an"
                className="scroll-mt-16 py-20 lg:py-24 border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors duration-300"
            >
                <div className="max-w-6xl mx-auto px-6">
                    <BlurReveal className="mb-9">
                        <span className="font-mono text-xs font-medium text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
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
                        {t.projects.items.map((proj) => renderCard(proj, false))}
                    </div>
                </div>
            </section>
        );
    }

    const topRowItems = t.projects.items.filter((_, idx) => idx % 2 === 0);
    const bottomRowItems = t.projects.items.filter((_, idx) => idx % 2 === 1);

    return (
        <section
            id="du-an"
            ref={containerRef}
            className="relative scroll-mt-16 [@media(min-width:1024px)_and_(min-height:760px)]:h-[240vh] border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors duration-300"
        >
            {/* Mobile / Tablet / Short-height laptop responsive grid */}
            <div className="[@media(min-width:1024px)_and_(min-height:760px)]:hidden py-14 sm:py-16 lg:py-20 max-w-6xl mx-auto px-4 sm:px-6">
                <BlurReveal className="mb-7 sm:mb-8">
                    <span className="font-mono text-xs font-medium text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
                        {t.projects.eyebrow}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                        {t.projects.title}
                    </h2>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                        {t.projects.subtitle}
                    </p>
                </BlurReveal>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                    {t.projects.items.map((proj) => renderCard(proj, false))}
                </div>
            </div>

            {/* Desktop sticky 2-row staggered horizontal scroll */}
            <div className="hidden [@media(min-width:1024px)_and_(min-height:760px)]:flex sticky top-16 h-[calc(100vh-4rem)] flex-col justify-center overflow-hidden py-4">
                <div className="max-w-6xl w-full mx-auto px-6 mb-4 xl:mb-5 flex items-end justify-between gap-4">
                    <div>
                        <span className="font-mono text-xs font-medium text-[#7C5CBF] dark:text-[#A78BFA] block mb-1">
                            {t.projects.eyebrow}
                        </span>
                        <h2 className="font-display text-2xl xl:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                            {t.projects.title}
                        </h2>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                            {t.projects.subtitle}
                        </p>
                    </div>
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-zinc-500 dark:text-zinc-400 shrink-0">
                        <span>{t.projects.scrollPrompt}</span>
                        <LuArrowRight className="w-3.5 h-3.5 text-[#7C5CBF] dark:text-[#A78BFA]" aria-hidden />
                    </div>
                </div>

                <motion.div
                    ref={trackRef}
                    style={{ x }}
                    className="flex flex-col gap-4 xl:gap-5 w-max will-change-transform"
                >
                    <div className="flex items-stretch gap-5 pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] pr-12">
                        {topRowItems.map((proj) => renderCard(proj, true))}
                    </div>
                    <div className="flex items-stretch gap-5 pl-[max(8.5rem,calc((100vw-72rem)/2+8.5rem))] pr-12">
                        {bottomRowItems.map((proj) => renderCard(proj, true))}
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
