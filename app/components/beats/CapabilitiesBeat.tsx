"use client";

import { motion } from "motion/react";
import { useLanguage } from "../../i18n";

export function CapabilitiesBeat() {
    const { t } = useLanguage();
    const { services, process } = t;

    return (
        <section id="capabilities" className="scroll-mt-24 border-t border-line py-20 sm:py-24 mt-16 sm:mt-24">
            <div className="wrap space-y-16">
                <div className="space-y-10">
                    <div className="mx-auto max-w-3xl text-center">
                        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                            {services.eyebrow}
                        </span>
                        <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-fg sm:text-4xl lg:text-[2.6rem]">
                            {services.title}
                        </h2>
                    </div>

                    <div className="grid gap-8 md:grid-cols-3">
                        {services.items.map((item, idx) => (
                            <motion.article
                                key={item.title}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{
                                    duration: 0.4,
                                    delay: idx * 0.06,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="flex flex-col justify-between border-t-2 border-accent/60 pt-5"
                            >
                                <div>
                                    <h3 className="text-xl font-semibold text-fg">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-fg-2 sm:text-base">
                                        {item.description}
                                    </p>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-3 font-mono text-xs text-accent">
                                    {item.stack.map((tech) => (
                                        <span key={tech}>{tech}</span>
                                    ))}
                                </div>
                            </motion.article>
                        ))}
                    </div>
                </div>

                <div className="space-y-10">
                    <div className="mx-auto max-w-3xl text-center">
                        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                            {process.eyebrow}
                        </span>
                        <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
                            {process.title}
                        </h2>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {process.steps.map((step, idx) => (
                            <motion.article
                                key={step.tag}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{
                                    duration: 0.4,
                                    delay: idx * 0.06,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="border-t border-line pt-4"
                            >
                                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                                    {step.tag}
                                </span>
                                <h3 className="mt-2 text-lg font-semibold text-fg">
                                    {step.title}
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-fg-2">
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
