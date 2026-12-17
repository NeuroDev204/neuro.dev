"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LuArrowUp } from "react-icons/lu";
import { useLanguage } from "../i18n";
import { EASE_OUT_EXPO } from "./motion/MotionPrimitives";

export function ScrollToTopButton(): React.JSX.Element {
    const { t } = useLanguage();
    const [show, setShow] = useState(false);

    useEffect(() => {
        const onScroll = (): void => {
            setShow(window.scrollY > 480);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <AnimatePresence>
            {show && (
                <motion.button
                    type="button"
                    aria-label={t.common.scrollTopAria}
                    title={t.common.scrollTopAria}
                    initial={{ opacity: 0, y: 12, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.9 }}
                    transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="fixed bottom-6 right-6 z-40 inline-flex items-center justify-center w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-700 dark:text-zinc-200 shadow-md hover:border-[#7C5CBF] dark:hover:border-[#A78BFA] hover:text-[#7C5CBF] dark:hover:text-[#A78BFA] transition-colors cursor-pointer no-print"
                >
                    <LuArrowUp className="w-4 h-4" aria-hidden />
                </motion.button>
            )}
        </AnimatePresence>
    );
}
