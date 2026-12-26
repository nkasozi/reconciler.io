import type { ActionReturn } from 'svelte/action';

type VisibilityOptions = {
	/** Share of the element that must be on screen, from 0 to 1. */
	visibleShare?: number;
	onVisibilityChanged: (isVisible: boolean) => void;
};

/** Reports when an element comes on or off screen, so nothing animates where nobody can see it. */
export function watchVisibility(node: HTMLElement, options: VisibilityOptions): ActionReturn {
	const observer = new IntersectionObserver(
		(entries) => options.onVisibilityChanged(entries[entries.length - 1].isIntersecting),
		{ threshold: options.visibleShare ?? 0 }
	);
	observer.observe(node);

	return { destroy: () => observer.disconnect() };
}
