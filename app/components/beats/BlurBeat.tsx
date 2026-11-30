"use client";

import Image from "next/image";
import { motion } from "motion/react";
import BlurVideo, { type VideoSource } from "../BlurVideo";
import { useLanguage } from "../../i18n";

const BLUR_DEMO_SOURCES: VideoSource[] = [
    { src: "/Blur_Demo.webm", type: "video/webm" },
    { src: "/Blur_Demo.mp4", type: "video/mp4" },
];

export function BlurBeat() {
    const { t } = useLanguage();
    const blur = t.work.blur;
    const pipeline = t.hero.architecture;

    return (
        <section id="blur" className="scroll-mt-24 pt-10 sm:pt-14">
            <div className="wrap">
                <motion.article
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="feature-card items-stretch gap-2 lg:grid-cols-12"
                >
                    <div className="feature-art feature-art-alt order-2 flex flex-col justify-center gap-4 lg:order-1 lg:col-span-7">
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

                            <div className="aspect-video w-full overflow-hidden bg-surface-2">
                                <BlurVideo
                                    sources={BLUR_DEMO_SOURCES}
                                    poster="/blur-demo-poster.webp"
                                    pauseLabel={blur.pauseVideo}
                                    playLabel={blur.playVideo}
                                    durationLabel={blur.durationLabel}
                                    isActive={true}
                                />
                            </div>
                        </div>

                        <div className="float-surface flex items-stretch gap-3 rounded-2xl p-3.5">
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
                    </div>

                    <div className="order-1 flex flex-col justify-center space-y-5 p-6 sm:p-8 lg:order-2 lg:col-span-5 xl:p-10">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
                                <Image
                                    src="/blur.webp"
                                    alt="Blur logo"
                                    width={44}
                                    height={44}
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
                                                : "border border-line bg-bg text-fg-2"
                                        }`}
                                    >
                                        {badge}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <h3 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
                            {blur.title}
                        </h3>

                        <p className="text-sm leading-relaxed text-fg-2 sm:text-base">
                            {blur.description}
                        </p>

                        <ul className="space-y-2 text-sm text-fg-2">
                            {blur.highlights.map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-2.5"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                                    />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="grid grid-cols-3 gap-2.5">
                            {blur.stats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-xl border border-line bg-bg-soft/75 px-3 py-2.5"
                                >
                                    <div className="font-mono text-base font-semibold text-fg">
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
                                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg"
                            >
                                <span>{t.work.source}</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </div>
                </motion.article>
            </div>
        </section>
    );
}
