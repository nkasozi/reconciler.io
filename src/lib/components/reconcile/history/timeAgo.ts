const MILLISECONDS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = MINUTES_PER_HOUR * 24;
const MINUTES_PER_WEEK = MINUTES_PER_DAY * 7;

export function describeTimeAgo(pastTime: number, currentTime: number): string {
	const elapsedMinutes = Math.floor((currentTime - pastTime) / MILLISECONDS_PER_MINUTE);

	if (elapsedMinutes < 1) return 'Just now';
	if (elapsedMinutes < MINUTES_PER_HOUR) return `${elapsedMinutes} min ago`;
	if (elapsedMinutes < MINUTES_PER_DAY) {
		return `${Math.floor(elapsedMinutes / MINUTES_PER_HOUR)} h ago`;
	}
	if (elapsedMinutes < MINUTES_PER_WEEK) {
		return `${Math.floor(elapsedMinutes / MINUTES_PER_DAY)} d ago`;
	}

	return new Date(pastTime).toLocaleDateString(undefined, {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	});
}
