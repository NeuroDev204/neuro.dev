"use client";

import { motion } from "motion/react";
import { useLanguage } from "../../i18n";

interface CapabilitiesBeatProps {
    isActive: boolean;
}

export function CapabilitiesBeat({ isActive }: CapabilitiesBeatProps) {
    const { t } = useLanguage();
    const { services, process } = t;

    return (
        <div className="grid items-start gap-7 lg:grid-cols-12 lg:gap-8 xl:gap-10">
            <div className="space-y-4 lg:col-span-6">
                <div className="space-y-1.5">
                    <span className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                        {services.eyebrow}
                    </span>
                    <h2 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
                        {services.title}
                    </h2>
                </div>

                <div className="space-y-3">
                    {services.items.map((item, idx) => (
                        <motion.article
                            key={item.title}
                            initial={{ opacity: 0, x: -16 }}
                            animate={
                                isActive
                                    ? { opacity: 1, x: 0 }
                                    : { opacity: 0.8, x: 0 }
                            }
                            transition={{
                                duration: 0.4,
                                delay: idx * 0.06,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="float-surface rounded-2xl p-4 sm:p-5"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-base font-semibold text-fg sm:text-lg">
                                    {item.title}
                                </h3>
                                <div className="flex flex-wrap gap-1.5">
                                    {item.stack.map((tech) => (
                                        <span
                                            key={tech}
                                            className="rounded-full border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-medium text-accent"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-fg-2 sm:text-sm">
                                {item.description}
                            </p>
                        </motion.article>
                    ))}
                </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
                <div className="space-y-1.5">
                    <span className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                        {process.eyebrow}
                    </span>
                    <h2 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
                        {process.title}
                    </h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    {process.steps.map((step, idx) => (
                        <motion.article
                            key={step.tag}
                            initial={{ opacity: 0, y: 16 }}
                            animate={
                                isActive
                                    ? { opacity: 1, y: 0 }
                                    : { opacity: 0.8, y: 0 }
                            }
                            transition={{
                                duration: 0.4,
                                delay: 0.06 + idx * 0.06,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="studio-win flex flex-col justify-between p-4 sm:p-5"
                        >
                            <div>
                                <span className="inline-flex rounded-full border border-line bg-bg px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                                    {step.tag}
                                </span>
                                <h3 className="mt-3 text-base font-semibold text-fg">
                                    {step.title}
                                </h3>
                                <p className="mt-1.5 text-xs leading-relaxed text-fg-2 sm:text-sm">
                                    {step.description}
                                </p>
                            </div>
                        </motion.article>
                    ))}
                </div>
            </div>
        </div>
    );
}
