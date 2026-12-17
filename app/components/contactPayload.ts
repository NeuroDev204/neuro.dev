import { translations } from "../i18n/translations.ts";

export const FORMSPREE_ENDPOINT = "https://formspree.io/f/meoylvrv";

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
    const enForm = translations.en.contact.form;
    const projectType = enForm.projectTypes[input.projectTypeIndex] ?? enForm.projectTypes[0];
    const timeline =
        input.timelineIndex === null
            ? "Not specified"
            : (enForm.timelines[input.timelineIndex] ?? "Not specified");

    return {
        name: input.name.trim(),
        email: input.email.trim(),
        projectType,
        timeline,
        message: input.message.trim(),
    };
}
