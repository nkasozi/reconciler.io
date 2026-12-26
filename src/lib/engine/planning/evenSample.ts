// Enough rows to judge how two files relate, without reading every row of a very large one.
export const MAXIMUM_RIGHT_ROWS_TO_INDEX = 50_000;
export const MAXIMUM_LEFT_ROWS_TO_PROBE = 3_000;

/** Spreads the sample over the whole list, because the start of a file is often unusual. */
export function sampleEvenly<Item>(items: Item[], maximumSampleSize: number): Item[] {
	if (items.length <= maximumSampleSize) return items;

	const stepSize = items.length / maximumSampleSize;
	return Array.from(
		{ length: maximumSampleSize },
		(_, sampleIndex) => items[Math.floor(sampleIndex * stepSize)]
	);
}
