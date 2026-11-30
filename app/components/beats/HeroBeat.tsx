"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useLanguage } from "../../i18n";

interface HeroBeatProps {
    isActive: boolean;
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

export function HeroBeat({
    isActive,
    onExploreWork,
    onStartProject,
}: HeroBeatProps) {
    const { t } = useLanguage();

    return (
        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-12">
            <div className="space-y-4 lg:col-span-7 xl:space-y-5">
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={
                        isActive ? { opacity: 1, y: 0 } : { opacity: 0.7, y: 0 }
                    }
                    transition={{ duration: 0.35 }}
                    className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-3 py-1 font-mono text-[11px] font-medium text-accent"
                >
                    <span className="relative h-2 w-2 rounded-full bg-accent ping-dot" />
                    <span>{t.hero.badge}</span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 16 }}
                    animate={
                        isActive ? { opacity: 1, y: 0 } : { opacity: 0.8, y: 0 }
                    }
                    transition={{ duration: 0.45, delay: 0.04 }}
                    className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl lg:text-[2.55rem] lg:leading-[1.08] xl:text-5xl"
                >
                    {t.hero.title}
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={
                        isActive ? { opacity: 1, y: 0 } : { opacity: 0.8, y: 0 }
                    }
                    transition={{ duration: 0.45, delay: 0.08 }}
                    className="max-w-xl text-sm leading-relaxed text-fg-2 sm:text-base"
                >
                    {t.hero.description}
                </motion.p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {t.hero.metrics.map((metric, idx) => (
                        <motion.div
                            key={metric.value}
                            initial={{ opacity: 0, y: 14 }}
                            animate={
                                isActive
                                    ? { opacity: 1, y: 0 }
                                    : { opacity: 0.8, y: 0 }
                            }
                            transition={{
                                duration: 0.4,
                                delay: 0.1 + idx * 0.05,
                            }}
                            className="float-surface rounded-2xl px-3.5 py-2.5"
                        >
                            <div className="font-mono text-base font-semibold text-accent xl:text-lg">
                                {metric.value}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-fg-2">
                                {metric.label}
                            </p>
                        </motion.div>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 font-mono text-[11px] font-medium text-muted">
                        {t.hero.stackLabel}:
                    </span>
                    {CORE_STACK.map((item) => (
                        <span
                            key={item}
                            className="rounded-full border border-line bg-surface/80 px-2.5 py-0.5 font-mono text-[11px] text-fg-2"
                        >
                            {item}
                        </span>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                        type="button"
                        onClick={onExploreWork}
                        className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-xs font-medium text-surface transition-transform hover:-translate-y-0.5 sm:text-sm"
                    >
                        <span>{t.hero.scrollHint}</span>
                        <span aria-hidden="true">↓</span>
                    </button>

                    <button
                        type="button"
                        onClick={onStartProject}
                        className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover sm:text-sm"
                    >
                        <span>{t.hero.primaryCta}</span>
                    </button>

                    <a
                        href="/api/download-cv"
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 font-mono text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg sm:text-sm"
                    >
                        <span>{t.hero.cvCta}</span>
                        <span aria-hidden="true">↓</span>
                    </a>
                </div>
            </div>

            <div className="relative flex flex-col items-center lg:col-span-5 lg:items-end">
                <div className="relative w-full max-w-[340px] lg:max-w-[360px] xl:max-w-[400px]">
                    <div className="studio-win overflow-hidden p-2">
                        <div className="relative aspect-[1000/934] w-full overflow-hidden rounded-[14px] bg-bg-soft">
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
                    </div>

                    <div className="float-surface floating-bob mt-3 rounded-2xl p-3.5 sm:p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                            <div className="shrink-0">
                                <div className="whitespace-nowrap text-sm font-semibold text-fg">
                                    {t.hero.profile.name}
                                </div>
                                <div className="whitespace-nowrap font-mono text-[11px] text-accent">
                                    {t.hero.profile.role}
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                                <a
                                    href="https://github.com/NeuroDev204"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="whitespace-nowrap rounded-full border border-line bg-bg px-2 py-0.5 text-fg-2 transition-colors hover:border-accent hover:text-accent"
                                >
                                    {t.hero.profile.github} ↗
                                </a>
                                <a
                                    href="https://www.linkedin.com/in/syvan2004/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="whitespace-nowrap rounded-full border border-line bg-bg px-2 py-0.5 text-fg-2 transition-colors hover:border-accent hover:text-accent"
                                >
                                    {t.hero.profile.linkedin} ↗
                                </a>
                                <a
                                    href="https://morphix.neuro.io.vn"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hidden whitespace-nowrap rounded-full border border-accent-border bg-accent-soft px-2 py-0.5 text-accent sm:inline-flex"
                                >
                                    {t.hero.profile.morphix} ↗
                                </a>
                            </div>
                        </div>

                        <dl className="mt-2.5 grid grid-cols-1 gap-1.5 text-[11px] sm:grid-cols-2">
                            {t.hero.profile.credentials.map((cred) => (
                                <div key={cred.label} className="min-w-0">
                                    <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                                        {cred.label}
                                    </dt>
                                    <dd className="line-clamp-2 leading-snug font-medium text-fg-2">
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
