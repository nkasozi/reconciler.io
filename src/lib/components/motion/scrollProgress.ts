import type { ActionReturn } from 'svelte/action';
import { prefersReducedMotion } from 'svelte/motion';
import { easeTowards, measureScrollProgress, type ScrollRange } from './scrollMeasurement';

export type ScrollProgressOptions = ScrollRange & {
	onProgress?: (progress: number) => void;
};

const TYPICAL_FRAME_IN_MILLISECONDS = 16;

/**
 * Keeps the CSS variable --progress on an element in step with the scroll position, gliding
 * rather than jumping. Frames are only requested while the value is still catching up.
 */
export function scrollProgress(node: HTMLElement, options: ScrollProgressOptions): ActionReturn {
	let shownProgress = readTargetProgress();
	let pendingFrame: number | null = null;
	let previousFrameTime: number | null = null;

	function readTargetProgress(): number {
		const { top, height } = node.getBoundingClientRect();
		return measureScrollProgress({ top, height, viewportHeight: window.innerHeight }, options);
	}

	function showProgress(): void {
		node.style.setProperty('--progress', shownProgress.toFixed(4));
		options.onProgress?.(shownProgress);
	}

	function advance(frameTime: number): void {
		const elapsedMilliseconds =
			previousFrameTime === null ? TYPICAL_FRAME_IN_MILLISECONDS : frameTime - previousFrameTime;
		const targetProgress = readTargetProgress();
		shownProgress = prefersReducedMotion.current
			? targetProgress
			: easeTowards(shownProgress, targetProgress, elapsedMilliseconds);
		showProgress();

		const hasSettled = shownProgress === targetProgress;
		previousFrameTime = hasSettled ? null : frameTime;
		pendingFrame = hasSettled ? null : requestAnimationFrame(advance);
	}

	function requestUpdate(): void {
		if (pendingFrame !== null) return;
		pendingFrame = requestAnimationFrame(advance);
	}

	showProgress();
	window.addEventListener('scroll', requestUpdate, { passive: true });
	window.addEventListener('resize', requestUpdate);

	return {
		destroy() {
			window.removeEventListener('scroll', requestUpdate);
			window.removeEventListener('resize', requestUpdate);
			if (pendingFrame !== null) cancelAnimationFrame(pendingFrame);
		}
	};
}
