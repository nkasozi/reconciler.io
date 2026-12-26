import { describe, expect, it } from 'vitest';
import { createWorkQueue } from './workQueue';

function createRecordingQueue(): { events: string[]; queue: ReturnType<typeof createWorkQueue> } {
	const events: string[] = [];
	const record = (event: string): boolean => events.push(event) > 0;

	const queue = createWorkQueue({
		onStarted: (busyMessage) => record(`start ${busyMessage}`),
		onFailed: (error) => record(`failed ${String(error)}`),
		onFinished: () => record('finished')
	});
	return { events, queue };
}

describe('work queue', () => {
	it('finishes one piece of work before starting the next', async () => {
		const { events, queue } = createRecordingQueue();

		const slowWork = queue.doInOrder('slow', async () => {
			await new Promise((resolve) => setTimeout(resolve, 5));
			return true;
		});
		const quickWork = queue.doInOrder('quick', async () => true);
		await Promise.all([slowWork, quickWork]);

		expect(events).toEqual(['start slow', 'finished', 'start quick', 'finished']);
	});

	it('reports a failure and carries on with later work', async () => {
		const { events, queue } = createRecordingQueue();

		const brokenWork = queue.doInOrder('broken', () => Promise.reject('no luck'));
		const laterWork = queue.doInOrder('later', async () => true);

		expect(await brokenWork).toBe(false);
		expect(await laterWork).toBe(true);
		expect(events).toContain('failed no luck');
	});
});
