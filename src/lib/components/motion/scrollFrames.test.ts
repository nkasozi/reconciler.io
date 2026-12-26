import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { followScroll, type ScrollFollower } from './scrollFrames';

let pageEvents: EventTarget;
let waitingFrames: FrameRequestCallback[];

function runNextFrame(frameTime: number): void {
	const framesToRun = waitingFrames;
	waitingFrames = [];
	framesToRun.forEach((frame) => frame(frameTime));
}

function buildFollower(name: string, steps: string[], framesNeeded = 1): ScrollFollower {
	let framesShown = 0;
	return {
		measure: () => void steps.push(`measure ${name}`),
		advance: () => {
			steps.push(`advance ${name}`);
			framesShown += 1;
			return framesShown >= framesNeeded;
		}
	};
}

beforeEach(() => {
	pageEvents = new EventTarget();
	waitingFrames = [];
	vi.stubGlobal('window', pageEvents);
	vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) =>
		waitingFrames.push(frame)
	);
	vi.stubGlobal('cancelAnimationFrame', () => (waitingFrames = []));
});

afterEach(() => vi.unstubAllGlobals());

describe('followScroll', () => {
	it('measures every follower before changing any, in one frame for many scroll events', () => {
		const steps: string[] = [];
		const stopFirst = followScroll(buildFollower('first', steps));
		const stopSecond = followScroll(buildFollower('second', steps));

		pageEvents.dispatchEvent(new Event('scroll'));
		pageEvents.dispatchEvent(new Event('scroll'));
		runNextFrame(0);

		expect(steps).toEqual(['measure first', 'measure second', 'advance first', 'advance second']);
		stopFirst();
		stopSecond();
	});

	it('keeps asking for frames only until everyone has settled', () => {
		const stopFollowing = followScroll(buildFollower('slow', [], 2));

		pageEvents.dispatchEvent(new Event('scroll'));
		runNextFrame(0);
		expect(waitingFrames).toHaveLength(1);
		runNextFrame(16);
		expect(waitingFrames).toHaveLength(0);
		stopFollowing();
	});

	it('drops the waiting frame and stops listening when the last follower leaves', () => {
		const stopFollowing = followScroll(buildFollower('only', []));

		pageEvents.dispatchEvent(new Event('scroll'));
		stopFollowing();
		expect(waitingFrames).toHaveLength(0);

		pageEvents.dispatchEvent(new Event('scroll'));
		expect(waitingFrames).toHaveLength(0);
	});
});
