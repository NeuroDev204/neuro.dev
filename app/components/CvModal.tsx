"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LuDownload, LuPrinter, LuX } from "react-icons/lu";
import { useLanguage } from "../i18n";
import { translations, type Language } from "../i18n/translations";
import { EASE_OUT_EXPO } from "./motion/MotionPrimitives";

interface CvModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function CvModal({ isOpen, onClose }: CvModalProps): React.JSX.Element {
    const { language } = useLanguage();
    const [previewLang, setPreviewLang] = useState<Language>(language);
    const [zoom, setZoom] = useState<number>(1);

    useEffect(() => {
        setPreviewLang(language);
    }, [language]);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent): void => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKeyDown);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [isOpen, onClose]);

    const cvT = translations[previewLang];

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="cv-modal-title"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) onClose();
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-zinc-950/65 dark:bg-black/80 backdrop-blur-xs print:static print:block print:p-0 print:bg-white"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 14 }}
                        transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-[#111114] p-4 sm:p-6 shadow-2xl print:max-h-none print:overflow-visible print:border-0 print:p-0 print:bg-white print:shadow-none"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800 mb-5 no-print">
                            <div>
                                <div className="font-mono text-[11px] text-[#2563EB] dark:text-[#60A5FA]">
                                    {cvT.cvModal.eyebrow}
                                </div>
                                <h3
                                    id="cv-modal-title"
                                    className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50"
                                >
                                    {cvT.cvModal.title}
                                </h3>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <div className="inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-0.5 text-xs font-mono">
                                    <button
                                        type="button"
                                        onClick={() => setPreviewLang("vi")}
                                        className={`px-2 py-1 rounded-md cursor-pointer ${
                                            previewLang === "vi"
                                                ? "bg-[#2563EB] text-white font-semibold"
                                                : "text-zinc-600 dark:text-zinc-400"
                                        }`}
                                    >
                                        VI
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewLang("en")}
                                        className={`px-2 py-1 rounded-md cursor-pointer ${
                                            previewLang === "en"
                                                ? "bg-[#2563EB] text-white font-semibold"
                                                : "text-zinc-600 dark:text-zinc-400"
                                        }`}
                                    >
                                        EN
                                    </button>
                                </div>

                                <div className="hidden sm:inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-0.5 text-xs font-mono">
                                    {[0.9, 1, 1.1].map((z) => (
                                        <button
                                            key={z}
                                            type="button"
                                            onClick={() => setZoom(z)}
                                            className={`px-2 py-1 rounded-md cursor-pointer ${
                                                zoom === z
                                                    ? "bg-zinc-100 dark:bg-zinc-800 text-[#2563EB] dark:text-[#60A5FA] font-semibold"
                                                    : "text-zinc-500"
                                            }`}
                                        >
                                            {Math.round(z * 100)}%
                                        </button>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                                >
                                    <LuPrinter className="w-3.5 h-3.5" aria-hidden />
                                    <span>{cvT.cvModal.printBtn}</span>
                                </button>

                                <a
                                    href="/api/download-cv"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#2563EB]"
                                >
                                    <LuDownload className="w-3.5 h-3.5" aria-hidden />
                                    <span>{cvT.cvModal.downloadOriginal}</span>
                                </a>

                                <button
                                    type="button"
                                    onClick={onClose}
                                    aria-label={cvT.cvModal.closeBtn}
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 cursor-pointer"
                                >
                                    <LuX className="w-4 h-4" aria-hidden />
                                </button>
                            </div>
                        </div>

                        <div
                            style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
                            className="cv-print-sheet bg-white text-zinc-900 border border-zinc-200 rounded-xl p-5 sm:p-7 text-[11.5px] leading-[1.45] shadow-sm mx-auto max-w-[794px]"
                        >
                            <div className="flex flex-wrap justify-between items-start gap-3">
                                <div>
                                    <h1 className="font-display text-xl font-extrabold text-zinc-950">
                                        {cvT.cvModal.fullName}
                                    </h1>
                                    <div className="text-[12.5px] font-semibold text-[#2563EB] mt-0.5">
                                        {cvT.cvModal.role}
                                    </div>
                                </div>
                                <div className="font-mono text-[10.5px] text-zinc-600 sm:text-right space-y-0.5">
                                    <div>{cvT.contact.email} · {cvT.contact.phoneDisplay}</div>
                                    <div>{cvT.cvModal.location}</div>
                                    <div>github.com/NeuroDev204 · in/syvan2004</div>
                                </div>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-zinc-200">
                                <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#2563EB] mb-1">
                                    {cvT.cvModal.summaryHeading}
                                </div>
                                <p className="text-zinc-700">{cvT.cvModal.summary}</p>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-zinc-200">
                                <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#2563EB] mb-1.5">
                                    {cvT.cvModal.experienceHeading}
                                </div>
                                <div className="space-y-1.5">
                                    {cvT.journey.items
                                        .filter((item) => item.track === "work")
                                        .map((item) => (
                                            <div key={item.order}>
                                                <div className="flex flex-wrap justify-between gap-2 font-semibold text-zinc-950">
                                                    <span>
                                                        {item.title} — {item.organization}
                                                    </span>
                                                    <span className="font-mono text-[10.5px] text-zinc-500">
                                                        {item.period}
                                                    </span>
                                                </div>
                                                <p className="text-zinc-700">{item.summary}</p>
                                            </div>
                                        ))}
                                </div>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-zinc-200">
                                <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#2563EB] mb-1.5">
                                    {cvT.cvModal.projectsHeading}
                                </div>
                                <div className="space-y-1">
                                    {cvT.projects.items.map((proj) => (
                                        <p key={proj.id} className="text-zinc-700">
                                            <strong className="text-zinc-950">{proj.title}:</strong> {proj.summary}
                                        </p>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-zinc-200">
                                <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#2563EB] mb-1">
                                    {cvT.cvModal.educationHeading}
                                </div>
                                <p className="text-zinc-950 font-semibold">
                                    {cvT.journey.education.school} — {cvT.journey.education.program} · GPA 3.29/4.0
                                </p>
                                <p className="text-zinc-700 mt-0.5">
                                    {cvT.journey.certifications.items
                                        .map((c) => `${c.title} (${c.issuer})`)
                                        .join(" · ")}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
