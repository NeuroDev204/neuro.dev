"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { MorphixSimulator } from "../MorphixSimulator";
import { useLanguage } from "../../i18n";

export function MorphixBeat() {
    const { t } = useLanguage();
    const morphix = t.work.morphix;

    return (
        <section id="morphix" className="scroll-mt-24 pt-20 sm:pt-28">
            <div className="wrap space-y-10">
                <div className="mx-auto max-w-3xl text-center">
                    <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                        {t.work.eyebrow}
                    </span>
                    <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-fg sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
                        {t.work.title}
                    </h2>
                    <p className="mx-auto mt-3 max-w-2xl text-base text-fg-2 sm:text-lg">
                        {t.work.subtitle}
                    </p>
                </div>

                <motion.article
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="feature-card items-stretch gap-2 lg:grid-cols-12"
                >
                    <div className="flex flex-col justify-center space-y-5 p-6 sm:p-8 lg:col-span-5 xl:p-10">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-bg p-1.5 shadow-xs">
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
                                                : "border border-line bg-bg text-fg-2"
                                        }`}
                                    >
                                        {badge}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <h3 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
                            {morphix.title}
                        </h3>

                        <p className="text-sm leading-relaxed text-fg-2 sm:text-base">
                            {morphix.description}
                        </p>

                        <ul className="space-y-2 text-sm text-fg-2">
                            {morphix.highlights.map((item) => (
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
                            {morphix.stats.map((stat) => (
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

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <a
                                href="https://morphix.neuro.io.vn"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-fg px-5 py-2.5 text-sm font-medium text-surface transition-transform hover:-translate-y-0.5"
                            >
                                <span>{t.work.visitSite}</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                            <a
                                href="https://github.com/NeuroDev204/morphix"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg"
                            >
                                <span>{t.work.source}</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </div>

                    <div className="feature-art flex items-center lg:col-span-7">
                        <div className="w-full">
                            <MorphixSimulator />
                        </div>
                    </div>
                </motion.article>
            </div>
        </section>
    );
}
