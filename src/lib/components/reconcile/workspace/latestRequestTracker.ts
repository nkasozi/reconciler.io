export type IsStillLatest = () => boolean;

/**
 * Answers can come back out of order while someone drags links around quickly.
 * Each new request for a key makes the earlier ones out of date.
 */
export function createLatestRequestTracker(): { begin: (key: string) => IsStillLatest } {
	const latestRequestNumberByKey = new Map<string, number>();

	function begin(key: string): IsStillLatest {
		const requestNumber = (latestRequestNumberByKey.get(key) ?? 0) + 1;
		latestRequestNumberByKey.set(key, requestNumber);
		return () => latestRequestNumberByKey.get(key) === requestNumber;
	}

	return { begin };
}
