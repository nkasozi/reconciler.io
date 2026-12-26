export type ParsedAmount = { isValidAmount: true; amountValue: number } | { isValidAmount: false };

type DecimalSeparator = '.' | ',' | 'none';
type SignedNumericBody = { isNegative: boolean; numericBody: string };

const CURRENCY_SYMBOLS_AND_CODES_PATTERN =
	/[$€£¥₹₦₵₱₩₪₫฿₴₸₺₼₽]|\b(?:USD|EUR|GBP|UGX|KES|TZS|RWF|NGN|GHS|ZAR|INR|JPY|CNY|CAD|AUD|NZD|CHF|AED|SAR|ZMW|MWK|ETB|XOF|XAF)\b|\b(?:Ksh|KSh|KES|USh|Ush|Shs?)(?=[\s\d.])|\bR(?=\s)/g;
const CREDIT_SUFFIX_PATTERN = /\s*(?:CR|Cr|cr)\.?$/;
const DEBIT_SUFFIX_PATTERN = /\s*(?:DR|Dr|dr)\.?$/;
const DIGITS_SEPARATORS_AND_SIGN_PATTERN = /^[+-]?[\d.,'\s]*\d[\d.,'\s]*$/;
const PLAIN_NUMBER_PATTERN = /^\d*\.?\d+$|^\d+\.$/;
const EMPTY_AMOUNT_TEXTS = new Set(['', '-', '—']);
const DIGITS_IN_THOUSANDS_GROUP = 3;
const CENTS_PER_UNIT = 100;

// Shared because building a number format for every cell is slow on large files.
const DISPLAY_AMOUNT_FORMAT = new Intl.NumberFormat(undefined, {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
});

export function parseAccountingAmount(rawValue: unknown): ParsedAmount {
	if (typeof rawValue === 'number') {
		return Number.isFinite(rawValue)
			? { isValidAmount: true, amountValue: rawValue }
			: { isValidAmount: false };
	}
	const textValue = rawValue == null ? '' : String(rawValue).trim();
	if (EMPTY_AMOUNT_TEXTS.has(textValue)) return { isValidAmount: false };

	const { isNegative, numericBody } = extractSignAndNumericBody(textValue);
	if (!DIGITS_SEPARATORS_AND_SIGN_PATTERN.test(numericBody)) return { isValidAmount: false };

	const unsignedAmount = convertNumericBodyToNumber(numericBody);
	if (unsignedAmount === null) return { isValidAmount: false };

	return {
		isValidAmount: true,
		amountValue: isNegative ? -unsignedAmount : unsignedAmount
	};
}

export function isAccountingAmount(rawValue: unknown): boolean {
	return parseAccountingAmount(rawValue).isValidAmount;
}

/** Accountants mark negatives in several ways, and two markers together cancel out. */
function extractSignAndNumericBody(textValue: string): SignedNumericBody {
	let workingText = textValue.replace(CURRENCY_SYMBOLS_AND_CODES_PATTERN, '').trim();
	let negativeMarkerCount = 0;

	const isWrappedInParentheses = /^\(.*\)$/.test(workingText);
	if (isWrappedInParentheses) {
		negativeMarkerCount++;
		workingText = workingText.slice(1, -1).trim();
	}

	if (CREDIT_SUFFIX_PATTERN.test(workingText)) {
		negativeMarkerCount++;
		workingText = workingText.replace(CREDIT_SUFFIX_PATTERN, '');
	}

	workingText = workingText.replace(DEBIT_SUFFIX_PATTERN, '').trim();

	if (workingText.endsWith('-')) {
		negativeMarkerCount++;
		workingText = workingText.slice(0, -1).trim();
	}

	if (workingText.startsWith('-')) {
		negativeMarkerCount++;
		workingText = workingText.slice(1).trim();
	}

	if (workingText.startsWith('+')) workingText = workingText.slice(1).trim();

	// Removing a sign can expose a currency code that the first pass could not see, as in "-R 5".
	workingText = workingText.replace(CURRENCY_SYMBOLS_AND_CODES_PATTERN, '').trim();

	return { isNegative: negativeMarkerCount % 2 === 1, numericBody: workingText };
}

function convertNumericBodyToNumber(numericBody: string): number | null {
	const compactBody = numericBody.replace(/[\s']/g, '');
	const decimalSeparator = detectDecimalSeparator(compactBody);
	const normalizedBody = removeGroupingSeparators(compactBody, decimalSeparator);
	if (!PLAIN_NUMBER_PATTERN.test(normalizedBody)) return null;

	const parsedNumber = Number(normalizedBody);
	return Number.isFinite(parsedNumber) ? parsedNumber : null;
}

function removeGroupingSeparators(compactBody: string, decimalSeparator: DecimalSeparator): string {
	switch (decimalSeparator) {
		case ',':
			return compactBody.replace(/\./g, '').replace(',', '.');
		case '.':
			return compactBody.replace(/,/g, '');
		case 'none':
			return compactBody.replace(/[.,]/g, '');
	}
}

function detectDecimalSeparator(compactBody: string): DecimalSeparator {
	const lastDotIndex = compactBody.lastIndexOf('.');
	const lastCommaIndex = compactBody.lastIndexOf(',');
	const hasDot = lastDotIndex !== -1;
	const hasComma = lastCommaIndex !== -1;

	// With both present, the one furthest right is the decimal separator: 1.234,56 or 1,234.56.
	if (hasDot && hasComma) return lastCommaIndex > lastDotIndex ? ',' : '.';

	if (hasComma) {
		// "1,234" is far more often one thousand two hundred than one point two three four.
		const isOnlyComma = compactBody.indexOf(',') === lastCommaIndex;
		const digitsAfterComma = compactBody.length - lastCommaIndex - 1;
		const isDecimalComma = isOnlyComma && digitsAfterComma !== DIGITS_IN_THOUSANDS_GROUP;
		return isDecimalComma ? ',' : 'none';
	}

	const isOnlyDot = hasDot && compactBody.indexOf('.') === lastDotIndex;
	return isOnlyDot ? '.' : 'none';
}

/** The epsilon nudges values such as 1.005, stored slightly low, to round up as people expect. */
export function roundToCents(amountValue: number): number {
	return Math.round((amountValue + Number.EPSILON) * CENTS_PER_UNIT) / CENTS_PER_UNIT;
}

/** Whole cents compare and add up exactly, unlike decimal amounts. */
export function convertToCents(amountValue: number): number {
	return Math.round(amountValue * CENTS_PER_UNIT);
}

export function formatAmountForDisplay(amountValue: number): string {
	return DISPLAY_AMOUNT_FORMAT.format(amountValue);
}
