export type WorkTimeout = {
	timeoutInMilliseconds: number;
	timeoutMessage: string;
	onTimeout: () => void;
};

/** Settles with the pending work, or rejects with the timeout message if it takes too long. */
export function rejectAfterTimeout<ResultType>(
	pendingWork: Promise<ResultType>,
	{ timeoutInMilliseconds, timeoutMessage, onTimeout }: WorkTimeout
): Promise<ResultType> {
	return new Promise((resolveWork, rejectWork) => {
		const timeoutTimer = setTimeout(() => {
			console.log(`[workTimeout] Timed out after ${timeoutInMilliseconds}ms`);
			onTimeout();
			rejectWork(new Error(timeoutMessage));
		}, timeoutInMilliseconds);

		pendingWork.then(resolveWork, rejectWork).finally(() => clearTimeout(timeoutTimer));
	});
}
