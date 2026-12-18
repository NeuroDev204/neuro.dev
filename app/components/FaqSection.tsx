"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LuPlus } from "react-icons/lu";
import { useLanguage } from "../i18n";
import { BlurReveal, EASE_OUT_EXPO } from "./motion/MotionPrimitives";

export function FaqSection(): React.JSX.Element {
    const { t } = useLanguage();
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section
            id="trao-doi-nhanh"
            className="scroll-mt-16 py-14 sm:py-20 lg:py-24 bg-white dark:bg-[#111114] border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors duration-300"
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <BlurReveal className="mb-8">
                    <span className="font-mono text-xs font-medium text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
                        {t.faq.eyebrow}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                        {t.faq.title}
                    </h2>
                </BlurReveal>

                <div className="max-w-3xl space-y-2.5">
                    {t.faq.items.map((item, idx) => {
                        const isOpen = openIndex === idx;
                        return (
                            <div
                                key={item.q}
                                className={`rounded-xl border transition-colors bg-[#FAFAFA] dark:bg-[#09090B] ${
                                    isOpen
                                        ? "border-[#7C5CBF]/50 dark:border-[#A78BFA]/50"
                                        : "border-zinc-200 dark:border-zinc-800"
                                }`}
                            >
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-display text-[15px] font-semibold text-zinc-950 dark:text-zinc-50 cursor-pointer"
                                >
                                    <span>{item.q}</span>
                                    <LuPlus
                                        className={`w-4 h-4 shrink-0 text-[#7C5CBF] dark:text-[#A78BFA] transition-transform duration-200 ${
                                            isOpen ? "rotate-45" : ""
                                        }`}
                                        aria-hidden
                                    />
                                </button>
                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                                            className="overflow-hidden"
                                        >
                                            <p className="px-5 pb-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                                {item.a}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
