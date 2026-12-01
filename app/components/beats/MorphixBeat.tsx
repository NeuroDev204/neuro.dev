"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { motion } from "motion/react";
import { useLanguage } from "../../i18n";

const MorphixSimulator = dynamic(
    () => import("../MorphixSimulator").then((m) => m.MorphixSimulator),
    {
        loading: () => (
            <div className="studio-win h-[340px] w-full animate-pulse bg-white/[0.03]" />
        ),
    },
);

export function MorphixBeat() {
    const { t } = useLanguage();
    const morphix = t.work.morphix;

    return (
        <section id="morphix" className="scroll-mt-24 pt-20 sm:pt-28">
            <div className="wrap space-y-12">
                <div className="mx-auto max-w-3xl text-center">
                    <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                        {t.work.eyebrow}
                    </span>
                    <h2 className="mt-2 text-balance text-3xl font-medium tracking-tight text-fg sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]">
                        {t.work.title}
                    </h2>
                    <p className="mx-auto mt-3 max-w-2xl text-base text-fg-2 sm:text-lg">
                        {t.work.subtitle}
                    </p>
                </div>

                <motion.article
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
                >
                    <div className="space-y-5 lg:col-span-5">
                        <div className="flex flex-wrap items-center gap-3">
                            <Image
                                src="/logos/morphix.svg"
                                alt="Morphix logo"
                                width={36}
                                height={36}
                                loading="lazy"
                                decoding="async"
                                className="h-9 w-9 shrink-0 rounded-md object-contain"
                            />
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-fg-2">
                                {morphix.badges.map((badge, idx) => (
                                    <span
                                        key={badge}
                                        className={
                                            idx === 0
                                                ? "font-semibold text-accent"
                                                : "text-muted"
                                        }
                                    >
                                        {badge}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <h3 className="text-2xl font-medium tracking-tight text-fg sm:text-3xl">
                            {morphix.title}
                        </h3>

                        <p className="text-sm leading-relaxed text-fg-2 sm:text-base">
                            {morphix.description}
                        </p>

                        <ul className="space-y-1.5 text-sm text-fg-2">
                            {morphix.highlights.map((item) => (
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
                            {morphix.stats.map((stat, idx) => (
                                <div
                                    key={stat.label}
                                    className={idx === 0 ? "pr-3" : idx === 1 ? "px-3" : "pl-3"}
                                >
                                    <div className="font-mono text-base font-semibold text-fg sm:text-lg">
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
                                className="inline-flex items-center gap-1.5 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition-transform hover:-translate-y-0.5"
                            >
                                <span>{t.work.visitSite}</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                            <a
                                href="https://github.com/NeuroDev204/morphix"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-md border border-line px-5 py-2.5 text-sm font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg"
                            >
                                <span>{t.work.source}</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <MorphixSimulator />
                    </div>
                </motion.article>
            </div>
        </section>
    );
}
