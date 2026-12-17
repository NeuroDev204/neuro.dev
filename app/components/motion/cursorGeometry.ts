export type CursorMode = "default" | "snap" | "reticle" | "text";

export interface CursorTargetSnapshot {
    mode: CursorMode;
    x: number;
    y: number;
    width: number;
    height: number;
    borderRadius: number;
    rotate: number;
}

export function computeSnapTarget(
    rect: { left: number; top: number; width: number; height: number; borderRadius: number },
    pointer: { x: number; y: number },
    isCompact: boolean,
): CursorTargetSnapshot | null {
    if (rect.width <= 0 || rect.height <= 0 || rect.width > 380 || rect.height > 165) {
        return null;
    }

    const padX = isCompact ? 4 : 9;
    const padY = isCompact ? 4 : 5;
    const width = rect.width + padX * 2;
    const height = rect.height + padY * 2;
    const isPill = rect.borderRadius >= Math.min(rect.width, rect.height) / 2 - 1;
    const borderRadius = isPill ? Math.min(width, height) / 2 : rect.borderRadius + (isCompact ? 3 : 0);

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const pullX = Math.max(-5, Math.min(5, (pointer.x - cx) * 0.12));
    const pullY = Math.max(-5, Math.min(5, (pointer.y - cy) * 0.12));

    return {
        mode: "snap",
        x: cx + pullX,
        y: cy + pullY,
        width,
        height,
        borderRadius,
        rotate: 0,
    };
}

export function computeLabelPlacement(
    pointer: { x: number; y: number },
    viewport: { width: number; height: number },
): { flipLeft: boolean; flipTop: boolean } {
    return {
        flipLeft: pointer.x > viewport.width - 210,
        flipTop: pointer.y > viewport.height - 64,
    };
}
