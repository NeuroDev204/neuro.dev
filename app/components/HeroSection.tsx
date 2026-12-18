"use client";

import Image from "next/image";
import { LuArrowRight, LuGithub, LuGlobe, LuLinkedin, LuMessageCircle } from "react-icons/lu";
import { useLanguage } from "../i18n";
import type { SocialId } from "../i18n/translations";
import { BlurReveal, CountUpValue, Magnetic, StaggerGroup, StaggerItem } from "./motion/MotionPrimitives";

function renderHeroSocialIcon(id: SocialId): React.JSX.Element {
    switch (id) {
        case "zalo":
            return <LuMessageCircle className="w-4 h-4 text-[#0068FF]" aria-hidden />;
        case "github":
            return <LuGithub className="w-4 h-4 text-zinc-900 dark:text-zinc-100" aria-hidden />;
        case "linkedin":
            return <LuLinkedin className="w-4 h-4 text-[#0A66C2]" aria-hidden />;
        case "morphix":
            return <LuGlobe className="w-4 h-4 text-[#7C5CBF] dark:text-[#A78BFA]" aria-hidden />;
    }
}

interface HeroSectionProps {
    onOpenCv: () => void;
}

export function HeroSection({ onOpenCv }: HeroSectionProps): React.JSX.Element {
    const { t } = useLanguage();

    return (
        <section
            id="gioi-thieu"
            className="scroll-mt-16 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-20 border-b border-zinc-200/80 dark:border-zinc-800/80"
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
                    <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                        <BlurReveal immediate delay={0.04} y={16}>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-xs font-medium text-zinc-600 dark:text-zinc-300">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.15)]" />
                                <span>{t.hero.badge}</span>
                            </div>
                        </BlurReveal>

                        <BlurReveal immediate delay={0.08} y={20}>
                            <p className="text-sm sm:text-[15px] text-zinc-500 dark:text-zinc-400 mb-1.5">{t.hero.greeting}</p>
                            <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 leading-[1.1]">
                                {t.hero.name}{" "}
                                <span className="text-[#7C5CBF] dark:text-[#A78BFA]">{t.hero.nickname}</span>
                            </h1>
                        </BlurReveal>

                        <BlurReveal immediate delay={0.14} y={20}>
                            <p className="font-display text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                                {t.hero.headline}
                            </p>
                            <p className="mt-3 text-base sm:text-[17px] text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
                                {t.hero.lead}
                            </p>
                        </BlurReveal>

                        <BlurReveal immediate delay={0.2} y={18}>
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Magnetic>
                                    <button
                                        type="button"
                                        onClick={onOpenCv}
                                        data-cursor-label={t.common.viewCvCursor}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C5CBF] hover:bg-[#6B4BA8] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                                    >
                                        <span>{t.hero.cvCta}</span>
                                    </button>
                                </Magnetic>
                                <a
                                    href="#du-an"
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-[#111114] border border-zinc-300 dark:border-zinc-700 hover:border-[#7C5CBF] dark:hover:border-[#A78BFA] text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:text-[#7C5CBF] dark:hover:text-[#A78BFA] transition-colors"
                                >
                                    <span>{t.hero.projectsCta}</span>
                                    <LuArrowRight className="w-4 h-4" aria-hidden />
                                </a>
                                <a
                                    href="#lien-he"
                                    className="inline-flex items-center px-4 py-2.5 rounded-xl bg-white dark:bg-[#111114] border border-zinc-300 dark:border-zinc-700 hover:border-[#7C5CBF] dark:hover:border-[#A78BFA] text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:text-[#7C5CBF] dark:hover:text-[#A78BFA] transition-colors"
                                >
                                    {t.hero.contactCta}
                                </a>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 pt-4">
                                {t.contact.socials.map((s) => (
                                    <a
                                        key={s.id}
                                        href={s.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        data-cursor-label={s.name}
                                        aria-label={s.name}
                                        title={s.name}
                                        className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] hover:border-[#7C5CBF] dark:hover:border-[#A78BFA] transition-colors"
                                    >
                                        {renderHeroSocialIcon(s.id)}
                                    </a>
                                ))}
                                <a
                                    href={`mailto:${t.contact.email}`}
                                    className="w-full sm:w-auto sm:ml-1 font-mono text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 hover:text-[#7C5CBF] dark:hover:text-[#A78BFA] transition-colors break-all"
                                >
                                    {t.contact.email}
                                </a>
                            </div>
                        </BlurReveal>
                    </div>

                    <div className="lg:col-span-5">
                        <BlurReveal immediate delay={0.14} y={22}>
                            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-2.5 shadow-xs">
                                <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
                                    <Image
                                        src="/profile.webp"
                                        alt={t.hero.photoAlt}
                                        fill
                                        loading="eager"
                                        fetchPriority="high"
                                        sizes="(max-width: 1024px) 100vw, 420px"
                                        className="object-cover object-top"
                                    />
                                </div>
                            </div>
                        </BlurReveal>
                    </div>
                </div>

                <StaggerGroup className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 mt-8 sm:mt-12">
                    {t.hero.metrics.map((m, idx) => (
                        <StaggerItem key={idx} preset="scalePop">
                            <div className="h-full rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111114] p-3.5 sm:p-5 transition-colors hover:border-[#7C5CBF]/50 dark:hover:border-[#A78BFA]/50">
                                <div className="font-display text-xl sm:text-[26px] font-extrabold text-zinc-950 dark:text-zinc-50">
                                    <CountUpValue value={m.value} />
                                </div>
                                <div className="text-xs sm:text-[13px] font-semibold text-[#7C5CBF] dark:text-[#A78BFA] mt-0.5">
                                    {m.label}
                                </div>
                                <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{m.detail}</div>
                            </div>
                        </StaggerItem>
                    ))}
                </StaggerGroup>
            </div>
        </section>
    );
}
