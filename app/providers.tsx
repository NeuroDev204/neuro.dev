"use client";

import { MotionConfig } from "motion/react";
import { LanguageProvider } from "./i18n";

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <MotionConfig reducedMotion="user">
            <LanguageProvider>{children}</LanguageProvider>
        </MotionConfig>
    );
}
