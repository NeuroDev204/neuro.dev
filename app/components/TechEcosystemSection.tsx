"use client";

import { useState } from "react";
import { LuArrowRight } from "react-icons/lu";
import { useLanguage } from "../i18n";
import type { ProjectId, SkillPillarId } from "../i18n/translations";
import { resolvePillarProjects } from "./journeyHelpers";
import { BlurReveal } from "./motion/MotionPrimitives";

interface TechEcosystemSectionProps {
    onSelectProject: (id: ProjectId) => void;
}

export function TechEcosystemSection({ onSelectProject }: TechEcosystemSectionProps): React.JSX.Element {
    const { t } = useLanguage();
    const [activePillarId, setActivePillarId] = useState<SkillPillarId>("web");

    const activePillar = t.tech.pillars.find((p) => p.id === activePillarId) ?? t.tech.pillars[0];
    const linkedProjects = resolvePillarProjects(t.projects.items, activePillar.projectIds);

    return (
        <section
            id="cong-nghe"
            className="scroll-mt-16 py-14 sm:py-20 lg:py-24 bg-white dark:bg-[#111114] border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors duration-300"
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <BlurReveal className="mb-8">
                    <span className="font-mono text-xs font-medium text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
                        {t.tech.eyebrow}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 max-w-2xl">
                        {t.tech.title}
                    </h2>
                </BlurReveal>

                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden divide-y divide-zinc-200 dark:divide-zinc-800">
                    {t.tech.tiers.map((tier) => (
                        <div
                            key={tier.num}
                            className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-3 md:gap-4 items-center px-5 py-3.5"
                        >
                            <div className="text-[13px] font-semibold text-zinc-950 dark:text-zinc-50">
                                <span className="font-mono text-[11px] text-[#7C5CBF] dark:text-[#A78BFA] mr-2">
                                    {tier.num}
                                </span>
                                {tier.name}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {tier.items.map((item) => (
                                    <span
                                        key={item}
                                        className={`font-mono text-[11px] px-2.5 py-1 rounded-md border ${
                                            item === "AWS Cloud"
                                                ? "border-[#7C5CBF]/30 bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15 text-[#7C5CBF] dark:text-[#A78BFA] font-medium"
                                                : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-700 dark:text-zinc-300"
                                        }`}
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-7">
                    <div className="lg:col-span-5 flex flex-col gap-2">
                        {t.tech.pillars.map((pillar) => {
                            const selected = pillar.id === activePillar.id;
                            return (
                                <button
                                    key={pillar.id}
                                    type="button"
                                    onClick={() => setActivePillarId(pillar.id)}
                                    className={`text-left rounded-xl border px-4 py-3 transition-colors cursor-pointer ${
                                        selected
                                            ? "border-[#7C5CBF] dark:border-[#A78BFA] bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15"
                                            : "border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] hover:border-zinc-300 dark:hover:border-zinc-700"
                                    }`}
                                >
                                    <div
                                        className={`font-display text-sm font-bold ${
                                            selected
                                                ? "text-[#7C5CBF] dark:text-[#A78BFA]"
                                                : "text-zinc-950 dark:text-zinc-50"
                                        }`}
                                    >
                                        {pillar.title}
                                    </div>
                                    <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                                        {pillar.projectIds.length} {t.tech.matrixCountSuffix}
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    <div className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] p-5 flex flex-col justify-between gap-4">
                        <div>
                            <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50">
                                {activePillar.title}
                            </h3>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                                {activePillar.description}
                            </p>
                            <div className="flex flex-wrap gap-1.5 mt-3">
                                {activePillar.skills.map((skill) => (
                                    <span
                                        key={skill}
                                        className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15 border border-[#7C5CBF]/25 text-[#7C5CBF] dark:text-[#A78BFA] font-medium"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div>
                            <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 mb-2">
                                {t.tech.matrixHeading}
                            </div>
                            <div className="space-y-1.5">
                                {linkedProjects.map((proj) => (
                                    <button
                                        key={proj.id}
                                        type="button"
                                        onClick={() => onSelectProject(proj.id)}
                                        data-cursor-label={t.common.viewProject}
                                        className="w-full flex items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] px-3.5 py-2.5 text-left hover:border-[#7C5CBF] dark:hover:border-[#A78BFA] transition-colors cursor-pointer"
                                    >
                                        <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                                            {proj.title}
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono text-xs text-[#7C5CBF] dark:text-[#A78BFA] shrink-0">
                                            <span>{t.tech.viewProject}</span>
                                            <LuArrowRight className="w-3.5 h-3.5" aria-hidden />
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
