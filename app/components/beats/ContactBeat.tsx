"use client";

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { useLanguage } from "../../i18n";
import { translations } from "../../i18n/translations";

interface ContactBeatProps {
    isActive: boolean;
}

const FORMSPREE_ENDPOINT = "https://formspree.io/f/meoylvrv";

export function ContactBeat({ isActive }: ContactBeatProps) {
    const { t } = useLanguage();
    const { contact } = t;
    const form = contact.form;

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [projectTypeIndex, setProjectTypeIndex] = useState(0);
    const [budgetIndex, setBudgetIndex] = useState<number | null>(null);
    const [timelineIndex, setTimelineIndex] = useState<number | null>(null);
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState<
        "idle" | "sending" | "sent" | "error"
    >("idle");

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (status === "sending") return;
        setStatus("sending");

        const enForm = translations.en.contact.form;
        const payload = {
            name,
            email,
            projectType:
                enForm.projectTypes[projectTypeIndex] ?? enForm.projectTypes[0],
            budget:
                budgetIndex === null
                    ? "Not specified"
                    : (enForm.budgets[budgetIndex] ?? "Not specified"),
            timeline:
                timelineIndex === null
                    ? "Not specified"
                    : (enForm.timelines[timelineIndex] ?? "Not specified"),
            message,
        };

        try {
            const response = await fetch(FORMSPREE_ENDPOINT, {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                setStatus("sent");
                setName("");
                setEmail("");
                setMessage("");
            } else {
                setStatus("error");
            }
        } catch {
            setStatus("error");
        }
    };

    return (
        <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
            <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={
                    isActive ? { opacity: 1, x: 0 } : { opacity: 0.8, x: 0 }
                }
                transition={{ duration: 0.45 }}
                className="space-y-5 lg:col-span-5"
            >
                <div className="space-y-2">
                    <span className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                        {contact.eyebrow}
                    </span>
                    <h2 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl xl:text-4xl">
                        {contact.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-fg-2 sm:text-base">
                        {contact.description}
                    </p>
                </div>

                <div className="float-surface rounded-2xl p-4">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                        {contact.emailLabel}
                    </div>
                    <a
                        href="mailto:phamvansy204@gmail.com"
                        className="mt-1 inline-block font-mono text-sm font-semibold text-accent hover:underline sm:text-base"
                    >
                        phamvansy204@gmail.com
                    </a>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <a
                        href="/api/download-cv"
                        className="inline-flex items-center gap-1.5 rounded-full bg-fg px-4 py-2 font-mono text-xs font-medium text-surface transition-transform hover:-translate-y-0.5"
                    >
                        <span>{contact.cvCta}</span>
                        <span aria-hidden="true">↓</span>
                    </a>
                    <a
                        href="https://github.com/NeuroDev204"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-4 py-2 text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg"
                    >
                        <span>GitHub</span>
                        <span aria-hidden="true">↗</span>
                    </a>
                    <a
                        href="https://www.linkedin.com/in/syvan2004/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-4 py-2 text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:text-fg"
                    >
                        <span>LinkedIn</span>
                        <span aria-hidden="true">↗</span>
                    </a>
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={
                    isActive ? { opacity: 1, x: 0 } : { opacity: 0.8, x: 0 }
                }
                transition={{ duration: 0.45, delay: 0.05 }}
                className="studio-win p-4 sm:p-6 lg:col-span-7"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                            <span className="font-mono text-[11px] font-medium text-fg-2">
                                {form.name}
                            </span>
                            <input
                                type="text"
                                name="name"
                                autoComplete="name"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder={form.namePlaceholder}
                                className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-fg outline-none transition-colors placeholder:text-muted focus:border-accent"
                            />
                        </label>
                        <label className="block space-y-1">
                            <span className="font-mono text-[11px] font-medium text-fg-2">
                                {form.email}
                            </span>
                            <input
                                type="email"
                                name="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={form.emailPlaceholder}
                                className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-fg outline-none transition-colors placeholder:text-muted focus:border-accent"
                            />
                        </label>
                    </div>

                    <div className="space-y-1.5">
                        <span className="block font-mono text-[11px] font-medium text-fg-2">
                            {form.projectType}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                            {form.projectTypes.map((label, idx) => {
                                const selected = idx === projectTypeIndex;
                                return (
                                    <button
                                        key={label}
                                        type="button"
                                        onClick={() => setProjectTypeIndex(idx)}
                                        aria-pressed={selected}
                                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                                            selected
                                                ? "border-accent bg-accent-soft font-semibold text-accent"
                                                : "border-line bg-bg text-fg-2 hover:border-line-strong hover:text-fg"
                                        }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <span className="block font-mono text-[11px] font-medium text-fg-2">
                            {form.budgetAndTimeline}{" "}
                            <span className="text-muted">
                                {form.optionalLabel}
                            </span>
                        </span>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1.5">
                                {form.budgets.map((label, idx) => {
                                    const selected = idx === budgetIndex;
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() =>
                                                setBudgetIndex((prev) =>
                                                    prev === idx ? null : idx,
                                                )
                                            }
                                            aria-pressed={selected}
                                            className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition-colors ${
                                                selected
                                                    ? "border-accent bg-accent-soft font-semibold text-accent"
                                                    : "border-line bg-bg text-fg-2 hover:border-line-strong"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {form.timelines.map((label, idx) => {
                                    const selected = idx === timelineIndex;
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() =>
                                                setTimelineIndex((prev) =>
                                                    prev === idx ? null : idx,
                                                )
                                            }
                                            aria-pressed={selected}
                                            className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition-colors ${
                                                selected
                                                    ? "border-accent bg-accent-soft font-semibold text-accent"
                                                    : "border-line bg-bg text-fg-2 hover:border-line-strong"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <label className="block space-y-1">
                        <span className="font-mono text-[11px] font-medium text-fg-2">
                            {form.message}
                        </span>
                        <textarea
                            name="message"
                            rows={3}
                            required
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder={form.messagePlaceholder}
                            className="w-full resize-none rounded-xl border border-line bg-bg px-3 py-2 text-sm text-fg outline-none transition-colors placeholder:text-muted focus:border-accent"
                        />
                    </label>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                            type="submit"
                            disabled={status === "sending"}
                            className="inline-flex items-center justify-center rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60 sm:text-sm"
                        >
                            {status === "sending" ? form.sending : form.submit}
                        </button>

                        {status === "sent" && (
                            <p role="status" className="text-xs font-medium text-success">
                                {form.sent}
                            </p>
                        )}
                        {status === "error" && (
                            <p role="alert" className="text-xs font-medium text-danger">
                                {form.errorLead}{" "}
                                <a
                                    href="mailto:phamvansy204@gmail.com"
                                    className="underline"
                                >
                                    phamvansy204@gmail.com
                                </a>
                            </p>
                        )}
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
