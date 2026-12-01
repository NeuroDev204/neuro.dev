"use client";

import { motion } from "motion/react";
import { useLanguage } from "../../i18n";

export function CapabilitiesBeat() {
    const { t } = useLanguage();
    const { services, process } = t;

    return (
        <section
            id="capabilities"
            className="scroll-mt-24 border-t border-line py-16 sm:py-24"
        >
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="wrap space-y-16"
            >
                <div className="space-y-8">
                    <div className="space-y-1">
                        <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
                            {services.eyebrow}
                        </span>
                        <h2 className="text-2xl font-medium tracking-tight text-fg sm:text-3xl xl:text-4xl">
                            {services.title}
                        </h2>
                    </div>

                    <div className="grid gap-8 md:grid-cols-3">
                        {services.items.map((item) => (
                            <article
                                key={item.title}
                                className="flex flex-col justify-between border-t-2 border-accent/60 pt-5"
                            >
                                <div>
                                    <h3 className="text-xl font-medium text-fg">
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
                            </article>
                        ))}
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="space-y-1">
                        <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
                            {process.eyebrow}
                        </span>
                        <h2 className="text-2xl font-medium tracking-tight text-fg sm:text-3xl">
                            {process.title}
                        </h2>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {process.steps.map((step) => (
                            <article
                                key={step.tag}
                                className="border-t border-line pt-4"
                            >
                                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
                                    {step.tag}
                                </span>
                                <h3 className="mt-2 text-lg font-medium text-fg">
                                    {step.title}
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-fg-2">
                                    {step.description}
                                </p>
                            </article>
                        ))}
                    </div>
                </div>
            </motion.div>
        </section>
    );
}
