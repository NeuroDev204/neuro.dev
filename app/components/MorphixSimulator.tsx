"use client";

import { useState } from "react";
import { LuArrowRight, LuCheck, LuChevronRight, LuFileText, LuImage, LuVideo, LuZap } from "react-icons/lu";
import { useLanguage } from "../i18n";

const FILE_ICONS = [LuImage, LuVideo, LuFileText] as const;

export default function MorphixSimulator() {
    const { t } = useLanguage();
    const sim = t.work.morphix.simulator;

    // Store selections by index so switching EN <-> VI keeps the exact file and task active.
    const [activeFileIndex, setActiveFileIndex] = useState<number>(0);
    const [activeActionIndex, setActiveActionIndex] = useState<number>(0);

    const activeFile = sim.files[activeFileIndex] ?? sim.files[0];
    const activeAction = activeFile.actions[activeActionIndex] ?? activeFile.actions[0];
    const FileIcon = FILE_ICONS[activeFileIndex] ?? LuImage;

    const handleSelectFile = (index: number): void => {
        setActiveFileIndex(index);
        setActiveActionIndex(0);
    };

    return (
        <div className="studio-win flex flex-1 flex-col overflow-hidden">
            {/* Light macOS-style Window Bar */}
            <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-line bg-bg-soft px-3.5 text-[11.5px] text-muted">
                <span className="flex items-center gap-1.5" aria-hidden>
                    <i className="block size-2.5 rounded-full bg-rose-500" />
                    <i className="block size-2.5 rounded-full bg-amber-500" />
                    <i className="block size-2.5 rounded-full bg-emerald-500" />
                </span>
                <span className="truncate font-mono font-medium text-fg-2">{sim.windowTitle}</span>
                <span className="shrink-0 rounded-md border border-accent-border bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent">
                    v0.1.7
                </span>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5 sm:p-4">
                {/* File Selector Tabs */}
                <div>
                    <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-bold tracking-[0.06em] text-muted uppercase">
                        <span>{sim.selectLabel}</span>
                        <span className="font-semibold tracking-normal text-accent normal-case">{sim.selectHint}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {sim.files.map((file, index) => {
                            const isSelected = index === activeFileIndex;
                            return (
                                <button
                                    key={file.key}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() => handleSelectFile(index)}
                                    className={`flex min-w-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-all ${
                                        isSelected
                                            ? "border-accent bg-accent-soft text-accent shadow-xs"
                                            : "border-line bg-bg-soft text-fg-2 hover:border-line-strong hover:bg-surface hover:text-fg"
                                    }`}
                                >
                                    <span
                                        className="size-2 shrink-0 rounded-[3px]"
                                        style={{ backgroundColor: file.dotColor }}
                                        aria-hidden
                                    />
                                    <span className="truncate">{file.tabLabel}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Selected File Info Row */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-bg-soft px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <span className="grid size-8.5 shrink-0 place-items-center rounded-lg bg-accent-mid text-accent">
                            <FileIcon className="size-4" aria-hidden />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-fg">{activeFile.name}</p>
                            <p className="truncate font-mono text-[11px] text-muted">{activeFile.meta}</p>
                        </div>
                    </div>
                    <span className="shrink-0 rounded-md border border-accent-border bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent uppercase">
                        {sim.rightClickBadge}
                    </span>
                </div>

                {/* Elevated Context Menu */}
                <div className="rounded-xl border border-line-strong bg-surface p-2 shadow-[0_8px_24px_-10px_rgb(15_23_42/0.14)]">
                    <div className="mb-1.5 flex items-center justify-between border-b border-line px-1.5 pb-1.5 text-[10.5px] font-bold tracking-[0.05em] text-muted uppercase">
                        <span className="flex items-center gap-1.5">
                            <span className="grid size-4 place-items-center rounded bg-accent font-mono text-[9.5px] font-bold text-accent-fg">
                                M
                            </span>
                            {sim.menuTitle}
                        </span>
                        <span className="font-semibold tracking-normal text-accent normal-case">{sim.menuHint}</span>
                    </div>
                    <div className="grid gap-1">
                        {activeFile.actions.map((action, index) => {
                            const isActive = index === activeActionIndex;
                            return (
                                <button
                                    key={action.ext}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => setActiveActionIndex(index)}
                                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-all ${
                                        isActive
                                            ? "border-accent-border bg-accent-soft font-semibold text-accent"
                                            : "border-transparent font-medium text-fg-2 hover:bg-bg-soft hover:text-fg"
                                    }`}
                                >
                                    <span className="flex min-w-0 items-center gap-1.5">
                                        {isActive ? (
                                            <LuZap className="size-3.5 shrink-0 text-accent" aria-hidden />
                                        ) : (
                                            <LuChevronRight className="size-3.5 shrink-0 text-muted" aria-hidden />
                                        )}
                                        <span className="truncate">{action.label}</span>
                                    </span>
                                    <LuArrowRight className="size-3.5 shrink-0 opacity-70" aria-hidden />
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Instant Completion Notification */}
                <div className="flex items-center gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5">
                    <span className="grid size-6.5 shrink-0 place-items-center rounded-lg bg-emerald-600 text-white">
                        <LuCheck className="size-3.5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-emerald-950">
                            <span>{sim.doneTitle}</span>
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-800">
                                {activeAction.ms}
                            </span>
                        </div>
                        <p className="mt-0.5 text-[11.5px] leading-snug text-emerald-800">
                            {sim.savedPrefix}
                            <strong className="font-semibold text-emerald-950">
                                {activeFile.base}
                                {activeAction.ext}
                            </strong>{" "}
                            ({activeAction.size}) {activeAction.saving}
                            {sim.savedSuffix}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
