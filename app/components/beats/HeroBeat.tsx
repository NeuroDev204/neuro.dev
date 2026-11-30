"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useLanguage } from "../../i18n";

const CORE_STACK = [
    "PyTorch · ONNX",
    "Spring Boot · Kafka",
    "Rust",
    "Next.js · TypeScript",
    "Redis · PostgreSQL",
];

export function HeroBeat() {
    const { t } = useLanguage();
    const heroRef = useRef<HTMLElement>(null);

    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });

    const sunY = useTransform(scrollYProgress, [0, 1], [0, 90]);
    const auroraScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
    const copyY = useTransform(scrollYProgress, [0, 1], [0, 42]);

    const words = t.hero.title.split(" ");

    return (
        <section id="intro" ref={heroRef} className="relative scroll-mt-0">
            <div className="hero-galaxy-top">
                <motion.div
                    aria-hidden="true"
                    style={{ scale: auroraScale }}
                    className="pointer-events-none absolute -inset-24 -z-10"
                >
                    <div className="galaxy-aurora h-full w-full" />
                </motion.div>

                <div
                    aria-hidden="true"
                    className="galaxy-stars pointer-events-none absolute inset-0 -z-10"
                />

                <motion.div
                    aria-hidden="true"
                    style={{ y: sunY }}
                    className="pointer-events-none absolute left-[-10%] top-[44%] -z-10 h-[72%] w-[120%]"
                >
                    <div
                        className="h-full w-full"
                        style={{
                            background:
                                "radial-gradient(closest-side, rgba(94, 234, 212, 0.42) 0%, rgba(167, 139, 250, 0.28) 32%, rgba(99, 102, 241, 0.1) 56%, transparent 78%)",
                        }}
                    />
                </motion.div>

                <motion.div
                    style={{ y: copyY }}
                    className="wrap relative z-10 flex flex-col items-center text-center"
                >
                    <a
                        href="#contact"
                        className="mb-7 inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-teal-100 backdrop-blur-md transition-colors hover:bg-white/18 sm:text-sm"
                    >
                        <span className="relative h-2 w-2 shrink-0 rounded-full bg-teal-300 ping-dot" />
                        <span className="truncate">{t.hero.badge}</span>
                        <span aria-hidden="true">↗</span>
                    </a>

                    <h1 className="max-w-[16ch] text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-[4.25rem] xl:leading-[1.03]">
                        {words.map((word, idx) => (
                            <motion.span
                                key={`${word}-${idx}`}
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.42,
                                    delay: idx * 0.045,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="mr-[0.26em] inline-block last:mr-0"
                            >
                                {word}
                            </motion.span>
                        ))}
                    </h1>

                    <motion.p
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.28 }}
                        className="mt-5 max-w-2xl text-base leading-relaxed text-white/84 sm:text-lg"
                    >
                        {t.hero.description}
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.36 }}
                        className="mt-8 flex flex-wrap items-center justify-center gap-3"
                    >
                        <a
                            href="#morphix"
                            className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-slate-950 shadow-[0_8px_28px_-8px_rgba(4,7,20,0.65)] transition-transform hover:-translate-y-0.5 hover:bg-teal-50 sm:text-base"
                        >
                            <span>{t.hero.scrollHint}</span>
                            <span aria-hidden="true">↓</span>
                        </a>
                        <a
                            href="#contact"
                            className="inline-flex h-12 items-center gap-2 rounded-xl bg-slate-950/75 px-6 text-sm font-semibold text-white ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-slate-950 sm:text-base"
                        >
                            <span>{t.hero.primaryCta}</span>
                        </a>
                        <a
                            href="/api/download-cv"
                            className="inline-flex h-12 items-center gap-2 rounded-xl bg-white/12 px-5 font-mono text-xs font-medium text-white ring-1 ring-white/22 backdrop-blur-md transition-colors hover:bg-white/22 sm:text-sm"
                        >
                            <span>{t.hero.cvCta}</span>
                            <span aria-hidden="true">↓</span>
                        </a>
                    </motion.div>
                </motion.div>
            </div>

            <div className="wrap relative z-20 -mt-36 sm:-mt-44">
                <div className="studio-win overflow-hidden p-5 sm:p-7 xl:p-9">
                    <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
                        <div className="space-y-5 lg:col-span-7">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {t.hero.metrics.map((metric) => (
                                    <div
                                        key={metric.value}
                                        className="rounded-2xl border border-line bg-bg-soft/75 p-4"
                                    >
                                        <div className="font-mono text-lg font-semibold text-accent sm:text-xl">
                                            {metric.value}
                                        </div>
                                        <p className="mt-1 text-xs leading-snug text-fg-2">
                                            {metric.label}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <span className="mr-1 font-mono text-xs font-semibold text-muted">
                                    {t.hero.stackLabel}:
                                </span>
                                {CORE_STACK.map((item) => (
                                    <span
                                        key={item}
                                        className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-xs text-fg-2"
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>

                            <div className="rounded-2xl border border-line bg-bg-soft/55 p-4 sm:p-5">
                                <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
                                    <div>
                                        <div className="text-base font-semibold text-fg">
                                            {t.hero.profile.name}
                                        </div>
                                        <div className="font-mono text-xs text-accent">
                                            {t.hero.profile.role}
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                                        <a
                                            href="https://github.com/NeuroDev204"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1 text-fg-2 transition-colors hover:border-accent hover:text-accent"
                                        >
                                            {t.hero.profile.github} ↗
                                        </a>
                                        <a
                                            href="https://www.linkedin.com/in/syvan2004/"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1 text-fg-2 transition-colors hover:border-accent hover:text-accent"
                                        >
                                            {t.hero.profile.linkedin} ↗
                                        </a>
                                        <a
                                            href="https://morphix.neuro.io.vn"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="whitespace-nowrap rounded-full border border-accent-border bg-accent-soft px-3 py-1 font-semibold text-accent"
                                        >
                                            {t.hero.profile.morphix} ↗
                                        </a>
                                    </div>
                                </div>

                                <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 sm:text-sm">
                                    {t.hero.profile.credentials.map((cred) => (
                                        <div key={cred.label}>
                                            <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                                                {cred.label}
                                            </dt>
                                            <dd className="mt-0.5 font-medium text-fg">
                                                {cred.value}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        </div>

                        <div className="lg:col-span-5">
                            <div className="overflow-hidden rounded-2xl border border-line bg-bg-soft p-2 shadow-sm">
                                <div className="relative aspect-[1000/934] w-full overflow-hidden rounded-xl">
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
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
