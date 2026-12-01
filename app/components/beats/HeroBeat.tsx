"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useLanguage } from "../../i18n";

interface HeroBeatProps {
    onExploreWork: () => void;
    onStartProject: () => void;
}

const CORE_STACK = [
    "PyTorch · ONNX",
    "Spring Boot · Kafka",
    "Rust",
    "Next.js · TypeScript",
    "Redis · PostgreSQL",
];

export function HeroBeat({ onExploreWork, onStartProject }: HeroBeatProps) {
    const { t } = useLanguage();
    const words = t.hero.title.split(" ");

    return (
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14">
            <div className="space-y-5 lg:col-span-7">
                <button
                    type="button"
                    onClick={onStartProject}
                    className="inline-flex max-w-full items-center gap-2 border-b border-white/25 pb-1 text-left text-xs font-medium text-teal-200 transition-colors hover:border-teal-300 hover:text-white sm:text-sm"
                >
                    <span className="relative h-2 w-2 shrink-0 rounded-full bg-teal-300 ping-dot" />
                    <span className="truncate">{t.hero.badge}</span>
                    <span aria-hidden="true">↗</span>
                </button>

                <h1 className="max-w-[18ch] text-balance text-3xl font-medium tracking-tight text-fg sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08] xl:text-[3.35rem]">
                    {words.map((word, idx) => (
                        <motion.span
                            key={`${word}-${idx}`}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.48,
                                delay: idx * 0.04,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            className="mr-[0.25em] inline-block last:mr-0"
                        >
                            {word}
                        </motion.span>
                    ))}
                </h1>

                <p className="max-w-2xl text-sm leading-relaxed text-fg-2 sm:text-base xl:text-[17px]">
                    {t.hero.description}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={onExploreWork}
                        className="inline-flex h-10 items-center gap-2 rounded-md bg-white px-5 text-xs font-medium text-slate-950 transition-transform hover:-translate-y-0.5 hover:bg-teal-50 sm:text-sm"
                    >
                        <span>{t.hero.scrollHint}</span>
                        <span aria-hidden="true">↓</span>
                    </button>
                    <button
                        type="button"
                        onClick={onStartProject}
                        className="inline-flex h-10 items-center gap-2 rounded-md bg-white/10 px-5 text-xs font-medium text-white ring-1 ring-white/22 backdrop-blur-md transition-colors hover:bg-white/20 sm:text-sm"
                    >
                        <span>{t.hero.primaryCta}</span>
                    </button>
                    <a
                        href="/api/download-cv"
                        className="inline-flex h-10 items-center gap-2 rounded-md px-4 font-mono text-xs font-medium text-white/85 ring-1 ring-white/18 transition-colors hover:bg-white/10 hover:text-white"
                    >
                        <span>{t.hero.cvCta}</span>
                        <span aria-hidden="true">↓</span>
                    </a>
                </div>

                <div className="grid grid-cols-1 divide-y divide-line border-t border-line pt-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    {t.hero.metrics.map((metric, idx) => (
                        <div
                            key={metric.value}
                            className={`py-2.5 sm:py-0.5 ${
                                idx === 0
                                    ? "sm:pr-5"
                                    : idx === 1
                                      ? "sm:px-5"
                                      : "sm:pl-5"
                            }`}
                        >
                            <div className="font-mono text-lg font-medium text-accent sm:text-xl">
                                {metric.value}
                            </div>
                            <p className="mt-0.5 text-xs leading-snug text-fg-2">
                                {metric.label}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3 font-mono text-xs text-fg-2">
                    <span className="font-medium text-muted">
                        {t.hero.stackLabel}:
                    </span>
                    {CORE_STACK.map((item) => (
                        <span
                            key={item}
                            className="border-b border-white/15 pb-0.5 text-fg"
                        >
                            {item}
                        </span>
                    ))}
                </div>
            </div>

            <div className="flex flex-col items-center lg:col-span-5 lg:items-end">
                <div className="w-full max-w-[330px] space-y-4 xl:max-w-[390px]">
                    <div className="relative aspect-[1000/934] w-full overflow-hidden rounded-lg border border-white/15 bg-bg-soft">
                        <Image
                            src="/profile.webp"
                            alt={t.hero.profile.photoAlt}
                            width={1000}
                            height={934}
                            unoptimized
                            priority
                            className="h-full w-full object-cover object-top"
                        />
                    </div>

                    <div className="space-y-3 border-t border-line pt-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="flex items-baseline gap-2.5">
                                <span className="text-sm font-medium text-fg">
                                    {t.hero.profile.name}
                                </span>
                                <span className="font-mono text-[11px] text-accent">
                                    {t.hero.profile.role}
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                                <a
                                    href="https://github.com/NeuroDev204"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-fg-2 transition-colors hover:text-accent"
                                >
                                    {t.hero.profile.github} ↗
                                </a>
                                <a
                                    href="https://www.linkedin.com/in/syvan2004/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-fg-2 transition-colors hover:text-accent"
                                >
                                    {t.hero.profile.linkedin} ↗
                                </a>
                                <a
                                    href="https://morphix.neuro.io.vn"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-medium text-accent hover:underline"
                                >
                                    {t.hero.profile.morphix} ↗
                                </a>
                            </div>
                        </div>

                        <dl className="grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                            {t.hero.profile.credentials.map((cred) => (
                                <div key={cred.label}>
                                    <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                                        {cred.label}
                                    </dt>
                                    <dd className="mt-0.5 text-fg-2">
                                        {cred.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </div>
        </div>
    );
}
