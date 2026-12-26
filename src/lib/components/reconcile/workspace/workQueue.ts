export type WorkQueueEvents = {
	onStarted: (busyMessage: string) => boolean;
	onFailed: (error: unknown) => boolean;
	onFinished: () => boolean;
};

export type WorkQueue = {
	doInOrder: (busyMessage: string, work: () => Promise<boolean>) => Promise<boolean>;
};

/**
 * Runs one piece of work at a time. Dropping two files quickly must not let the second
 * change the workspace while the first is still halfway through.
 */
export function createWorkQueue({ onStarted, onFailed, onFinished }: WorkQueueEvents): WorkQueue {
	let latestWork: Promise<unknown> = Promise.resolve();

	function doInOrder(busyMessage: string, work: () => Promise<boolean>): Promise<boolean> {
		const queuedWork = latestWork.then(async () => {
			console.log(`[workQueue] Starting: ${busyMessage}`);
			onStarted(busyMessage);

			try {
				return await work();
			} catch (error) {
				console.error(`[workQueue] Failed: ${busyMessage}`, error);
				onFailed(error);
				return false;
			} finally {
				onFinished();
			}
		});

		latestWork = queuedWork;
		return queuedWork;
	}

	return { doInOrder };
}
