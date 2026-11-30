"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLanguage } from "../i18n";

export function MorphixSimulator() {
    const { t } = useLanguage();
    const sim = t.work.morphix.simulator;

    const [activeFileIndex, setActiveFileIndex] = useState(0);
    const [activeActionIndex, setActiveActionIndex] = useState(0);

    const activeFile = sim.files[activeFileIndex] ?? sim.files[0];
    const activeAction =
        activeFile.actions[activeActionIndex] ?? activeFile.actions[0];

    const handleSelectFile = (index: number) => {
        setActiveFileIndex(index);
        setActiveActionIndex(0);
    };

    return (
        <div className="studio-win overflow-hidden">
            <div className="flex items-center justify-between border-b border-line bg-bg-soft/80 px-4 py-2.5">
                <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/75" />
                    <span className="h-2.5 w-2.5 rounded-full bg-success/75" />
                    <span className="ml-2 font-mono text-[11px] text-muted">
                        {sim.windowTitle}
                    </span>
                </div>
                <span className="rounded-full border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-medium text-accent">
                    {sim.rightClickBadge}
                </span>
            </div>

            <div className="space-y-3.5 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium text-muted">
                        {sim.selectLabel}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                        {sim.files.map((file, idx) => {
                            const selected = idx === activeFileIndex;
                            return (
                                <button
                                    key={file.key}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => handleSelectFile(idx)}
                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                                        selected
                                            ? "border-accent bg-accent-soft font-semibold text-accent"
                                            : "border-line bg-surface text-fg-2 hover:border-line-strong hover:text-fg"
                                    }`}
                                >
                                    <span
                                        className="h-1.5 w-1.5 rounded-full"
                                        style={{
                                            backgroundColor: file.dotColor,
                                        }}
                                    />
                                    <span>{file.tabLabel}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-bg/70 px-3.5 py-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="inline-flex h-8 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface font-mono text-[11px] font-semibold text-fg">
                            {activeFile.ico}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate font-mono text-xs font-semibold text-fg">
                                {activeFile.name}
                            </p>
                            <p className="truncate font-mono text-[11px] text-muted">
                                {activeFile.meta}
                            </p>
                        </div>
                    </div>
                    <span className="hidden shrink-0 font-mono text-[10px] text-muted sm:inline">
                        {sim.selectHint}
                    </span>
                </div>

                <div className="rounded-xl border border-line bg-surface p-2">
                    <div className="mb-1.5 flex items-center justify-between px-2 pt-0.5">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                            {sim.menuTitle}
                        </span>
                        <span className="font-mono text-[10px] text-muted">
                            {sim.menuHint}
                        </span>
                    </div>
                    <div className="space-y-1">
                        {activeFile.actions.map((action, idx) => {
                            const selected = idx === activeActionIndex;
                            return (
                                <button
                                    key={action.ext}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => setActiveActionIndex(idx)}
                                    className={`relative flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                                        selected
                                            ? "font-semibold text-fg"
                                            : "text-fg-2 hover:text-fg"
                                    }`}
                                >
                                    {selected && (
                                        <motion.span
                                            layoutId="morphix-active-action"
                                            transition={{
                                                type: "spring",
                                                stiffness: 420,
                                                damping: 34,
                                            }}
                                            className="absolute inset-0 rounded-lg border border-accent-border bg-accent-soft"
                                        />
                                    )}
                                    <span className="relative z-10 truncate">
                                        {action.label}
                                    </span>
                                    <span className="relative z-10 shrink-0 rounded-md bg-bg px-1.5 py-0.5 font-mono text-[10px] text-accent">
                                        {action.ms}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${activeFileIndex}-${activeActionIndex}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="rounded-xl border border-accent-border bg-accent-soft/80 px-3.5 py-2.5"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-accent">
                                {sim.doneTitle}
                            </span>
                            <div className="flex items-center gap-1.5 font-mono text-[11px]">
                                <span className="rounded bg-surface px-1.5 py-0.5 font-semibold text-fg">
                                    {activeAction.size}
                                </span>
                                <span className="rounded bg-accent px-1.5 py-0.5 font-semibold text-accent-fg">
                                    {activeAction.saving}
                                </span>
                            </div>
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-fg-2">
                            {sim.savedPrefix}
                            <strong className="text-fg">
                                {activeFile.base}
                                {activeAction.ext}
                            </strong>
                            {sim.savedSuffix}
                        </p>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
