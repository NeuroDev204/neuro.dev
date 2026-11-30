"use client";

import { motion } from "motion/react";
import { useLanguage } from "../../i18n";

export function CapabilitiesBeat() {
    const { t } = useLanguage();
    const { services, process } = t;

    return (
        <section id="capabilities" className="scroll-mt-24 py-20 sm:py-28">
            <div className="wrap space-y-16">
                <div className="space-y-8">
                    <div className="mx-auto max-w-3xl text-center">
                        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                            {services.eyebrow}
                        </span>
                        <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-fg sm:text-4xl lg:text-[2.6rem]">
                            {services.title}
                        </h2>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        {services.items.map((item, idx) => (
                            <motion.article
                                key={item.title}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{
                                    duration: 0.45,
                                    delay: idx * 0.06,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="float-surface flex flex-col justify-between p-6 sm:p-7"
                            >
                                <div>
                                    <h3 className="text-xl font-semibold text-fg">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2.5 text-sm leading-relaxed text-fg-2 sm:text-base">
                                        {item.description}
                                    </p>
                                </div>
                                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4">
                                    {item.stack.map((tech) => (
                                        <span
                                            key={tech}
                                            className="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </motion.article>
                        ))}
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="mx-auto max-w-3xl text-center">
                        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                            {process.eyebrow}
                        </span>
                        <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
                            {process.title}
                        </h2>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {process.steps.map((step, idx) => (
                            <motion.article
                                key={step.tag}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{
                                    duration: 0.45,
                                    delay: idx * 0.06,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="float-surface p-6"
                            >
                                <span className="inline-flex rounded-full border border-line bg-bg px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                                    {step.tag}
                                </span>
                                <h3 className="mt-3.5 text-lg font-semibold text-fg">
                                    {step.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-fg-2">
                                    {step.description}
                                </p>
                            </motion.article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
