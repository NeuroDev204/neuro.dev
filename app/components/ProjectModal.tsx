"use client";

import Image from "next/image";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LuArrowLeft, LuArrowRight, LuArrowUpRight, LuX } from "react-icons/lu";
import { useLanguage } from "../i18n";
import type { ProjectId } from "../i18n/translations";
import { EASE_OUT_EXPO } from "./motion/MotionPrimitives";

interface ProjectModalProps {
    projectId: ProjectId | null;
    onClose: () => void;
    onSelectProject: (id: ProjectId) => void;
}

export function ProjectModal({
    projectId,
    onClose,
    onSelectProject,
}: ProjectModalProps): React.JSX.Element {
    const { t } = useLanguage();
    const items = t.projects.items;
    const currentIndex = projectId ? items.findIndex((p) => p.id === projectId) : -1;
    const project = currentIndex >= 0 ? items[currentIndex] : null;
    const prevProject = currentIndex >= 0 ? items[(currentIndex - 1 + items.length) % items.length] : null;
    const nextProject = currentIndex >= 0 ? items[(currentIndex + 1) % items.length] : null;

    useEffect(() => {
        if (!project) return;
        const onKeyDown = (e: KeyboardEvent): void => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft" && prevProject) onSelectProject(prevProject.id);
            if (e.key === "ArrowRight" && nextProject) onSelectProject(nextProject.id);
        };
        document.addEventListener("keydown", onKeyDown);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [project, onClose, onSelectProject, prevProject, nextProject]);

    return (
        <AnimatePresence>
            {project && (
                <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="project-modal-title"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) onClose();
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/65 dark:bg-black/75 backdrop-blur-xs no-print"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 14 }}
                        transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 sm:p-7 shadow-2xl"
                    >
                        <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800 mb-5">
                            <div>
                                <div className="font-mono text-xs text-[#7C5CBF] dark:text-[#A78BFA] mb-1">
                                    {project.meta}
                                </div>
                                <h3
                                    id="project-modal-title"
                                    className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-zinc-50"
                                >
                                    {project.title}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label={t.common.close}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50 cursor-pointer shrink-0"
                            >
                                <LuX className="w-4 h-4" aria-hidden />
                            </button>
                        </div>

                        <div className="space-y-4 text-sm text-zinc-600 dark:text-zinc-300">
                            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden">
                                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80 px-3.5 py-2 font-mono text-[11px] text-zinc-500">
                                    <span>{project.title}</span>
                                    <span className="text-[#7C5CBF] dark:text-[#A78BFA] font-semibold">{project.category}</span>
                                </div>
                                {project.id === "greentech" || project.id === "morphix" || project.id === "blur" || project.id === "ecommerce" ? (
                                    <div className="relative aspect-[16/8.5] w-full bg-zinc-100 dark:bg-zinc-900">
                                        <Image
                                            src={
                                                project.id === "greentech"
                                                    ? "/greentech-preview.png"
                                                    : project.id === "morphix"
                                                      ? "/morphix-preview.png"
                                                      : project.id === "blur"
                                                        ? "/blur-demo-poster.webp"
                                                        : "/ecommerce.jpg"
                                            }
                                            alt={project.title}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 720px"
                                            className="object-cover object-top"
                                        />
                                    </div>
                                ) : project.id === "coral" ? (
                                    <div className="p-6 flex flex-col items-center justify-center text-center gap-2.5">
                                        <Image src="/logos/coral.svg" alt="Coral DSP" width={48} height={48} className="w-12 h-12" />
                                        <strong className="text-sm text-zinc-950 dark:text-zinc-50">
                                            PipeWire / PulseAudio Virtual Sink · C++ &amp; JUCE
                                        </strong>
                                    </div>
                                ) : (
                                    <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11.5px]">
                                        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] px-3 py-2">
                                            <div className="text-[#7C5CBF] dark:text-[#A78BFA]">profiles/&lt;org&gt;/</div>
                                            <div className="text-zinc-500 mt-0.5">Ingestion</div>
                                        </div>
                                        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] px-3 py-2">
                                            <div className="text-[#7C5CBF] dark:text-[#A78BFA]">RabbitMQ</div>
                                            <div className="text-zinc-500 mt-0.5">Event Bus</div>
                                        </div>
                                        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] px-3 py-2">
                                            <div className="text-zinc-900 dark:text-zinc-100">ClickHouse · PG</div>
                                            <div className="text-zinc-500 mt-0.5">Analytics DB</div>
                                        </div>
                                        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] px-3 py-2">
                                            <div className="text-emerald-600 dark:text-emerald-400">Grafana</div>
                                            <div className="text-zinc-500 mt-0.5">Prometheus · Loki</div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {project.layers.map((layer) => (
                                    <div
                                        key={layer.label}
                                        className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] p-3"
                                    >
                                        <div className="font-mono text-[10.5px] uppercase tracking-wider font-semibold text-[#7C5CBF] dark:text-[#A78BFA]">
                                            {layer.label}
                                        </div>
                                        <div className="text-[13px] text-zinc-900 dark:text-zinc-100 mt-0.5">
                                            {layer.value}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <strong className="text-zinc-950 dark:text-zinc-50">{t.common.challengeLabel} </strong>
                                <span>{project.challenge}</span>
                            </div>
                            <div>
                                <strong className="text-zinc-950 dark:text-zinc-50">{t.common.architectureLabel} </strong>
                                <span>{project.architecture}</span>
                            </div>
                            <div>
                                <strong className="text-zinc-950 dark:text-zinc-50">{t.common.qualityLabel} </strong>
                                <span>{project.qualityNote}</span>
                            </div>
                            <div>
                                <strong className="text-zinc-950 dark:text-zinc-50 block mb-1">{t.common.outcomesLabel}</strong>
                                <ul className="list-disc pl-5 space-y-1">
                                    {project.outcomes.map((o) => (
                                        <li key={o}>{o}</li>
                                    ))}
                                </ul>
                            </div>

                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {project.stack.map((s) => (
                                    <span
                                        key={s}
                                        className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15 border border-[#7C5CBF]/25 text-[#7C5CBF] dark:text-[#A78BFA]"
                                    >
                                        {s}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 mt-6 border-t border-zinc-200 dark:border-zinc-800">
                            <div className="flex items-center gap-2">
                                {prevProject && (
                                    <button
                                        type="button"
                                        onClick={() => onSelectProject(prevProject.id)}
                                        aria-label={t.common.prevProject}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#7C5CBF] cursor-pointer"
                                    >
                                        <LuArrowLeft className="w-3.5 h-3.5" aria-hidden />
                                        <span>{t.common.prevProject}</span>
                                    </button>
                                )}
                                {nextProject && (
                                    <button
                                        type="button"
                                        onClick={() => onSelectProject(nextProject.id)}
                                        aria-label={t.common.nextProject}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#7C5CBF] cursor-pointer"
                                    >
                                        <span>{t.common.nextProject}</span>
                                        <LuArrowRight className="w-3.5 h-3.5" aria-hidden />
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                {project.liveUrl && (
                                    <a
                                        href={project.liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#7C5CBF] hover:bg-[#6B4BA8] text-white text-xs font-semibold"
                                    >
                                        <span>{project.id === "morphix" ? t.projects.download : t.projects.visitSite}</span>
                                        <LuArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                                    </a>
                                )}
                                {project.repoUrl && (
                                    <a
                                        href={project.repoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#7C5CBF]"
                                    >
                                        <span>{t.projects.source}</span>
                                        <LuArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                                    </a>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
