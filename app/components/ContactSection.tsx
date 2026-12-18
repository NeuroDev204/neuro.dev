"use client";

import { useState, type FormEvent } from "react";
import { LuArrowUpRight, LuGithub, LuGlobe, LuLinkedin, LuMessageCircle, LuPhone } from "react-icons/lu";
import { useLanguage } from "../i18n";
import type { SocialId } from "../i18n/translations";
import { useTheme } from "./ThemeContext";
import { buildContactPayload, FORMSPREE_ENDPOINT } from "./contactPayload";
import { AnimatedDivider, BlurReveal, StaggerGroup, StaggerItem, TiltCard } from "./motion/MotionPrimitives";

interface ContactSectionProps {
    onOpenCv: () => void;
}

function renderSocialIcon(id: SocialId): React.JSX.Element {
    switch (id) {
        case "zalo":
            return <LuMessageCircle className="w-[18px] h-[18px] text-[#0068FF]" aria-hidden />;
        case "github":
            return <LuGithub className="w-[18px] h-[18px] text-zinc-900 dark:text-zinc-100" aria-hidden />;
        case "linkedin":
            return <LuLinkedin className="w-[18px] h-[18px] text-[#0A66C2]" aria-hidden />;
        case "morphix":
            return <LuGlobe className="w-[18px] h-[18px] text-[#7C5CBF] dark:text-[#A78BFA]" aria-hidden />;
    }
}

export function ContactSection({ onOpenCv }: ContactSectionProps): React.JSX.Element {
    const { t } = useLanguage();
    const { isDark } = useTheme();
    const { contact } = t;
    const form = contact.form;

    const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [projectTypeIndex, setProjectTypeIndex] = useState(0);
    const [timelineIndex, setTimelineIndex] = useState<number | null>(null);
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

    const copyValue = async (field: "email" | "phone", text: string): Promise<void> => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedField(field);
            window.setTimeout(() => setCopiedField(null), 2000);
        } catch {
            setCopiedField(null);
        }
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
        e.preventDefault();
        if (status === "sending") return;
        setStatus("sending");

        const payload = buildContactPayload({
            name,
            email,
            projectTypeIndex,
            timelineIndex,
            message,
        });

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
            id="lien-he"
            className="scroll-mt-16 py-14 sm:py-20 lg:py-24 transition-colors duration-300"
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <BlurReveal className="mb-9">
                    <span className="font-mono text-xs font-medium text-[#7C5CBF] dark:text-[#A78BFA] block mb-1.5">
                        {contact.eyebrow}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                        {contact.title}
                    </h2>
                    <p className="mt-2 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 max-w-xl">
                        {contact.subtitle}
                    </p>
                </BlurReveal>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-5 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 divide-y divide-zinc-200 dark:divide-zinc-800">
                        <div className="pb-4">
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                                {contact.emailLabel}
                            </div>
                            <div className="font-mono text-sm font-semibold text-zinc-950 dark:text-zinc-50 break-all">
                                {contact.email}
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2.5">
                                <button
                                    type="button"
                                    onClick={() => copyValue("email", contact.email)}
                                    className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#7C5CBF] hover:text-[#7C5CBF] transition-colors cursor-pointer"
                                >
                                    {copiedField === "email" ? t.common.copied : t.common.copy}
                                </button>
                                <a
                                    href={`mailto:${contact.email}`}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#7C5CBF] hover:text-[#7C5CBF] transition-colors"
                                >
                                    <span>{contact.sendEmail}</span>
                                    <LuArrowUpRight className="w-3 h-3" aria-hidden />
                                </a>
                            </div>
                        </div>

                        <div className="py-4">
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                                {contact.phoneLabel}
                            </div>
                            <div className="font-mono text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                                {contact.phoneDisplay}
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2.5">
                                <button
                                    type="button"
                                    onClick={() => copyValue("phone", contact.phoneRaw)}
                                    className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#7C5CBF] hover:text-[#7C5CBF] transition-colors cursor-pointer"
                                >
                                    {copiedField === "phone" ? t.common.copied : t.common.copy}
                                </button>
                                <a
                                    href={`tel:${contact.phoneRaw}`}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#7C5CBF] hover:text-[#7C5CBF] transition-colors"
                                >
                                    <LuPhone className="w-3 h-3" aria-hidden />
                                    <span>{contact.callLabel}</span>
                                </a>
                                <a
                                    href={`https://zalo.me/${contact.phoneRaw}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#0068FF]/30 bg-[#0068FF]/5 text-xs font-medium text-[#0068FF] dark:text-[#A78BFA] hover:border-[#0068FF] transition-colors"
                                >
                                    <span>{contact.zaloLabel}</span>
                                    <LuArrowUpRight className="w-3 h-3" aria-hidden />
                                </a>
                            </div>
                        </div>

                        <div className="py-4">
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                                {contact.locationLabel}
                            </div>
                            <p className="text-sm text-zinc-800 dark:text-zinc-200">{contact.location}</p>
                        </div>

                        <div className="pt-4 flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={onOpenCv}
                                data-cursor-label={t.common.viewCvCursor}
                                className="flex-1 py-2 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:border-[#7C5CBF] hover:text-[#7C5CBF] transition-colors cursor-pointer"
                            >
                                {contact.viewCvCta}
                            </button>
                            <a
                                href="/api/download-cv"
                                className="py-2 px-3 rounded-lg bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15 text-xs font-semibold text-[#7C5CBF] dark:text-[#A78BFA] hover:bg-[#7C5CBF]/15 transition-colors"
                            >
                                {contact.downloadCvCta}
                            </a>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="lg:col-span-7 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 space-y-4"
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label htmlFor="contact-name" className="block text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                                    {form.name}
                                </label>
                                <input
                                    id="contact-name"
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder={form.namePlaceholder}
                                    className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#09090B] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 outline-none focus:border-[#7C5CBF] focus:ring-2 focus:ring-[#7C5CBF]/20"
                                />
                            </div>
                            <div>
                                <label htmlFor="contact-email" className="block text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                                    {form.email}
                                </label>
                                <input
                                    id="contact-email"
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={form.emailPlaceholder}
                                    className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#09090B] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 outline-none focus:border-[#7C5CBF] focus:ring-2 focus:ring-[#7C5CBF]/20"
                                />
                            </div>
                        </div>

                        <div>
                            <span className="block text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                                {form.projectType}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {form.projectTypes.map((pt, idx) => {
                                    const active = projectTypeIndex === idx;
                                    return (
                                        <button
                                            key={pt}
                                            type="button"
                                            onClick={() => setProjectTypeIndex(idx)}
                                            className={`px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                                                active
                                                    ? "border-[#7C5CBF] dark:border-[#A78BFA] bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15 text-[#7C5CBF] dark:text-[#A78BFA] font-semibold"
                                                    : "border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] text-zinc-600 dark:text-zinc-400"
                                            }`}
                                        >
                                            {pt}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div>
                            <span className="block text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                                {form.timeline}{" "}
                                <span className="font-normal text-zinc-500">{form.optionalLabel}</span>
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {form.timelines.map((tl, idx) => {
                                    const active = timelineIndex === idx;
                                    return (
                                        <button
                                            key={tl}
                                            type="button"
                                            onClick={() => setTimelineIndex(active ? null : idx)}
                                            className={`px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                                                active
                                                    ? "border-[#7C5CBF] dark:border-[#A78BFA] bg-[#7C5CBF]/10 dark:bg-[#8B5CF6]/15 text-[#7C5CBF] dark:text-[#A78BFA] font-semibold"
                                                    : "border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] text-zinc-600 dark:text-zinc-400"
                                            }`}
                                        >
                                            {tl}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="contact-message" className="block text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                                {form.message}
                            </label>
                            <textarea
                                id="contact-message"
                                rows={3}
                                required
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder={form.messagePlaceholder}
                                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#09090B] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 outline-none focus:border-[#7C5CBF] focus:ring-2 focus:ring-[#7C5CBF]/20"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={status === "sending"}
                            className="w-full py-2.5 px-4 rounded-xl bg-[#7C5CBF] hover:bg-[#6B4BA8] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                            {status === "sending" ? form.sending : `${form.submit} →`}
                        </button>

                        {status === "sent" && (
                            <p className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                                {form.sent}
                            </p>
                        )}
                        {status === "error" && (
                            <p className="rounded-xl bg-red-500/10 border border-red-500/25 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
                                {form.errorLead}{" "}
                                <a href={`mailto:${contact.email}`} className="underline font-semibold">
                                    {contact.email}
                                </a>
                            </p>
                        )}
                    </form>
                </div>

                <AnimatedDivider className="my-10" />

                <StaggerGroup className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
                    {contact.socials.map((social) => {
                        const spotlight =
                            isDark && social.id === "github"
                                ? "rgba(244, 244, 245, 0.12)"
                                : `${social.color}${isDark ? "2E" : "1F"}`;
                        return (
                            <StaggerItem key={social.id} preset="scalePop" className="min-w-0">
                                <a
                                    href={social.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    data-cursor-label={social.name}
                                    className="group block h-full rounded-xl min-w-0"
                                >
                                    <TiltCard
                                        maxTilt={6}
                                        spotlightColor={spotlight}
                                        className="h-full min-w-0 rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-3.5 sm:p-4 transition-colors group-hover:border-[#7C5CBF]/50 dark:group-hover:border-[#A78BFA]/50"
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#FAFAFA] dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                                                {renderSocialIcon(social.id)}
                                            </span>
                                            <LuArrowUpRight
                                                className="w-4 h-4 text-zinc-400 group-hover:text-[#7C5CBF] dark:group-hover:text-[#A78BFA] transition-colors"
                                                aria-hidden
                                            />
                                        </div>
                                        <div className="font-display text-sm font-bold text-zinc-950 dark:text-zinc-50">
                                            {social.name}
                                        </div>
                                        <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                                            {social.handle}
                                        </div>
                                    </TiltCard>
                                </a>
                            </StaggerItem>
                        );
                    })}
                </StaggerGroup>
            </div>
        </section>
    );
}
