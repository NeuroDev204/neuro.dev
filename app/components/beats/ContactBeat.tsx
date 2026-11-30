"use client";

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { useLanguage } from "../../i18n";
import { translations } from "../../i18n/translations";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/meoylvrv";

export function ContactBeat() {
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
        <section
            id="contact"
            className="scene-galaxy scroll-mt-20 py-20 text-white sm:py-28"
        >
            <div
                aria-hidden="true"
                className="galaxy-aurora pointer-events-none absolute -inset-24 -z-10 opacity-85"
            />
            <div
                aria-hidden="true"
                className="galaxy-stars pointer-events-none absolute inset-0 -z-10 opacity-80"
            />

            <div className="wrap relative z-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45 }}
                    className="space-y-6 lg:col-span-5"
                >
                    <div className="space-y-3">
                        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-teal-300">
                            {contact.eyebrow}
                        </span>
                        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl xl:text-[2.75rem] xl:leading-[1.08]">
                            {contact.title}
                        </h2>
                        <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
                            {contact.description}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/12 bg-white/6 p-5 backdrop-blur-md">
                        <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                            {contact.emailLabel}
                        </div>
                        <a
                            href="mailto:phamvansy204@gmail.com"
                            className="mt-1 inline-block font-mono text-base font-semibold text-teal-300 hover:underline sm:text-lg"
                        >
                            phamvansy204@gmail.com
                        </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <a
                            href="/api/download-cv"
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-mono text-xs font-semibold text-slate-950 transition-transform hover:-translate-y-0.5 sm:text-sm"
                        >
                            <span>{contact.cvCta}</span>
                            <span aria-hidden="true">↓</span>
                        </a>
                        <a
                            href="https://github.com/NeuroDev204"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/16 sm:text-sm"
                        >
                            <span>GitHub</span>
                            <span aria-hidden="true">↗</span>
                        </a>
                        <a
                            href="https://www.linkedin.com/in/syvan2004/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/16 sm:text-sm"
                        >
                            <span>LinkedIn</span>
                            <span aria-hidden="true">↗</span>
                        </a>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: 0.08 }}
                    className="rounded-3xl border border-white/14 bg-[#0a1026]/82 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_28px_64px_-24px_rgba(4,7,20,0.85)] backdrop-blur-xl sm:p-8 lg:col-span-7"
                >
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="block space-y-1.5">
                                <span className="font-mono text-xs font-medium text-slate-300">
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
                                    className="w-full rounded-xl border border-white/14 bg-white/6 px-3.5 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-slate-400 focus:border-teal-300"
                                />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="font-mono text-xs font-medium text-slate-300">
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
                                    className="w-full rounded-xl border border-white/14 bg-white/6 px-3.5 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-slate-400 focus:border-teal-300"
                                />
                            </label>
                        </div>

                        <div className="space-y-2">
                            <span className="block font-mono text-xs font-medium text-slate-300">
                                {form.projectType}
                            </span>
                            <div className="flex flex-wrap gap-2">
                                {form.projectTypes.map((label, idx) => {
                                    const selected = idx === projectTypeIndex;
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() =>
                                                setProjectTypeIndex(idx)
                                            }
                                            aria-pressed={selected}
                                            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                                                selected
                                                    ? "border-teal-300 bg-teal-400/20 font-semibold text-teal-200"
                                                    : "border-white/14 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <span className="block font-mono text-xs font-medium text-slate-300">
                                {form.budgetAndTimeline}{" "}
                                <span className="text-slate-400">
                                    {form.optionalLabel}
                                </span>
                            </span>
                            <div className="flex flex-wrap items-center justify-between gap-2.5">
                                <div className="flex flex-wrap gap-1.5">
                                    {form.budgets.map((label, idx) => {
                                        const selected = idx === budgetIndex;
                                        return (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() =>
                                                    setBudgetIndex((prev) =>
                                                        prev === idx
                                                            ? null
                                                            : idx,
                                                    )
                                                }
                                                aria-pressed={selected}
                                                className={`rounded-full border px-3 py-1 font-mono text-xs transition-colors ${
                                                    selected
                                                        ? "border-teal-300 bg-teal-400/20 font-semibold text-teal-200"
                                                        : "border-white/14 bg-white/5 text-slate-300 hover:border-white/25"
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
                                                        prev === idx
                                                            ? null
                                                            : idx,
                                                    )
                                                }
                                                aria-pressed={selected}
                                                className={`rounded-full border px-3 py-1 font-mono text-xs transition-colors ${
                                                    selected
                                                        ? "border-teal-300 bg-teal-400/20 font-semibold text-teal-200"
                                                        : "border-white/14 bg-white/5 text-slate-300 hover:border-white/25"
                                                }`}
                                            >
                                                {label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <label className="block space-y-1.5">
                            <span className="font-mono text-xs font-medium text-slate-300">
                                {form.message}
                            </span>
                            <textarea
                                name="message"
                                rows={4}
                                required
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder={form.messagePlaceholder}
                                className="w-full resize-none rounded-xl border border-white/14 bg-white/6 px-3.5 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-slate-400 focus:border-teal-300"
                            />
                        </label>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <button
                                type="submit"
                                disabled={status === "sending"}
                                className="inline-flex items-center justify-center rounded-xl bg-teal-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 disabled:opacity-60"
                            >
                                {status === "sending" ? form.sending : form.submit}
                            </button>

                            {status === "sent" && (
                                <p
                                    role="status"
                                    className="text-xs font-medium text-emerald-300"
                                >
                                    {form.sent}
                                </p>
                            )}
                            {status === "error" && (
                                <p
                                    role="alert"
                                    className="text-xs font-medium text-rose-300"
                                >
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
        </section>
    );
}
