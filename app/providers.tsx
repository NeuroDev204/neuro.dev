"use client";

import { MotionConfig } from "motion/react";
import { LanguageProvider } from "./i18n";
import { ThemeProvider } from "./components/ThemeContext";

export function Providers({ children }: { children: React.ReactNode }): React.JSX.Element {
    return (
        <MotionConfig reducedMotion="user">
            <ThemeProvider>
                <LanguageProvider>{children}</LanguageProvider>
            </ThemeProvider>
        </MotionConfig>
    );
}
