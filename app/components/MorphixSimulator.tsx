"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLanguage } from "../i18n";
import { EASE_OUT_EXPO } from "./motion/MotionPrimitives";

export function MorphixSimulator(): React.JSX.Element {
    const { t } = useLanguage();
    const sim = t.projects.morphixSimulator;

    const [activeFileIndex, setActiveFileIndex] = useState(0);
    const [activeActionIndex, setActiveActionIndex] = useState(0);

    const activeFile = sim.files[activeFileIndex] ?? sim.files[0];
    const activeAction = activeFile.actions[activeActionIndex] ?? activeFile.actions[0];

    const handleSelectFile = (index: number): void => {
        setActiveFileIndex(index);
        setActiveActionIndex(0);
    };

    return (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80 px-3.5 py-2">
                <div className="flex min-w-0 items-center gap-1.5">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500/80" />
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500/80" />
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                        {sim.windowTitle}
                    </span>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-semibold text-[#7C5CBF] dark:text-[#A78BFA]">
                    {sim.rightClickBadge}
                </span>
            </div>

            <div className="p-3.5 space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                    {sim.files.map((file, idx) => {
                        const selected = idx === activeFileIndex;
                        return (
                            <button
                                key={file.key}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => handleSelectFile(idx)}
                                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                                    selected
                                        ? "border-[#7C5CBF] dark:border-[#A78BFA] bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15 font-semibold text-[#7C5CBF] dark:text-[#A78BFA]"
                                        : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                                }`}
                            >
                                {file.tabLabel}
                            </button>
                        );
                    })}
                </div>

                <div className="space-y-1.5">
                    {activeFile.actions.map((action, idx) => {
                        const selected = idx === activeActionIndex;
                        return (
                            <button
                                key={action.label}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setActiveActionIndex(idx)}
                                className={`w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                                    selected
                                        ? "border-[#7C5CBF] dark:border-[#A78BFA] bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15 font-semibold text-[#7C5CBF] dark:text-[#A78BFA]"
                                        : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-700 dark:text-zinc-300 hover:border-[#7C5CBF]/40"
                                }`}
                            >
                                <span>{action.label}</span>
                                <span className="font-mono text-[11px] shrink-0">{action.ms}</span>
                            </button>
                        );
                    })}
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${activeFile.key}-${activeActionIndex}`}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                        className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-[11.5px] text-zinc-900 dark:text-zinc-100"
                    >
                        ✓ {sim.doneTitle} <strong>{activeAction.ms}</strong> →{" "}
                        <code className="font-mono">
                            {activeFile.base}
                            {activeAction.ext}
                        </code>{" "}
                        ({activeAction.size})
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
