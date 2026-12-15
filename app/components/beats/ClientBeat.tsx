"use client";

import Image from "next/image";
import { useLanguage } from "../../i18n";

export function ClientBeat() {
    const { t } = useLanguage();
    const { client, visitSite } = t.work;
    const { greentech } = client;

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                <div className="space-y-1">
                    <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
                        {client.eyebrow}
                    </span>
                    <h2 className="text-2xl font-medium tracking-tight text-fg sm:text-3xl xl:text-4xl">
                        {client.title}
                    </h2>
                </div>
                <p className="max-w-xl text-sm leading-relaxed text-fg-2 sm:text-base">
                    {client.description}
                </p>
            </div>

            <article className="grid items-stretch gap-8 lg:grid-cols-2 lg:divide-x lg:divide-line lg:gap-0">
                <div className="flex flex-col justify-between space-y-5 lg:pr-10">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-line pb-3">
                            <span className="font-mono text-xs text-muted">{greentech.windowTitle}</span>
                            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-accent">
                                <span className="relative h-1.5 w-1.5 rounded-full bg-accent ping-dot" />
                                <span>{greentech.statusBadge}</span>
                            </span>
                        </div>
                        <div className="flex items-start gap-3.5">
                            <Image
                                src="/logos/greentech.png"
                                alt="GreenTech logo"
                                width={44}
                                height={44}
                                loading="lazy"
                                decoding="async"
                                className="h-11 w-11 shrink-0 rounded-md bg-white object-contain p-0.5"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap gap-2 font-mono text-[11px] text-muted">
                                    {greentech.badges.map((b) => (
                                        <span key={b}>{b}</span>
                                    ))}
                                </div>
                                <h3 className="text-xl font-medium text-fg">{greentech.title}</h3>
                            </div>
                        </div>
                        <p className="text-sm leading-relaxed text-fg-2">{greentech.description}</p>
                        <p className="font-mono text-[11px] text-accent">{greentech.role}</p>
                    </div>
                    <div className="pt-1">
                        <a
                            href="https://gtsol.vn"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-md border border-line px-4 py-2 text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg sm:text-sm"
                        >
                            <span>{visitSite}</span>
                            <span aria-hidden="true">↗</span>
                        </a>
                    </div>
                </div>

                <div className="flex items-center lg:pl-10">
                    <div className="studio-win w-full divide-y divide-line overflow-hidden font-mono text-xs">
                        {greentech.routes.map((route) => (
                            <div key={route.label} className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                                <span className="flex min-w-0 items-center gap-2.5">
                                    <span className="shrink-0 rounded-xs bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-fg-2">
                                        GET
                                    </span>
                                    <span className="truncate text-fg">{route.label}</span>
                                </span>
                                <span className="shrink-0 text-[11px] font-medium text-muted">{route.badge}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </article>
        </div>
    );
}
