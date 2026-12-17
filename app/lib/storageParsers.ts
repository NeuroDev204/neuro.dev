export type Theme = "light" | "dark";
export type Language = "vi" | "en";

export function parseStoredTheme(raw: string | null): Theme {
    return raw === "dark" ? "dark" : "light";
}

export function parseStoredLanguage(raw: string | null): Language {
    return raw === "en" ? "en" : "vi";
}
