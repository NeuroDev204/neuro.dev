"use client";

import Image from "next/image";
import { LuArrowDownToLine, LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import { useLanguage } from "../i18n";

const CORE_STACK: string[] = [
    "Python",
    "PyTorch",
    "ONNX",
    "FastAPI",
    "Spring Boot",
    "Kafka",
    "Rust",
    "Redis",
    "Docker",
    "Next.js",
    "TypeScript",
];

export default function Hero() {
    const { t } = useLanguage();
    const { profile, architecture } = t.hero;

    return (
        <section className="py-6 lg:py-7">
            <div className="grid items-stretch gap-4.5 lg:grid-cols-[1.2fr_0.8fr] min-[1360px]:grid-cols-[1.35fr_0.85fr_0.8fr]">
                {/* Left Card: Positioning, CTAs, and Verified Benchmarks */}
                <div className="studio-card flex flex-col justify-between gap-6 bg-[linear-gradient(165deg,#ffffff_62%,#f0fdfa_100%)] p-6 sm:p-9 lg:p-10">
                    <div>
                        <p className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent">
                            <span className="size-2 shrink-0 rounded-full bg-accent" aria-hidden />
                            {t.hero.badge}
                        </p>

                        <h1 className="mt-4 max-w-[18ch] text-[34px] font-bold leading-[1.06] tracking-[-0.035em] text-fg sm:text-5xl xl:text-[54px]">
                            {t.hero.title}
                        </h1>

                        <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-fg-2 sm:text-[16.5px]">
                            {t.hero.description}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-2.5">
                            <a
                                href="#contact"
                                className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4.5 text-sm font-semibold text-accent-fg shadow-[0_4px_14px_-4px_rgb(15_118_110/0.45)] transition-all hover:bg-accent-hover active:translate-y-px"
                            >
                                {t.hero.primaryCta}
                                <LuArrowRight className="size-4" aria-hidden />
                            </a>
                            <a
                                href="#work"
                                className="inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface px-4.5 text-sm font-semibold text-fg transition-colors hover:bg-bg-soft"
                            >
                                {t.hero.secondaryCta}
                            </a>
                            <a
                                href="/api/download-cv"
                                className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 font-mono text-[13px] font-medium text-fg-2 transition-colors hover:bg-accent-soft hover:text-accent"
                            >
                                {t.hero.cvCta}
                                <LuArrowDownToLine className="size-3.5" aria-hidden />
                            </a>
                        </div>
                    </div>

                    <dl className="grid grid-cols-1 gap-4 border-t border-line pt-5 sm:grid-cols-3">
                        {t.hero.metrics.map((metric) => (
                            <div key={metric.value} className="flex flex-col-reverse justify-end">
                                <dt className="mt-1 text-[12.5px] leading-snug text-muted">{metric.label}</dt>
                                <dd className="font-mono text-[22px] font-bold tracking-tight text-accent">{metric.value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>

                {/* Center Card (Wide Desktop): Blur Live Pipeline + Core Stack */}
                <div className="studio-card hidden flex-col justify-between gap-4 p-6 min-[1360px]:flex">
                    <div>
                        <p className="font-mono text-[11.5px] font-semibold tracking-[0.08em] text-accent uppercase">
                            {architecture.eyebrow}
                        </p>
                        <ol className="mt-3 grid gap-2">
                            {architecture.steps.map((step) => (
                                <li
                                    key={step.detail}
                                    className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 ${
                                        step.highlight
                                            ? "border-accent-border bg-accent-soft"
                                            : "border-line bg-bg-soft"
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <p className="text-[13px] font-semibold text-fg">{step.title}</p>
                                        <p className="truncate font-mono text-[11px] text-muted">{step.detail}</p>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                                            step.highlight
                                                ? "border-accent-border bg-surface text-accent"
                                                : "border-line bg-surface text-fg-2"
                                        }`}
                                    >
                                        {step.tag}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <div className="border-t border-line pt-3.5">
                        <p className="font-mono text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">
                            {t.hero.stackLabel}
                        </p>
                        <ul className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px] font-semibold text-fg-2">
                            {CORE_STACK.map((item) => (
                                <li key={item} className="rounded-md border border-line bg-bg-soft px-2 py-1">
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right Card: Cropped HUTECH Portrait + Updated AIDT Credentials */}
                <aside className="group studio-card flex flex-col overflow-hidden">
                    <div className="relative aspect-[500/390] w-full overflow-hidden border-b border-line bg-surface-2">
                        <Image
                            src="/profile.webp"
                            alt={profile.photoAlt}
                            width={500}
                            height={462}
                            priority
                            sizes="(min-width: 1360px) 26vw, (min-width: 1024px) 38vw, 94vw"
                            className="h-full w-full object-cover object-[center_20%] transition-transform duration-300 group-hover:scale-[1.025]"
                        />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-3.5 p-5">
                        <div className="flex items-baseline justify-between gap-2">
                            <h2 className="text-[17px] font-bold tracking-tight text-fg">{profile.name}</h2>
                            <span className="font-mono text-xs font-semibold text-accent">{profile.role}</span>
                        </div>

                        <dl className="grid grid-cols-1 gap-x-3 gap-y-2.5 border-t border-line pt-3 text-xs text-fg-2 sm:grid-cols-2">
                            {profile.credentials.map((cred) => (
                                <div key={cred.label}>
                                    <dt className="text-[11.5px] font-semibold text-fg">{cred.label}</dt>
                                    <dd className="mt-0.5 leading-snug">{cred.value}</dd>
                                </div>
                            ))}
                        </dl>

                        <div className="flex flex-wrap gap-1.5 border-t border-line pt-3 font-mono text-[11px] font-semibold">
                            <a
                                href="https://github.com/NeuroDev204"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-line bg-bg-soft px-2.5 py-1 text-fg-2 transition-colors hover:border-line-strong hover:text-fg"
                            >
                                {profile.github}
                                <LuArrowUpRight className="size-3" aria-hidden />
                            </a>
                            <a
                                href="https://www.linkedin.com/in/syvan2004/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-line bg-bg-soft px-2.5 py-1 text-fg-2 transition-colors hover:border-line-strong hover:text-fg"
                            >
                                {profile.linkedin}
                                <LuArrowUpRight className="size-3" aria-hidden />
                            </a>
                            <a
                                href="https://morphix.neuro.io.vn"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-accent-border bg-accent-soft px-2.5 py-1 text-accent transition-colors hover:bg-accent-mid/60"
                            >
                                {profile.morphix}
                                <LuArrowUpRight className="size-3" aria-hidden />
                            </a>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
}
