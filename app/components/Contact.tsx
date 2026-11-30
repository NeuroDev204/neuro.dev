"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
    LuArrowDownToLine,
    LuArrowRight,
    LuArrowUpRight,
    LuCircleAlert,
    LuCircleCheck,
    LuLoaderCircle,
    LuMail,
} from "react-icons/lu";
import { translations, useLanguage } from "../i18n";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/meoylvrv";
const CONTACT_EMAIL = "phamvansy204@gmail.com";

type SubmitStatus = "idle" | "sending" | "sent" | "error";

interface ChoiceChipsProps {
    name: string;
    legend?: string;
    options: readonly string[];
    selectedIndex: number | null;
    onSelect: (index: number) => void;
    ariaLabel?: string;
}

function ChoiceChips({ name, legend, options, selectedIndex, onSelect, ariaLabel }: ChoiceChipsProps) {
    return (
        <fieldset aria-label={ariaLabel}>
            {legend && <legend className="mb-2 text-[12.5px] font-semibold text-fg">{legend}</legend>}
            <div className="flex flex-wrap gap-1.5">
                {options.map((option, index) => (
                    <label key={option} className="cursor-pointer">
                        <input
                            type="radio"
                            name={name}
                            className="peer sr-only"
                            checked={selectedIndex === index}
                            onChange={() => onSelect(index)}
                        />
                        <span className="inline-flex h-8 items-center justify-center rounded-full border border-line-strong bg-surface px-3 text-[12.5px] font-medium text-fg-2 transition-colors hover:border-slate-400 hover:text-fg peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:font-semibold peer-checked:text-accent">
                            {option}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

const fieldClass =
    "w-full rounded-lg border border-line-strong bg-bg-soft px-3 py-2 text-sm text-fg outline-none transition placeholder:text-muted focus:border-accent focus:bg-surface focus:ring-3 focus:ring-accent/15";

export default function Contact() {
    const { t } = useLanguage();
    const form = t.contact.form;

    const [name, setName] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [message, setMessage] = useState<string>("");
    // Choices are stored by index so switching language keeps the selection.
    const [projectTypeIndex, setProjectTypeIndex] = useState<number | null>(0);
    const [budgetIndex, setBudgetIndex] = useState<number | null>(null);
    const [timelineIndex, setTimelineIndex] = useState<number | null>(null);
    const [status, setStatus] = useState<SubmitStatus>("idle");

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        setStatus("sending");

        // Always send English labels so incoming briefs read the same whatever language the visitor used.
        const englishForm = translations.en.contact.form;
        const pick = (options: readonly string[], index: number | null): string =>
            index === null ? "Not specified" : (options[index] ?? "Not specified");

        try {
            const response = await fetch(FORMSPREE_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({
                    name,
                    email,
                    projectType: pick(englishForm.projectTypes, projectTypeIndex),
                    budget: pick(englishForm.budgets, budgetIndex),
                    timeline: pick(englishForm.timelines, timelineIndex),
                    message,
                }),
            });
            if (!response.ok) {
                throw new Error(`Formspree responded ${response.status}`);
            }
            setStatus("sent");
            setName("");
            setEmail("");
            setMessage("");
        } catch (error: unknown) {
            console.error("Contact form submission failed:", error);
            setStatus("error");
        }
    };

    const isSending = status === "sending";

    return (
        <section id="contact" className="py-7 pb-10">
            <div className="studio-card grid overflow-hidden lg:grid-cols-[0.85fr_1.15fr]">
                <div className="flex flex-col justify-between gap-6 border-b border-line bg-[linear-gradient(170deg,#ffffff_65%,#f0fdfa_100%)] p-6 sm:p-8 lg:border-r lg:border-b-0 lg:p-9">
                    <div>
                        <p className="font-mono text-[11.5px] font-semibold tracking-[0.08em] text-accent uppercase">
                            {t.contact.eyebrow}
                        </p>
                        <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-fg sm:text-[30px]">
                            {t.contact.title}
                        </h2>
                        <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-fg-2">{t.contact.description}</p>
                    </div>

                    <div className="grid gap-3 border-t border-line pt-5">
                        <div>
                            <p className="font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">
                                {t.contact.emailLabel}
                            </p>
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="mt-1 inline-flex items-center gap-2 border-b border-accent-border pb-0.5 text-[15px] font-bold text-accent transition-colors hover:text-accent-hover"
                            >
                                <LuMail className="size-4" aria-hidden />
                                {CONTACT_EMAIL}
                            </a>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            <a
                                href="/api/download-cv"
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-[13px] font-semibold text-fg transition-colors hover:bg-bg-soft"
                            >
                                {t.contact.cvCta}
                                <LuArrowDownToLine className="size-3.5" aria-hidden />
                            </a>
                            <a
                                href="https://github.com/NeuroDev204"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 font-mono text-[13px] font-medium text-fg-2 transition-colors hover:bg-accent-soft hover:text-accent"
                            >
                                GitHub
                                <LuArrowUpRight className="size-3.5" aria-hidden />
                            </a>
                            <a
                                href="https://www.linkedin.com/in/syvan2004/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 font-mono text-[13px] font-medium text-fg-2 transition-colors hover:bg-accent-soft hover:text-accent"
                            >
                                LinkedIn
                                <LuArrowUpRight className="size-3.5" aria-hidden />
                            </a>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-4 bg-surface p-6 sm:p-8 lg:p-9">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <label className="grid gap-1.5 text-[12.5px] font-semibold text-fg">
                            {form.name}
                            <input
                                required
                                name="name"
                                autoComplete="name"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder={form.namePlaceholder}
                                className={`h-10 ${fieldClass}`}
                            />
                        </label>
                        <label className="grid gap-1.5 text-[12.5px] font-semibold text-fg">
                            {form.email}
                            <input
                                required
                                type="email"
                                name="email"
                                autoComplete="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder={form.emailPlaceholder}
                                className={`h-10 ${fieldClass}`}
                            />
                        </label>
                    </div>

                    <ChoiceChips
                        name="projectType"
                        legend={form.projectType}
                        options={form.projectTypes}
                        selectedIndex={projectTypeIndex}
                        onSelect={setProjectTypeIndex}
                    />

                    <div className="grid gap-2">
                        <p className="text-[12.5px] font-semibold text-fg">
                            {form.budgetAndTimeline}{" "}
                            <span className="font-normal text-muted">{form.optionalLabel}</span>
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <ChoiceChips
                                name="budget"
                                options={form.budgets}
                                selectedIndex={budgetIndex}
                                onSelect={setBudgetIndex}
                                ariaLabel={form.budgetAndTimeline}
                            />
                            <ChoiceChips
                                name="timeline"
                                options={form.timelines}
                                selectedIndex={timelineIndex}
                                onSelect={setTimelineIndex}
                                ariaLabel={form.budgetAndTimeline}
                            />
                        </div>
                    </div>

                    <label className="grid gap-1.5 text-[12.5px] font-semibold text-fg">
                        {form.message}
                        <textarea
                            required
                            name="message"
                            rows={3}
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                            placeholder={form.messagePlaceholder}
                            className={`resize-none py-2.5 leading-relaxed ${fieldClass}`}
                        />
                    </label>

                    {status === "error" && (
                        <div
                            role="alert"
                            className="flex items-start gap-2.5 rounded-lg border border-danger/30 bg-red-50 p-3 text-sm text-red-900"
                        >
                            <LuCircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
                            <p>
                                {form.errorLead}{" "}
                                <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline underline-offset-2">
                                    {CONTACT_EMAIL}
                                </a>
                                .
                            </p>
                        </div>
                    )}
                    {status === "sent" && (
                        <div
                            role="status"
                            className="flex items-start gap-2.5 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-950"
                        >
                            <LuCircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                            <p>{form.sent}</p>
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={isSending}
                            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-fg shadow-[0_4px_14px_-4px_rgb(15_118_110/0.45)] transition-all hover:bg-accent-hover active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                        >
                            {isSending ? (
                                <>
                                    <LuLoaderCircle className="size-4 animate-spin" aria-hidden />
                                    {form.sending}
                                </>
                            ) : (
                                <>
                                    {form.submit}
                                    <LuArrowRight className="size-4" aria-hidden />
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
}
