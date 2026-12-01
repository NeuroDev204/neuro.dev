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
    const copyY = useTransform(scrollYProgress, [0, 1], [0, 36]);

    const words = t.hero.title.split(" ");

    return (
        <section id="intro" ref={heroRef} className="relative scroll-mt-0">
            <div className="hero-galaxy-top">
                <motion.div
                    aria-hidden="true"
                    style={{ y: sunY }}
                    className="pointer-events-none absolute left-[-10%] top-[40%] -z-10 h-[76%] w-[120%]"
                >
                    <div
                        className="h-full w-full"
                        style={{
                            background:
                                "radial-gradient(closest-side, rgba(94, 234, 212, 0.34) 0%, rgba(167, 139, 250, 0.22) 34%, rgba(99, 102, 241, 0.08) 58%, transparent 80%)",
                        }}
                    />
                </motion.div>

                <motion.div
                    style={{ y: copyY }}
                    className="wrap relative z-10 flex flex-col items-center text-center"
                >
                    <a
                        href="#contact"
                        className="mb-6 inline-flex max-w-full items-center gap-2 border-b border-white/25 pb-1 text-xs font-medium text-teal-200 transition-colors hover:border-teal-300 hover:text-white sm:text-sm"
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
                        transition={{ duration: 0.45, delay: 0.24 }}
                        className="mt-5 max-w-2xl text-base leading-relaxed text-white/84 sm:text-lg"
                    >
                        {t.hero.description}
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.32 }}
                        className="mt-8 flex flex-wrap items-center justify-center gap-3"
                    >
                        <a
                            href="#morphix"
                            className="inline-flex h-11 items-center gap-2 rounded-md bg-white px-5 text-sm font-semibold text-slate-950 transition-transform hover:-translate-y-0.5 hover:bg-teal-50 sm:text-base"
                        >
                            <span>{t.hero.scrollHint}</span>
                            <span aria-hidden="true">↓</span>
                        </a>
                        <a
                            href="#contact"
                            className="inline-flex h-11 items-center gap-2 rounded-md bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/22 backdrop-blur-md transition-colors hover:bg-white/20 sm:text-base"
                        >
                            <span>{t.hero.primaryCta}</span>
                        </a>
                        <a
                            href="/api/download-cv"
                            className="inline-flex h-11 items-center gap-2 rounded-md px-4 font-mono text-xs font-medium text-white/85 ring-1 ring-white/18 transition-colors hover:bg-white/10 hover:text-white sm:text-sm"
                        >
                            <span>{t.hero.cvCta}</span>
                            <span aria-hidden="true">↓</span>
                        </a>
                    </motion.div>
                </motion.div>
            </div>

            <div className="wrap">
                <div className="grid items-center gap-8 border-y border-line py-8 lg:grid-cols-12 lg:gap-12 lg:py-10">
                    <div className="space-y-6 lg:col-span-7">
                        <div className="grid grid-cols-1 divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                            {t.hero.metrics.map((metric, idx) => (
                                <div
                                    key={metric.value}
                                    className={`py-3 sm:py-1 ${
                                        idx === 0
                                            ? "sm:pr-5"
                                            : idx === 1
                                              ? "sm:px-5"
                                              : "sm:pl-5"
                                    }`}
                                >
                                    <div className="font-mono text-xl font-semibold text-accent sm:text-2xl">
                                        {metric.value}
                                    </div>
                                    <p className="mt-1 text-xs leading-snug text-fg-2">
                                        {metric.label}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5 font-mono text-xs text-fg-2">
                            <span className="font-semibold text-muted">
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

                        <div className="space-y-4 border-t border-line pt-5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <div className="flex items-baseline gap-3">
                                    <span className="text-base font-semibold text-fg">
                                        {t.hero.profile.name}
                                    </span>
                                    <span className="font-mono text-xs text-accent">
                                        {t.hero.profile.role}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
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
                                        className="font-semibold text-accent hover:underline"
                                    >
                                        {t.hero.profile.morphix} ↗
                                    </a>
                                </div>
                            </div>

                            <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-xs sm:grid-cols-2 sm:text-sm">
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
                    </div>
                </div>
            </div>
        </section>
    );
}
