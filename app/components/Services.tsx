"use client";

import { useLanguage } from "../i18n";

export default function Services() {
    const { t } = useLanguage();

    return (
        <div id="capabilities" className="studio-card flex flex-col gap-5 p-6 sm:p-7">
            <div>
                <p className="font-mono text-[11.5px] font-semibold tracking-[0.08em] text-accent uppercase">
                    {t.services.eyebrow}
                </p>
                <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-fg sm:text-[28px]">{t.services.title}</h2>
            </div>

            <div className="grid gap-3">
                {t.services.items.map((service) => (
                    <article
                        key={service.title}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-bg-soft p-4 sm:flex-row sm:items-start sm:gap-4"
                    >
                        <div className="min-w-0">
                            <h3 className="text-[15.5px] font-bold text-fg">{service.title}</h3>
                            <p className="mt-1 text-[13.5px] leading-relaxed text-fg-2">{service.description}</p>
                        </div>
                        <ul className="flex shrink-0 flex-wrap gap-1.5 font-mono text-[11px] font-semibold text-fg-2 sm:max-w-[180px] sm:justify-end">
                            {service.stack.map((tech) => (
                                <li key={tech} className="rounded-md border border-line bg-surface px-2 py-1">
                                    {tech}
                                </li>
                            ))}
                        </ul>
                    </article>
                ))}
            </div>
        </div>
    );
}
