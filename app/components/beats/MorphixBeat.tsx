"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { MorphixSimulator } from "../MorphixSimulator";
import { useLanguage } from "../../i18n";

interface MorphixBeatProps {
    isActive: boolean;
}

export function MorphixBeat({ isActive }: MorphixBeatProps) {
    const { t } = useLanguage();
    const morphix = t.work.morphix;

    return (
        <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-9 xl:gap-12">
            <motion.div
                initial={{ opacity: 0, x: -18 }}
                animate={
                    isActive ? { opacity: 1, x: 0 } : { opacity: 0.75, x: 0 }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4 lg:col-span-5"
            >
                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface p-1.5 shadow-xs">
                        <Image
                            src="/logos/morphix.svg"
                            alt="Morphix logo"
                            width={32}
                            height={32}
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {morphix.badges.map((badge, idx) => (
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
                    {morphix.title}
                </h2>

                <p className="text-sm leading-relaxed text-fg-2 sm:text-base">
                    {morphix.description}
                </p>

                <ul className="space-y-2 text-xs text-fg-2 sm:text-sm">
                    {morphix.highlights.map((item) => (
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
                    {morphix.stats.map((stat) => (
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

                <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                        href="https://morphix.neuro.io.vn"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-fg px-4 py-2 text-xs font-medium text-surface transition-transform hover:-translate-y-0.5 sm:text-sm"
                    >
                        <span>{t.work.visitSite}</span>
                        <span aria-hidden="true">↗</span>
                    </a>
                    <a
                        href="https://github.com/NeuroDev204/morphix"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg sm:text-sm"
                    >
                        <span>{t.work.source}</span>
                        <span aria-hidden="true">↗</span>
                    </a>
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, x: 18 }}
                animate={
                    isActive ? { opacity: 1, x: 0 } : { opacity: 0.75, x: 0 }
                }
                transition={{
                    duration: 0.45,
                    delay: 0.06,
                    ease: [0.22, 1, 0.36, 1],
                }}
                className="lg:col-span-7"
            >
                <MorphixSimulator />
            </motion.div>
        </div>
    );
}
