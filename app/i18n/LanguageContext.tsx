"use client";

import {
    createContext,
    useContext,
    useEffect,
    useSyncExternalStore,
    type ReactNode,
} from "react";
import { translations, type Language, type Translations } from "./translations";

interface LanguageContextType {
    language: Language;
    t: Translations;
    toggleLanguage: () => void;
    setLanguage: (lang: Language) => void;
}

const LANGUAGE_STORAGE_KEY = "portfolio-language";

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

let listeners: Array<() => void> = [];

function emitChange(): void {
    for (const listener of listeners) {
        listener();
    }
}

export function parseStoredLanguage(raw: string | null): Language {
    return raw === "en" ? "en" : "vi";
}

function subscribe(callback: () => void): () => void {
    listeners.push(callback);
    window.addEventListener("storage", callback);
    return () => {
        listeners = listeners.filter((l) => l !== callback);
        window.removeEventListener("storage", callback);
    };
}

function getSnapshot(): Language {
    if (typeof window === "undefined") return "vi";
    try {
        return parseStoredLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY));
    } catch {
        return "vi";
    }
}

function getServerSnapshot(): Language {
    return "vi";
}

export function LanguageProvider({ children }: { children: ReactNode }): React.JSX.Element {
    const language = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    const setLanguage = (lang: Language): void => {
        try {
            window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
        } catch {
            // Ignore storage write errors in restricted browsing modes.
        }
        emitChange();
    };

    const toggleLanguage = (): void => {
        setLanguage(language === "vi" ? "en" : "vi");
    };

    const t = translations[language];

    return (
        <LanguageContext.Provider value={{ language, t, toggleLanguage, setLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage(): LanguageContextType {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
}
