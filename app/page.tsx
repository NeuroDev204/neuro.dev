"use client";

import { useState } from "react";
import type { ProjectId } from "./i18n/translations";
import { ContactSection } from "./components/ContactSection";
import { CvModal } from "./components/CvModal";
import { ExpertiseSection } from "./components/ExpertiseSection";
import { FaqSection } from "./components/FaqSection";
import { Footer } from "./components/Footer";
import { HeroSection } from "./components/HeroSection";
import { JourneySection } from "./components/JourneySection";
import { MarqueeStrip } from "./components/MarqueeStrip";
import { Navigation } from "./components/Navigation";
import { ProjectModal } from "./components/ProjectModal";
import { ProjectsSection } from "./components/ProjectsSection";
import { ScrollToTopButton } from "./components/ScrollToTopButton";
import { TechEcosystemSection } from "./components/TechEcosystemSection";
import { CustomCursor } from "./components/motion/CustomCursor";

export default function Home(): React.JSX.Element {
    const [selectedProjectId, setSelectedProjectId] = useState<ProjectId | null>(null);
    const [isCvOpen, setIsCvOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-[#18181B] dark:text-zinc-100 transition-colors duration-300">
            <Navigation onOpenCv={() => setIsCvOpen(true)} />
            <main className="no-print">
                <HeroSection onOpenCv={() => setIsCvOpen(true)} />
                <MarqueeStrip />
                <ExpertiseSection />
                <ProjectsSection onSelectProject={setSelectedProjectId} />
                <TechEcosystemSection onSelectProject={setSelectedProjectId} />
                <JourneySection onOpenCv={() => setIsCvOpen(true)} />
                <FaqSection />
                <ContactSection onOpenCv={() => setIsCvOpen(true)} />
            </main>
            <Footer onOpenCv={() => setIsCvOpen(true)} />
            <CustomCursor />
            <ScrollToTopButton />
            <ProjectModal
                projectId={selectedProjectId}
                onClose={() => setSelectedProjectId(null)}
                onSelectProject={setSelectedProjectId}
            />
            <CvModal isOpen={isCvOpen} onClose={() => setIsCvOpen(false)} />
        </div>
    );
}
