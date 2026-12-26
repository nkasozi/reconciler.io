/** One thing that moves with the scroll. Measuring and showing are separate so they can be batched. */
export type ScrollFollower = {
	measure: () => void;
	/** Returns true once it has caught up with the scroll and needs no more frames. */
	advance: (elapsedMilliseconds: number) => boolean;
};

const TYPICAL_FRAME_IN_MILLISECONDS = 16;

const followers = new Set<ScrollFollower>();
let pendingFrame: number | null = null;
let previousFrameTime: number | null = null;

/**
 * Everything is measured before anything is changed. Measuring after a change makes the browser
 * work out the page's styles again, and doing that once per follower is what makes scrolling drag.
 */
function runFrame(frameTime: number): void {
	const elapsedMilliseconds =
		previousFrameTime === null ? TYPICAL_FRAME_IN_MILLISECONDS : frameTime - previousFrameTime;

	for (const follower of followers) follower.measure();

	let hasEveryoneSettled = true;
	for (const follower of followers) {
		const hasSettled = follower.advance(elapsedMilliseconds);
		hasEveryoneSettled = hasEveryoneSettled && hasSettled;
	}

	previousFrameTime = hasEveryoneSettled ? null : frameTime;
	pendingFrame = hasEveryoneSettled ? null : requestAnimationFrame(runFrame);
}

function requestFrame(): void {
	if (pendingFrame !== null) return;
	pendingFrame = requestAnimationFrame(runFrame);
}

function startListening(): void {
	window.addEventListener('scroll', requestFrame, { passive: true });
	window.addEventListener('resize', requestFrame);
}

function stopListening(): void {
	window.removeEventListener('scroll', requestFrame);
	window.removeEventListener('resize', requestFrame);
	if (pendingFrame !== null) cancelAnimationFrame(pendingFrame);
	pendingFrame = null;
	previousFrameTime = null;
}

/** Returns the function that stops following. */
export function followScroll(follower: ScrollFollower): () => void {
	if (followers.size === 0) startListening();
	followers.add(follower);

	return () => {
		followers.delete(follower);
		if (followers.size === 0) stopListening();
	};
}
