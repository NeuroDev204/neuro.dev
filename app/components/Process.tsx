"use client";

import { useLanguage } from "../i18n";

export default function Process() {
    const { t } = useLanguage();

    return (
        <div id="process" className="studio-card flex flex-col gap-5 p-6 sm:p-7">
            <div>
                <p className="font-mono text-[11.5px] font-semibold tracking-[0.08em] text-accent uppercase">
                    {t.process.eyebrow}
                </p>
                <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-fg sm:text-[28px]">{t.process.title}</h2>
            </div>

            <ol className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                {t.process.steps.map((step) => (
                    <li key={step.title} className="flex flex-col gap-1.5 rounded-xl border border-line bg-bg-soft p-4.5">
                        <span className="font-mono text-[11px] font-bold tracking-[0.06em] text-accent uppercase">
                            {step.tag}
                        </span>
                        <h3 className="text-[15.5px] font-bold text-fg">{step.title}</h3>
                        <p className="text-[13.5px] leading-relaxed text-fg-2">{step.description}</p>
                    </li>
                ))}
            </ol>
        </div>
    );
}
