import { isAccountingAmount } from '$lib/engine/amountParser';

const DIGITS_AND_LOOKALIKES_PATTERN = /^[\d,.\s()\-+OoIlSB]+$/;
const SPACE_BEFORE_THOUSANDS_GROUP_PATTERN = /\s+(?=\d{3}\b)/g;

/** Repairs amounts such as "l85,4OO.00", leaving anything that is not clearly a number alone. */
export function fixCommonOcrDigitMistakes(cellText: string): string {
	const trimmedText = cellText.trim();
	const isMadeOfDigitLookalikes =
		DIGITS_AND_LOOKALIKES_PATTERN.test(trimmedText) && /\d/.test(trimmedText);
	if (!isMadeOfDigitLookalikes) return cellText;

	const correctedText = trimmedText
		.replace(/[Oo]/g, '0')
		.replace(/[Il]/g, '1')
		.replace(/S/g, '5')
		.replace(/B/g, '8')
		.replace(SPACE_BEFORE_THOUSANDS_GROUP_PATTERN, ',');
	return isAccountingAmount(correctedText) ? correctedText : cellText;
}
