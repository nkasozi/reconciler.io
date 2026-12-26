import type { ResultFieldLine, ResultItem } from '$lib/engine/results/resultItems';

export function describeVerdict(fieldLine: ResultFieldLine): string {
	if (!fieldLine.isMatch) return fieldLine.differenceText || 'Different';

	const isIdentical = fieldLine.leftValue === fieldLine.rightValue;
	return isIdentical ? '✓ agrees' : '✓ close enough';
}

export function isOnBothSides({ leftRowNumber, rightRowNumber }: ResultItem): boolean {
	return leftRowNumber !== null && rightRowNumber !== null;
}

/** The field lines already show what is different, so repeating it adds nothing. */
export function shouldShowBadge(resultItem: ResultItem): boolean {
	const saysOnlyDifferent = resultItem.badgeText.startsWith('Different');
	return !isOnBothSides(resultItem) || !saysOnlyDifferent;
}

export function describeRowNumber(label: string, rowNumber: number | null): string {
	return rowNumber ? `${label} row ${rowNumber}` : '';
}
