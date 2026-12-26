import type { ActionReturn } from 'svelte/action';
import { prefersReducedMotion } from 'svelte/motion';

/**
 * Sets --pointer-x and --pointer-y on an element, from -1 to 1 with 0 in the middle.
 * Touch is ignored: a finger scrolls the page, it does not hover.
 */
export function trackPointer(node: HTMLElement): ActionReturn {
	function placePointer(pointerX: number, pointerY: number): void {
		node.style.setProperty('--pointer-x', pointerX.toFixed(3));
		node.style.setProperty('--pointer-y', pointerY.toFixed(3));
	}

	function followPointer(pointerEvent: PointerEvent): void {
		const shouldIgnore = pointerEvent.pointerType === 'touch' || prefersReducedMotion.current;
		if (shouldIgnore) return;

		const { left, top, width, height } = node.getBoundingClientRect();
		placePointer(
			((pointerEvent.clientX - left) / width) * 2 - 1,
			((pointerEvent.clientY - top) / height) * 2 - 1
		);
	}

	function centrePointer(): void {
		placePointer(0, 0);
	}

	node.addEventListener('pointermove', followPointer);
	node.addEventListener('pointerleave', centrePointer);

	return {
		destroy() {
			node.removeEventListener('pointermove', followPointer);
			node.removeEventListener('pointerleave', centrePointer);
		}
	};
}
