// Edit distance grows with the product of both lengths, so very long texts are cut short.
const MAXIMUM_CHARACTERS_FOR_EDIT_DISTANCE = 200;
const WORD_SEPARATOR_PATTERN = /[^a-z0-9]+/;

/** Makes "inv-00123" equal "INV 00123", and "000123" equal "123.0" as spreadsheets often write it. */
export function normalizeReferenceForMatching(rawValue: string): string {
	const compactReference = String(rawValue ?? '')
		.trim()
		.replace(/\.0+$/, '')
		.toUpperCase()
		.replace(/[\s\-_/\\#.,:;'"()[\]]+/g, '');
	const isDigitsOnly = /^\d+$/.test(compactReference);

	return isDigitsOnly ? compactReference.replace(/^0+(?=\d)/, '') : compactReference;
}

export function normalizeTextForMatching(rawValue: string): string {
	return String(rawValue ?? '')
		.trim()
		.toLowerCase()
		.replace(/\s+/g, ' ');
}

export function normalizeHeaderName(headerName: string): string {
	return String(headerName ?? '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, ' ')
		.trim();
}

export function calculateTextSimilarityPercent(firstText: string, secondText: string): number {
	const firstNormalized = normalizeTextForMatching(firstText);
	const secondNormalized = normalizeTextForMatching(secondText);
	if (firstNormalized === secondNormalized) return 100;
	if (firstNormalized === '' || secondNormalized === '') return 0;

	const editDistanceSimilarity = calculateEditDistanceSimilarity(firstNormalized, secondNormalized);
	const sharedWordSimilarity = calculateSharedWordSimilarity(firstNormalized, secondNormalized);

	return Math.round(Math.max(editDistanceSimilarity, sharedWordSimilarity) * 100);
}

function calculateEditDistanceSimilarity(firstText: string, secondText: string): number {
	const truncatedFirst = firstText.slice(0, MAXIMUM_CHARACTERS_FOR_EDIT_DISTANCE);
	const truncatedSecond = secondText.slice(0, MAXIMUM_CHARACTERS_FOR_EDIT_DISTANCE);
	const longerLength = Math.max(truncatedFirst.length, truncatedSecond.length);
	const editDistance = calculateLevenshteinDistance(truncatedFirst, truncatedSecond);

	return (longerLength - editDistance) / longerLength;
}

function calculateSharedWordSimilarity(firstText: string, secondText: string): number {
	const firstWords = collectDistinctWords(firstText);
	const secondWords = collectDistinctWords(secondText);
	if (firstWords.size === 0 || secondWords.size === 0) return 0;

	const sharedWordCount = [...firstWords].filter((word) => secondWords.has(word)).length;
	return sharedWordCount / Math.max(firstWords.size, secondWords.size);
}

/** Single letters are skipped: initials would make unrelated descriptions look alike. */
function collectDistinctWords(normalizedText: string): Set<string> {
	return new Set(normalizedText.split(WORD_SEPARATOR_PATTERN).filter((word) => word.length > 1));
}

/** Keeps only the previous row of the usual grid, because the full grid is not needed. */
function calculateLevenshteinDistance(firstText: string, secondText: string): number {
	if (firstText === secondText) return 0;
	if (firstText.length === 0) return secondText.length;
	if (secondText.length === 0) return firstText.length;

	let previousRowCosts = Array.from(
		{ length: secondText.length + 1 },
		(_, columnIndex) => columnIndex
	);

	for (let firstIndex = 1; firstIndex <= firstText.length; firstIndex++) {
		const currentRowCosts = [firstIndex];

		for (let secondIndex = 1; secondIndex <= secondText.length; secondIndex++) {
			const substitutionCost = firstText[firstIndex - 1] === secondText[secondIndex - 1] ? 0 : 1;
			currentRowCosts[secondIndex] = Math.min(
				previousRowCosts[secondIndex] + 1,
				currentRowCosts[secondIndex - 1] + 1,
				previousRowCosts[secondIndex - 1] + substitutionCost
			);
		}

		previousRowCosts = currentRowCosts;
	}

	return previousRowCosts[secondText.length];
}
