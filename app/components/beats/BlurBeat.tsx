"use client";

import Image from "next/image";
import { motion } from "motion/react";
import BlurVideo, { type VideoSource } from "../BlurVideo";
import { useLanguage } from "../../i18n";

const BLUR_DEMO_SOURCES: VideoSource[] = [
    { src: "/Blur_Demo.webm", type: "video/webm" },
    { src: "/Blur_Demo.mp4", type: "video/mp4" },
];

interface BlurBeatProps {
    isActive: boolean;
}

export function BlurBeat({ isActive }: BlurBeatProps) {
    const { t } = useLanguage();
    const blur = t.work.blur;
    const pipeline = t.hero.architecture;

    return (
        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-7 xl:gap-11">
            <motion.div
                initial={{ opacity: 0, x: -18 }}
                animate={
                    isActive ? { opacity: 1, x: 0 } : { opacity: 0.75, x: 0 }
                }
                transition={{
                    duration: 0.45,
                    delay: 0.05,
                    ease: [0.22, 1, 0.36, 1],
                }}
                className="order-2 space-y-2.5 lg:order-1 lg:col-span-7 xl:space-y-3.5"
            >
                <div className="studio-win overflow-hidden">
                    <div className="flex items-center justify-between border-b border-line bg-bg-soft/80 px-4 py-2.5">
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/75" />
                            <span className="h-2.5 w-2.5 rounded-full bg-success/75" />
                            <span className="ml-2 font-mono text-[11px] text-muted">
                                {blur.windowTitle}
                            </span>
                        </div>
                        <span className="rounded-full border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-accent">
                            {blur.latencyBadge}
                        </span>
                    </div>

                    <div className="aspect-video w-full max-h-[225px] lg:max-h-[235px] overflow-hidden bg-surface-2 xl:max-h-[340px]">
                        <BlurVideo
                            sources={BLUR_DEMO_SOURCES}
                            poster="/blur-demo-poster.webp"
                            pauseLabel={blur.pauseVideo}
                            playLabel={blur.playVideo}
                            durationLabel={blur.durationLabel}
                            isActive={isActive}
                        />
                    </div>
                </div>

                <div className="float-surface flex items-stretch gap-3 rounded-2xl p-2.5 xl:p-3.5">
                    <div
                        aria-hidden="true"
                        className="relative my-1 w-px shrink-0 bg-line"
                    >
                        <span className="pipeline-packet absolute -left-[3px] h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
                    </div>
                    <div className="flex-1">
                        <div className="mb-2 flex items-center justify-between">
                            <span className="font-mono text-[11px] font-semibold text-fg">
                                {pipeline.eyebrow}
                            </span>
                            <span className="font-mono text-[10px] font-medium text-accent">
                                Kafka → ONNX → CQRS
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {pipeline.steps.map((step) => (
                                <div
                                    key={step.title}
                                    className={`rounded-xl border px-2.5 py-2 ${
                                        step.highlight
                                            ? "border-accent-border bg-accent-soft"
                                            : "border-line bg-bg/70"
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-1">
                                        <span className="truncate text-[11px] font-semibold text-fg">
                                            {step.title}
                                        </span>
                                        <span className="shrink-0 font-mono text-[10px] font-semibold text-accent">
                                            {step.tag}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 truncate font-mono text-[10px] text-muted">
                                        {step.detail}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, x: 18 }}
                animate={
                    isActive ? { opacity: 1, x: 0 } : { opacity: 0.75, x: 0 }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="order-1 space-y-3 lg:order-2 lg:col-span-5 xl:space-y-4"
            >
                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
                        <Image
                            src="/blur.webp"
                            alt="Blur logo"
                            width={40}
                            height={40}
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {blur.badges.map((badge, idx) => (
                            <span
                                key={badge}
                                className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                                    idx === 0
                                        ? "border border-accent-border bg-accent-soft text-accent"
                                        : "border border-line bg-surface text-fg-2"
                                }`}
                            >
                                {badge}
                            </span>
                        ))}
                    </div>
                </div>

                <h2 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl xl:text-[2.1rem] xl:leading-tight">
                    {blur.title}
                </h2>

                <p className="text-sm leading-relaxed text-fg-2 sm:text-base">
                    {blur.description}
                </p>

                <ul className="space-y-2 text-xs text-fg-2 sm:text-sm">
                    {blur.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                            <span
                                aria-hidden="true"
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                            />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>

                <div className="grid grid-cols-3 gap-2.5 pt-1">
                    {blur.stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="float-surface rounded-xl px-3 py-2"
                        >
                            <div className="font-mono text-sm font-semibold text-fg sm:text-base">
                                {stat.value}
                            </div>
                            <div className="font-mono text-[11px] text-muted">
                                {stat.label}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="pt-1">
                    <a
                        href="https://github.com/NeuroDev204/Blur"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg sm:text-sm"
                    >
                        <span>{t.work.source}</span>
                        <span aria-hidden="true">↗</span>
                    </a>
                </div>
            </motion.div>
        </div>
    );
}
