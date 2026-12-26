import type { ActionReturn } from 'svelte/action';
import { followScroll } from './scrollFrames';
import { easeTowards, measureScrollProgress, type ScrollRange } from './scrollMeasurement';

export type ScrollProgressOptions = ScrollRange & {
	onProgress?: (progress: number) => void;
};

/**
 * Keeps the CSS variable --progress on an element in step with the scroll position, softening the
 * jumps of a mouse wheel. Nothing is written while the value stays the same.
 */
export function scrollProgress(node: HTMLElement, options: ScrollProgressOptions): ActionReturn {
	let targetProgress = 0;
	let shownProgress = 0;

	function measure(): void {
		const { top, height } = node.getBoundingClientRect();
		targetProgress = measureScrollProgress(
			{ top, height, viewportHeight: window.innerHeight },
			options
		);
	}

	function showProgress(): void {
		node.style.setProperty('--progress', shownProgress.toFixed(4));
		options.onProgress?.(shownProgress);
	}

	function advance(elapsedMilliseconds: number): boolean {
		if (shownProgress === targetProgress) return true;

		shownProgress = easeTowards(shownProgress, targetProgress, elapsedMilliseconds);
		showProgress();
		return shownProgress === targetProgress;
	}

	measure();
	shownProgress = targetProgress;
	showProgress();

	return { destroy: followScroll({ measure, advance }) };
}
