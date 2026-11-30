"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { useLanguage } from "../../i18n";

const ROUTES = [
    { method: "GET", path: "/api/v1/products", badge: "200 · cached", locked: false },
    { method: "POST", path: "/api/v1/flash-sale", badge: "LOCKED", locked: true },
    { method: "POST", path: "/api/v1/vnpay/ipn", badge: "HMAC · Verified", locked: false },
];

const EQ_BANDS = [
    { label: "32", height: "48%" },
    { label: "64", height: "72%" },
    { label: "125", height: "86%" },
    { label: "250", height: "64%" },
    { label: "500", height: "78%" },
    { label: "1k", height: "92%" },
    { label: "2k", height: "70%" },
    { label: "4k", height: "84%" },
    { label: "8k", height: "58%" },
];

export function SystemsBeat() {
    const { t } = useLanguage();
    const { systems, ecommerce, coral } = t.work;

    return (
        <section id="systems" className="scroll-mt-24 pt-20 sm:pt-28">
            <div className="wrap space-y-10">
                <div className="mx-auto max-w-3xl text-center">
                    <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                        {systems.eyebrow}
                    </span>
                    <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-fg sm:text-4xl lg:text-[2.6rem] lg:leading-[1.1]">
                        {systems.title}
                    </h2>
                    <p className="mx-auto mt-3 max-w-2xl text-base text-fg-2 sm:text-lg">
                        {systems.description}
                    </p>
                </div>

                <div className="grid items-stretch gap-6 lg:grid-cols-2 xl:gap-8">
                    <motion.article
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.45 }}
                        className="studio-win flex flex-col justify-between overflow-hidden"
                    >
                        <div>
                            <div className="flex items-center justify-between border-b border-line bg-bg-soft/80 px-5 py-3">
                                <div className="flex items-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/75" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-success/75" />
                                    <span className="ml-2 font-mono text-[11px] text-muted">
                                        {ecommerce.windowTitle}
                                    </span>
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold text-accent">
                                    <span className="relative h-1.5 w-1.5 rounded-full bg-accent ping-dot" />
                                    <span>{ecommerce.statusBadge}</span>
                                </span>
                            </div>

                            <div className="space-y-4 p-6">
                                <div className="flex items-start gap-3.5">
                                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-line bg-surface">
                                        <Image
                                            src="/ecommerce.jpg"
                                            alt={ecommerce.title}
                                            width={48}
                                            height={48}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <div className="flex flex-wrap gap-1.5">
                                            {ecommerce.badges.map((badge) => (
                                                <span
                                                    key={badge}
                                                    className="rounded-full border border-line bg-bg px-2.5 py-0.5 font-mono text-[11px] font-medium text-fg-2"
                                                >
                                                    {badge}
                                                </span>
                                            ))}
                                        </div>
                                        <h3 className="text-xl font-semibold text-fg">
                                            {ecommerce.title}
                                        </h3>
                                    </div>
                                </div>

                                <p className="text-sm leading-relaxed text-fg-2">
                                    {ecommerce.description}
                                </p>

                                <div className="space-y-2 rounded-xl border border-line bg-bg/70 p-3 font-mono text-xs">
                                    {ROUTES.map((route) => (
                                        <div
                                            key={route.path}
                                            className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 ${
                                                route.locked
                                                    ? "border border-accent-border bg-accent-soft/80"
                                                    : "bg-surface"
                                            }`}
                                        >
                                            <div className="flex min-w-0 items-center gap-2">
                                                <span
                                                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                                        route.method === "POST"
                                                            ? "bg-accent text-accent-fg"
                                                            : "bg-bg-soft text-fg-2"
                                                    }`}
                                                >
                                                    {route.method}
                                                </span>
                                                <span className="truncate text-fg">
                                                    {route.path}
                                                </span>
                                            </div>
                                            <span
                                                className={`shrink-0 text-[11px] font-semibold ${
                                                    route.locked
                                                        ? "text-accent"
                                                        : "text-muted"
                                                }`}
                                            >
                                                {route.badge}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end px-6 pb-6">
                            <a
                                href="https://github.com/NeuroDev204/Neuro_Ecommerce_Backend"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg sm:text-sm"
                            >
                                <span>{t.work.source}</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </motion.article>

                    <motion.article
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.45, delay: 0.08 }}
                        className="studio-win flex flex-col justify-between overflow-hidden"
                    >
                        <div>
                            <div className="flex items-center justify-between border-b border-line bg-bg-soft/80 px-5 py-3">
                                <div className="flex items-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/75" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-success/75" />
                                    <span className="ml-2 font-mono text-[11px] text-muted">
                                        {coral.windowTitle}
                                    </span>
                                </div>
                                <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[10px] font-semibold text-fg-2">
                                    {coral.statusBadge}
                                </span>
                            </div>

                            <div className="space-y-4 p-6">
                                <div className="flex items-start gap-3.5">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-surface p-1.5">
                                        <Image
                                            src="/logos/coral.svg"
                                            alt="Coral logo"
                                            width={36}
                                            height={36}
                                            className="h-full w-full object-contain"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <div className="flex flex-wrap gap-1.5">
                                            {coral.badges.map((badge) => (
                                                <span
                                                    key={badge}
                                                    className="rounded-full border border-line bg-bg px-2.5 py-0.5 font-mono text-[11px] font-medium text-fg-2"
                                                >
                                                    {badge}
                                                </span>
                                            ))}
                                        </div>
                                        <h3 className="text-xl font-semibold text-fg">
                                            {coral.title}
                                        </h3>
                                    </div>
                                </div>

                                <p className="text-sm leading-relaxed text-fg-2">
                                    {coral.description}
                                </p>

                                <div className="rounded-xl border border-line bg-bg/70 px-4 py-4">
                                    <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-muted">
                                        <span>9-Band Parametric Equalizer</span>
                                        <span className="text-accent">48 kHz · &lt; 6 ms</span>
                                    </div>
                                    <div
                                        aria-hidden="true"
                                        className="grid h-24 grid-cols-9 items-end gap-2.5 pt-2"
                                    >
                                        {EQ_BANDS.map((band, idx) => (
                                            <div
                                                key={band.label}
                                                className="flex h-full flex-col items-center justify-end gap-1.5"
                                            >
                                                <div
                                                    className="eq-bar w-full max-w-[18px] rounded-t-md bg-gradient-to-t from-accent to-accent-hot"
                                                    style={
                                                        {
                                                            height: band.height,
                                                            "--delay": `${idx * 110}ms`,
                                                        } as CSSProperties
                                                    }
                                                />
                                                <span className="font-mono text-[10px] text-muted">
                                                    {band.label}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end px-6 pb-6">
                            <a
                                href="https://github.com/NeuroDev204/coral"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg sm:text-sm"
                            >
                                <span>{t.work.source}</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </motion.article>
                </div>
            </div>
        </section>
    );
}
