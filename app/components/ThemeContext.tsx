"use client";

import {
    createContext,
    useContext,
    useEffect,
    useSyncExternalStore,
    type ReactNode,
} from "react";

export type Theme = "light" | "dark";

const THEME_STORAGE_KEY = "portfolio-theme";

interface ThemeContextType {
    theme: Theme;
    isDark: boolean;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

let listeners: Array<() => void> = [];

function emitChange(): void {
    for (const listener of listeners) {
        listener();
    }
}

export function parseStoredTheme(raw: string | null): Theme {
    return raw === "dark" ? "dark" : "light";
}

function subscribe(callback: () => void): () => void {
    listeners.push(callback);
    window.addEventListener("storage", callback);
    return () => {
        listeners = listeners.filter((l) => l !== callback);
        window.removeEventListener("storage", callback);
    };
}

function getSnapshot(): Theme {
    if (typeof window === "undefined") return "light";
    try {
        return parseStoredTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
        return "light";
    }
}

function getServerSnapshot(): Theme {
    return "light";
}

export function ThemeProvider({ children }: { children: ReactNode }): React.JSX.Element {
    const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    useEffect(() => {
        const isDark = theme === "dark";
        document.documentElement.classList.toggle("dark", isDark);
        document.documentElement.style.colorScheme = theme;
    }, [theme]);

    const setTheme = (next: Theme): void => {
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
            // Ignore storage write errors in restricted browsing modes.
        }
        emitChange();
    };

    const toggleTheme = (): void => {
        setTheme(theme === "dark" ? "light" : "dark");
    };

    return (
        <ThemeContext.Provider
            value={{ theme, isDark: theme === "dark", setTheme, toggleTheme }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme(): ThemeContextType {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
}
