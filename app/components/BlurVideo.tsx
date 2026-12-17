"use client";

import { useEffect, useRef, useState } from "react";
import { LuPause, LuPlay } from "react-icons/lu";

export interface VideoSource {
    src: string;
    type: string;
}

interface BlurVideoProps {
    /** Ordered by preference; the browser plays the first one it can decode. */
    sources: VideoSource[];
    poster: string;
    pauseLabel: string;
    playLabel: string;
    durationLabel?: string;
    isActive?: boolean;
}

/**
 * Muted demo video that plays only while it is on screen, so the file is not
 * decoding in the background. A visible pause control satisfies WCAG 2.2.2 for
 * auto-playing motion; reduced-motion users get a paused video they can start themselves.
 */
export default function BlurVideo({
    sources,
    poster,
    pauseLabel,
    playLabel,
    durationLabel,
    isActive = true,
}: BlurVideoProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const userPausedRef = useRef<boolean>(false);
    const [isIntersecting, setIsIntersecting] = useState<boolean>(false);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [isUnplayable, setIsUnplayable] = useState<boolean>(false);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsIntersecting(entry.isIntersecting);
            },
            { threshold: 0.35 },
        );
        observer.observe(video);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (isActive && isIntersecting && !userPausedRef.current && !prefersReducedMotion) {
            video.play().catch((error: unknown) => {
                console.warn("Blur demo autoplay blocked:", error);
            });
        } else {
            video.pause();
        }
    }, [isActive, isIntersecting]);

    const togglePlayback = (): void => {
        const video = videoRef.current;
        if (!video) return;
        if (video.paused) {
            userPausedRef.current = false;
            video.play().catch((error: unknown) => console.error("Blur demo playback failed:", error));
        } else {
            userPausedRef.current = true;
            video.pause();
        }
    };

    const handleLastSourceError = (): void => {
        console.error("Blur demo: no playable video source in this browser", sources);
        setIsUnplayable(true);
    };

    const actionText = isPlaying ? pauseLabel : playLabel;

    return (
        <div className="relative aspect-video w-full flex-1 bg-slate-900 min-h-[240px] lg:min-h-[260px]">
            <video
                ref={videoRef}
                poster={poster}
                muted
                loop
                playsInline
                preload="none"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                className="absolute inset-0 size-full object-cover"
            >
                {sources.map((source, index) => (
                    <source
                        key={source.src}
                        src={source.src}
                        type={source.type}
                        onError={index === sources.length - 1 ? handleLastSourceError : undefined}
                    />
                ))}
            </video>
            {!isUnplayable && (
                <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={actionText}
                    className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-950/80 px-3 py-1.5 font-mono text-[11.5px] font-semibold text-white shadow-md backdrop-blur-sm transition-colors hover:bg-zinc-900"
                >
                    {isPlaying ? <LuPause className="size-3.5" aria-hidden /> : <LuPlay className="size-3.5" aria-hidden />}
                    <span>
                        {actionText}
                        {durationLabel ? ` · ${durationLabel}` : ""}
                    </span>
                </button>
            )}
        </div>
    );
}
