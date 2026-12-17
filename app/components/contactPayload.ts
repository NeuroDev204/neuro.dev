export const FORMSPREE_ENDPOINT = "https://formspree.io/f/meoylvrv";

const CANONICAL_PROJECT_TYPES = [
    "Business Website",
    "AI Feature",
    "Backend / API",
    "Cloud / DevOps",
    "Full MVP",
    "Collaboration",
] as const;

const CANONICAL_TIMELINES = ["ASAP", "1–3 months", "Flexible"] as const;

export interface ContactFormPayload {
    name: string;
    email: string;
    projectType: string;
    timeline: string;
    message: string;
}

export function buildContactPayload(input: {
    name: string;
    email: string;
    projectTypeIndex: number;
    timelineIndex: number | null;
    message: string;
}): ContactFormPayload {
    const projectType =
        CANONICAL_PROJECT_TYPES[input.projectTypeIndex] ?? CANONICAL_PROJECT_TYPES[0];
    const timeline =
        input.timelineIndex === null
            ? "Not specified"
            : (CANONICAL_TIMELINES[input.timelineIndex] ?? "Not specified");

    return {
        name: input.name.trim(),
        email: input.email.trim(),
        projectType,
        timeline,
        message: input.message.trim(),
    };
}
