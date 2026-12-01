"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { motion } from "motion/react";
import type { VideoSource } from "../BlurVideo";
import { useLanguage } from "../../i18n";

const BlurVideo = dynamic(() => import("../BlurVideo"), {
    loading: () => (
        <div className="aspect-video w-full animate-pulse bg-white/[0.04]" />
    ),
});

const BLUR_DEMO_SOURCES: VideoSource[] = [
    { src: "/Blur_Demo.webm", type: "video/webm" },
    { src: "/Blur_Demo.mp4", type: "video/mp4" },
];

export function BlurBeat() {
    const { t } = useLanguage();
    const blur = t.work.blur;
    const pipeline = t.hero.architecture;

    return (
        <section
            id="blur"
            className="scroll-mt-24 border-t border-line py-16 sm:py-24"
        >
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="wrap"
            >
                <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-11">
                    <div className="order-2 space-y-3.5 lg:order-1 lg:col-span-7">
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
                                <span className="font-mono text-[10px] font-medium text-accent">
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

                        <div className="flex items-stretch gap-3 border-t border-line pt-3">
                            <div
                                aria-hidden="true"
                                className="relative my-1 w-px shrink-0 bg-line"
                            >
                                <span className="pipeline-packet absolute -left-[3px] h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
                            </div>
                            <div className="flex-1">
                                <div className="mb-2 flex items-center justify-between">
                                    <span className="font-mono text-[11px] font-medium text-fg">
                                        {pipeline.eyebrow}
                                    </span>
                                    <span className="font-mono text-[10px] font-medium text-accent">
                                        Kafka → ONNX → CQRS
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 divide-y divide-line border-t border-line sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                                    {pipeline.steps.map((step, idx) => (
                                        <div
                                            key={step.title}
                                            className={`py-2 sm:px-3 ${
                                                idx === 0 ? "sm:pl-0" : ""
                                            } ${
                                                step.highlight
                                                    ? "bg-accent-soft/45"
                                                    : ""
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-1">
                                                <span className="truncate text-[11px] font-medium text-fg">
                                                    {step.title}
                                                </span>
                                                <span className="shrink-0 font-mono text-[10px] font-medium text-accent">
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

                    <div className="order-1 space-y-4 lg:order-2 lg:col-span-5">
                        <div className="flex flex-wrap items-center gap-3">
                            <Image
                                src="/blur.webp"
                                alt="Blur logo"
                                width={36}
                                height={36}
                                loading="lazy"
                                decoding="async"
                                className="h-9 w-9 shrink-0 rounded-md border border-line object-cover"
                            />
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
                                {blur.badges.map((badge, idx) => (
                                    <span
                                        key={badge}
                                        className={
                                            idx === 0
                                                ? "font-medium text-accent"
                                                : "text-muted"
                                        }
                                    >
                                        {badge}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <h2 className="text-2xl font-medium tracking-tight text-fg sm:text-3xl xl:text-[2.15rem] xl:leading-tight">
                            {blur.title}
                        </h2>

                        <p className="text-sm leading-relaxed text-fg-2 sm:text-base">
                            {blur.description}
                        </p>

                        <ul className="space-y-1.5 text-sm text-fg-2">
                            {blur.highlights.map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-2.5"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent"
                                    />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="grid grid-cols-3 divide-x divide-line border-y border-line py-3">
                            {blur.stats.map((stat, idx) => (
                                <div
                                    key={stat.label}
                                    className={
                                        idx === 0
                                            ? "pr-3"
                                            : idx === 1
                                              ? "px-3"
                                              : "pl-3"
                                    }
                                >
                                    <div className="font-mono text-base font-medium text-fg sm:text-lg">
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
                                className="inline-flex items-center gap-1.5 rounded-md border border-line px-5 py-2.5 text-sm font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg"
                            >
                                <span>{t.work.source}</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </div>
                </div>
            </motion.div>
        </section>
    );
}
