"use client";

import { useLanguage } from "../i18n";
import { AnimatedDivider, BlurReveal, StaggerGroup, StaggerItem, TiltCard } from "./motion/MotionPrimitives";

export function ExpertiseSection(): React.JSX.Element {
    const { t } = useLanguage();

    return (
        <section
            id="chuyen-mon"
            className="scroll-mt-16 py-14 sm:py-20 lg:py-24 bg-white dark:bg-[#111114] border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors duration-300"
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <BlurReveal className="mb-9">
                    <span className="font-mono text-xs font-medium text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
                        {t.expertise.eyebrow}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 max-w-2xl">
                        {t.expertise.title}
                    </h2>
                    <p className="mt-2 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 max-w-xl">
                        {t.expertise.subtitle}
                    </p>
                </BlurReveal>

                <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {t.expertise.disciplines.map((d) => (
                        <StaggerItem key={d.index} preset="rise">
                            <TiltCard className="h-full rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] p-5 sm:p-6 transition-colors hover:border-[#7C5CBF]/50 dark:hover:border-[#A78BFA]/50">
                                <div className="flex flex-col justify-between h-full gap-3">
                                    <div>
                                        <span className="font-mono text-xs font-semibold text-[#7C5CBF] dark:text-[#A78BFA] block mb-2">
                                            {d.index}
                                        </span>
                                        <h3 className="font-display text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 mb-1.5">
                                            {d.title}
                                        </h3>
                                        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                            {d.description}
                                        </p>
                                    </div>
                                    <div className="font-mono text-[11.5px] text-zinc-500 dark:text-zinc-400 pt-1">
                                        {d.tools}
                                    </div>
                                </div>
                            </TiltCard>
                        </StaggerItem>
                    ))}
                </StaggerGroup>

                <AnimatedDivider className="my-10" />

                <div>
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 block mb-4">
                        {t.expertise.workflowLabel}
                    </span>
                    <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                        {t.expertise.workflow.map((w) => (
                            <StaggerItem key={w.step} preset="scalePop">
                                <div className="h-full rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] p-4 sm:p-5 transition-colors hover:border-[#7C5CBF]/40 dark:hover:border-[#A78BFA]/40">
                                    <span className="font-mono text-xs font-semibold text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
                                        {w.step}
                                    </span>
                                    <h3 className="font-display text-[15px] font-bold text-zinc-950 dark:text-zinc-50 mb-1">
                                        {w.title}
                                    </h3>
                                    <p className="text-[13px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                        {w.description}
                                    </p>
                                </div>
                            </StaggerItem>
                        ))}
                    </StaggerGroup>
                </div>
            </div>
        </section>
    );
}
