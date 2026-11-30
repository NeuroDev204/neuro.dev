"use client";

import Image from "next/image";
import { LuArrowUpRight, LuCheck, LuGithub } from "react-icons/lu";
import { useLanguage } from "../i18n";
import BlurVideo from "./BlurVideo";
import type { VideoSource } from "./BlurVideo";
import MorphixSimulator from "./MorphixSimulator";

// VP9 first: browsers without an H.264 decoder (Edge on Linux) skip straight to it.
const BLUR_DEMO_SOURCES: VideoSource[] = [
    { src: "/Blur_Demo.webm", type: "video/webm" },
    { src: "/Blur_Demo.mp4", type: "video/mp4" },
];

const MORPHIX_SITE_URL = "https://morphix.neuro.io.vn";
const MORPHIX_REPO_URL = "https://github.com/NeuroDev204/morphix";
const BLUR_REPO_URL = "https://github.com/NeuroDev204/Blur";
const ECOMMERCE_REPO_URL = "https://github.com/NeuroDev204/Neuro_Ecommerce_Backend";
const CORAL_REPO_URL = "https://github.com/NeuroDev204/coral";

const ECOMMERCE_ENDPOINTS: { method: string; path: string; status: string; highlight?: boolean }[] = [
    { method: "GET", path: "/products", status: "200" },
    { method: "POST", path: "/cart/items", status: "201" },
    { method: "POST", path: "/flash-sale", status: "LOCKED", highlight: true },
    { method: "POST", path: "/vnpay/ipn", status: "200" },
];

const EQ_BARS: { heightPercent: number; delayMs: number; isAccent?: boolean }[] = [
    { heightPercent: 40, delayMs: 0 },
    { heightPercent: 68, delayMs: 140 },
    { heightPercent: 82, delayMs: 260 },
    { heightPercent: 48, delayMs: 380 },
    { heightPercent: 95, delayMs: 90, isAccent: true },
    { heightPercent: 78, delayMs: 210, isAccent: true },
    { heightPercent: 56, delayMs: 320 },
    { heightPercent: 74, delayMs: 60 },
    { heightPercent: 42, delayMs: 190 },
];

const pillClass = "rounded-md border border-line bg-bg-soft px-2 py-1 font-mono text-[11px] font-semibold text-fg-2";

export default function Work() {
    const { t } = useLanguage();
    const { morphix, blur, ecommerce, coral } = t.work;

    return (
        <section id="work" className="py-7">
            <div className="mb-4.5 flex flex-col justify-between gap-2 md:flex-row md:items-end">
                <div>
                    <p className="font-mono text-[11.5px] font-semibold tracking-[0.08em] text-accent uppercase">
                        {t.work.eyebrow}
                    </p>
                    <h2 className="mt-1 text-2xl font-bold tracking-[-0.025em] text-fg sm:text-[30px]">{t.work.title}</h2>
                </div>
                <p className="max-w-[46ch] text-sm text-muted">{t.work.subtitle}</p>
            </div>

            {/* Flagships: Morphix + Blur side by side; subgrid locks stage dividers and footers pixel-aligned */}
            <div className="grid grid-cols-1 gap-4.5 xl:grid-cols-2 xl:grid-rows-[auto_1fr]">
                {/* Morphix Flagship */}
                <article className="studio-card flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:grid xl:grid-rows-subgrid xl:gap-0">
                    <div className="flex flex-col border-b border-line bg-[linear-gradient(145deg,#f0fdfa_0%,#f8fafc_52%,#ecfeff_100%)] p-4 sm:p-4.5">
                        <MorphixSimulator />
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-6">
                        <div className="flex items-start gap-3.5">
                            <Image
                                src="/logos/morphix.svg"
                                alt="Morphix logo"
                                width={44}
                                height={44}
                                className="size-11 shrink-0 rounded-xl shadow-xs"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-semibold">
                                    {morphix.badges.map((badge, index) => (
                                        <span
                                            key={badge}
                                            className={
                                                index === 0
                                                    ? "inline-flex items-center gap-1.5 rounded-md border border-accent-border bg-accent-soft px-2.5 py-1 text-accent"
                                                    : pillClass
                                            }
                                        >
                                            {index === 0 && <span className="size-1.5 rounded-full bg-accent" aria-hidden />}
                                            {badge}
                                        </span>
                                    ))}
                                </div>
                                <h3 className="mt-2 text-xl font-bold tracking-tight text-fg">{morphix.title}</h3>
                            </div>
                        </div>

                        <p className="text-[14.5px] leading-relaxed text-fg-2">{morphix.description}</p>

                        <ul className="grid gap-1.5 text-[13.5px] text-fg-2">
                            {morphix.highlights.map((item) => (
                                <li key={item} className="flex gap-2">
                                    <LuCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
                            <dl className="flex flex-wrap gap-4 font-mono text-[12.5px] text-muted">
                                {morphix.stats.map((stat) => (
                                    <div key={stat.label} className="flex items-baseline gap-1.5">
                                        <dd className="font-bold text-fg">{stat.value}</dd>
                                        <dt>{stat.label}</dt>
                                    </div>
                                ))}
                            </dl>
                            <div className="flex flex-wrap items-center gap-2">
                                <a
                                    href={MORPHIX_SITE_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-[13px] font-semibold text-accent-fg shadow-[0_4px_14px_-4px_rgb(15_118_110/0.45)] transition-colors hover:bg-accent-hover"
                                >
                                    {t.work.visitSite}
                                    <LuArrowUpRight className="size-3.5" aria-hidden />
                                </a>
                                <a
                                    href={MORPHIX_REPO_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-[13px] font-semibold text-fg transition-colors hover:bg-bg-soft"
                                >
                                    <LuGithub className="size-3.5" aria-hidden />
                                    {t.work.source}
                                </a>
                            </div>
                        </div>
                    </div>
                </article>

                {/* Blur Flagship */}
                <article className="studio-card flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:grid xl:grid-rows-subgrid xl:gap-0">
                    <div className="flex flex-col border-b border-line bg-[linear-gradient(145deg,#eff6ff_0%,#f8fafc_52%,#f0f9ff_100%)] p-4 sm:p-4.5">
                        <div className="studio-win flex flex-1 flex-col overflow-hidden">
                            <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-line bg-bg-soft px-3.5 text-[11.5px] text-muted">
                                <span className="flex items-center gap-1.5" aria-hidden>
                                    <i className="block size-2.5 rounded-full bg-rose-500" />
                                    <i className="block size-2.5 rounded-full bg-amber-500" />
                                    <i className="block size-2.5 rounded-full bg-emerald-500" />
                                </span>
                                <span className="truncate font-mono font-medium text-fg-2">{blur.windowTitle}</span>
                                <span className="shrink-0 rounded-md border border-accent-border bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent">
                                    {blur.latencyBadge}
                                </span>
                            </div>
                            <BlurVideo
                                sources={BLUR_DEMO_SOURCES}
                                poster="/blur-demo-poster.webp"
                                pauseLabel={blur.pauseVideo}
                                playLabel={blur.playVideo}
                                durationLabel={blur.durationLabel}
                            />
                        </div>
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-6">
                        <div className="flex items-start gap-3.5">
                            <Image
                                src="/blur.webp"
                                alt="Blur logo"
                                width={44}
                                height={44}
                                className="size-11 shrink-0 rounded-xl border border-line object-cover shadow-xs"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {blur.badges.map((badge) => (
                                        <span key={badge} className={pillClass}>
                                            {badge}
                                        </span>
                                    ))}
                                </div>
                                <h3 className="mt-2 text-xl font-bold tracking-tight text-fg">{blur.title}</h3>
                            </div>
                        </div>

                        <p className="text-[14.5px] leading-relaxed text-fg-2">{blur.description}</p>

                        <ul className="grid gap-1.5 text-[13.5px] text-fg-2">
                            {blur.highlights.map((item) => (
                                <li key={item} className="flex gap-2">
                                    <LuCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
                            <dl className="flex flex-wrap gap-4 font-mono text-[12.5px] text-muted">
                                {blur.stats.map((stat) => (
                                    <div key={stat.label} className="flex items-baseline gap-1.5">
                                        <dd className="font-bold text-fg">{stat.value}</dd>
                                        <dt>{stat.label}</dt>
                                    </div>
                                ))}
                            </dl>
                            <a
                                href={BLUR_REPO_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-[13px] font-semibold text-fg transition-colors hover:bg-bg-soft"
                            >
                                <LuGithub className="size-3.5" aria-hidden />
                                {t.work.source}
                                <LuArrowUpRight className="size-3.5" aria-hidden />
                            </a>
                        </div>
                    </div>
                </article>
            </div>

            {/* Secondary Projects: Neuro Ecommerce API + Coral */}
            <div className="mt-4.5 grid grid-cols-1 gap-4.5 xl:grid-cols-2">
                <article className="studio-card grid grid-cols-1 items-center gap-5 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong sm:grid-cols-[260px_1fr] sm:p-5.5">
                    <div className="overflow-hidden rounded-xl border border-line bg-bg-soft font-mono" aria-hidden>
                        <div className="flex items-center justify-between border-b border-line bg-surface px-3 py-1.5 text-[10.5px] font-semibold text-muted">
                            <span>{ecommerce.windowTitle}</span>
                            <span className="text-accent">{ecommerce.statusBadge}</span>
                        </div>
                        <div className="grid gap-1 p-2.5 text-[10.5px] text-fg-2">
                            {ECOMMERCE_ENDPOINTS.map((endpoint) => (
                                <div
                                    key={endpoint.path}
                                    className={`flex items-center justify-between gap-2 rounded-md px-2 py-1 ${
                                        endpoint.highlight
                                            ? "border border-accent-border bg-accent-soft font-semibold text-accent"
                                            : ""
                                    }`}
                                >
                                    <span className="truncate">
                                        <span className={endpoint.method === "GET" ? "font-bold text-sky-600" : "font-bold text-accent"}>
                                            {endpoint.method}
                                        </span>{" "}
                                        {endpoint.path}
                                    </span>
                                    <span className={endpoint.highlight ? "text-accent" : "text-muted"}>{endpoint.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex h-full min-w-0 flex-col">
                        <div className="flex items-start gap-3">
                            <Image
                                src="/ecommerce.jpg"
                                alt="Neuro Ecommerce API logo"
                                width={40}
                                height={40}
                                className="size-10 shrink-0 rounded-xl border border-line bg-surface object-contain p-0.5 shadow-xs"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap gap-1.5">
                                    {ecommerce.badges.map((badge) => (
                                        <span key={badge} className={pillClass}>
                                            {badge}
                                        </span>
                                    ))}
                                </div>
                                <h3 className="mt-1.5 text-[17px] font-bold text-fg">{ecommerce.title}</h3>
                            </div>
                        </div>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-fg-2">{ecommerce.description}</p>
                        <a
                            href={ECOMMERCE_REPO_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-auto inline-flex items-center gap-1 pt-2.5 font-mono text-xs font-semibold text-accent hover:text-accent-hover"
                        >
                            {t.work.source}
                            <LuArrowUpRight className="size-3.5" aria-hidden />
                        </a>
                    </div>
                </article>

                <article className="studio-card grid grid-cols-1 items-center gap-5 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong sm:grid-cols-[260px_1fr] sm:p-5.5">
                    <div className="overflow-hidden rounded-xl border border-line bg-bg-soft font-mono" aria-hidden>
                        <div className="flex items-center justify-between border-b border-line bg-surface px-3 py-1.5 text-[10.5px] font-semibold text-muted">
                            <span>{coral.windowTitle}</span>
                            <span className="text-accent">{coral.statusBadge}</span>
                        </div>
                        <div className="bg-[linear-gradient(180deg,#ffffff_0%,#f0fdfa_100%)] px-3 pt-2.5 pb-2">
                            <div className="flex h-16 items-end justify-between gap-1.5 pb-1.5">
                                {EQ_BARS.map((bar, index) => (
                                    <i
                                        key={index}
                                        className={`eq-bar block flex-1 rounded-t-sm ${
                                            bar.isAccent ? "bg-[linear-gradient(to_top,#0f766e,#14b8a6)]" : "bg-slate-300"
                                        }`}
                                        style={
                                            {
                                                height: `${bar.heightPercent}%`,
                                                "--delay": `${bar.delayMs}ms`,
                                            } as React.CSSProperties
                                        }
                                    />
                                ))}
                            </div>
                            <div className="flex justify-between border-t border-line pt-1 text-[9px] text-muted">
                                <span>60Hz</span>
                                <span>250Hz</span>
                                <span>1kHz</span>
                                <span>4kHz</span>
                                <span>16kHz</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex h-full min-w-0 flex-col">
                        <div className="flex items-start gap-3">
                            <Image
                                src="/logos/coral.svg"
                                alt="Coral logo"
                                width={40}
                                height={40}
                                className="size-10 shrink-0 rounded-xl border border-line bg-surface object-contain p-1.5 shadow-xs"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap gap-1.5">
                                    {coral.badges.map((badge) => (
                                        <span key={badge} className={pillClass}>
                                            {badge}
                                        </span>
                                    ))}
                                </div>
                                <h3 className="mt-1.5 text-[17px] font-bold text-fg">{coral.title}</h3>
                            </div>
                        </div>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-fg-2">{coral.description}</p>
                        <a
                            href={CORAL_REPO_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-auto inline-flex items-center gap-1 pt-2.5 font-mono text-xs font-semibold text-accent hover:text-accent-hover"
                        >
                            {t.work.source}
                            <LuArrowUpRight className="size-3.5" aria-hidden />
                        </a>
                    </div>
                </article>
            </div>
        </section>
    );
}
