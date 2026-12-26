export type DateOrder = 'day_first' | 'month_first';

export type ParsedDate =
	| { isValidDate: true; isoDate: string; dayNumber: number }
	| { isValidDate: false };

const MONTH_NAME_TO_NUMBER: Record<string, number> = {
	jan: 1,
	feb: 2,
	mar: 3,
	apr: 4,
	may: 5,
	jun: 6,
	jul: 7,
	aug: 8,
	sep: 9,
	sept: 9,
	oct: 10,
	nov: 11,
	dec: 12
};
const MILLISECONDS_PER_DAY = 86_400_000;
const MONTHS_PER_YEAR = 12;
const LONGEST_MONTH_IN_DAYS = 31;

// Years outside this range are almost always reference numbers that happen to look like dates.
const EARLIEST_YEAR = 1900;
const LATEST_YEAR = 2200;
// "70" to "99" mean 1970 to 1999; "00" to "69" mean 2000 to 2069.
const FIRST_TWO_DIGIT_YEAR_IN_1900S = 70;

// Excel counts days from 1900, this many before 1 January 1970.
const EXCEL_EPOCH_OFFSET_IN_DAYS = 25569;
// Roughly 1954 to 2119. Numbers outside this range are quantities or amounts, not dates.
const LOWEST_PLAUSIBLE_EXCEL_SERIAL = 20_000;
const HIGHEST_PLAUSIBLE_EXCEL_SERIAL = 80_000;

const YEAR_FIRST_PATTERN = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/;
const NUMERIC_DAY_MONTH_YEAR_PATTERN = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})(?:[T\s].*)?$/;
const COMPACT_YYYYMMDD_PATTERN = /^(\d{4})(\d{2})(\d{2})(?:\d{0,6})(?:\.\d+)?(?:\[.*\])?$/;
const DAY_MONTHNAME_YEAR_PATTERN =
	/^(\d{1,2})(?:st|nd|rd|th)?[\s\-/.]+([a-z]{3,9})[\s\-/.,]+(\d{4}|\d{2})(?!\d)/i;
const MONTHNAME_DAY_YEAR_PATTERN =
	/^([a-z]{3,9})[\s\-/.]+(\d{1,2})(?:st|nd|rd|th)?[\s,\-/.]+(\d{4}|\d{2})(?!\d)/i;

export function parseFlexibleDate(
	rawValue: unknown,
	dateOrder: DateOrder = 'day_first'
): ParsedDate {
	if (rawValue instanceof Date) return buildParsedDateFromDateObject(rawValue);
	const textValue = rawValue == null ? '' : String(rawValue).trim();
	if (textValue === '') return { isValidDate: false };

	const yearFirstMatch = textValue.match(YEAR_FIRST_PATTERN);
	if (yearFirstMatch) return buildParsedDateFromYearFirstMatch(yearFirstMatch);

	const numericMatch = textValue.match(NUMERIC_DAY_MONTH_YEAR_PATTERN);
	if (numericMatch) return parseNumericDayMonthYear(numericMatch, dateOrder);

	const compactMatch = textValue.match(COMPACT_YYYYMMDD_PATTERN);
	if (compactMatch) return buildParsedDateFromYearFirstMatch(compactMatch);

	const dayMonthNameMatch = textValue.match(DAY_MONTHNAME_YEAR_PATTERN);
	if (dayMonthNameMatch) {
		const [, dayText, monthNameText, yearText] = dayMonthNameMatch;
		return buildParsedDateFromMonthName(monthNameText, Number(dayText), yearText);
	}

	const monthNameDayMatch = textValue.match(MONTHNAME_DAY_YEAR_PATTERN);
	if (monthNameDayMatch) {
		const [, monthNameText, dayText, yearText] = monthNameDayMatch;
		return buildParsedDateFromMonthName(monthNameText, Number(dayText), yearText);
	}

	return { isValidDate: false };
}

export function convertExcelSerialToDate(excelSerialNumber: number): ParsedDate {
	const isPlausibleSerial =
		excelSerialNumber > LOWEST_PLAUSIBLE_EXCEL_SERIAL &&
		excelSerialNumber < HIGHEST_PLAUSIBLE_EXCEL_SERIAL;
	if (!isPlausibleSerial) return { isValidDate: false };

	const millisecondsSinceEpoch =
		(Math.floor(excelSerialNumber) - EXCEL_EPOCH_OFFSET_IN_DAYS) * MILLISECONDS_PER_DAY;
	return buildParsedDateFromDateObject(new Date(millisecondsSinceEpoch));
}

/** Only dates with a number above 12 reveal the order; the rest could be read either way. */
export function detectDateOrderFromSamples(sampleValues: string[]): DateOrder | 'ambiguous' {
	let dayFirstEvidenceCount = 0;
	let monthFirstEvidenceCount = 0;

	for (const sampleValue of sampleValues) {
		const numericMatch = String(sampleValue ?? '')
			.trim()
			.match(NUMERIC_DAY_MONTH_YEAR_PATTERN);
		if (!numericMatch) continue;

		const canFirstBeMonth = Number(numericMatch[1]) <= MONTHS_PER_YEAR;
		const canSecondBeMonth = Number(numericMatch[2]) <= MONTHS_PER_YEAR;
		if (!canFirstBeMonth && canSecondBeMonth) dayFirstEvidenceCount++;
		if (canFirstBeMonth && !canSecondBeMonth) monthFirstEvidenceCount++;
	}

	if (dayFirstEvidenceCount > monthFirstEvidenceCount) return 'day_first';
	if (monthFirstEvidenceCount > dayFirstEvidenceCount) return 'month_first';
	return 'ambiguous';
}

function buildParsedDateFromYearFirstMatch(yearFirstMatch: RegExpMatchArray): ParsedDate {
	const [, yearText, monthText, dayText] = yearFirstMatch;
	return buildParsedDate(Number(yearText), Number(monthText), Number(dayText));
}

function parseNumericDayMonthYear(
	numericMatch: RegExpMatchArray,
	dateOrder: DateOrder
): ParsedDate {
	const firstNumber = Number(numericMatch[1]);
	const secondNumber = Number(numericMatch[2]);
	const fullYear = expandTwoDigitYear(numericMatch[3]);

	const mustBeDayFirst = firstNumber > MONTHS_PER_YEAR;
	const mustBeMonthFirst = secondNumber > MONTHS_PER_YEAR;
	const isDayFirst = mustBeDayFirst || (!mustBeMonthFirst && dateOrder === 'day_first');

	return isDayFirst
		? buildParsedDate(fullYear, secondNumber, firstNumber)
		: buildParsedDate(fullYear, firstNumber, secondNumber);
}

function buildParsedDateFromMonthName(
	monthNameText: string,
	dayOfMonth: number,
	yearText: string
): ParsedDate {
	// Four letters are tried first because "Sept" is a common abbreviation.
	const monthNumber =
		MONTH_NAME_TO_NUMBER[monthNameText.slice(0, 4).toLowerCase()] ??
		MONTH_NAME_TO_NUMBER[monthNameText.slice(0, 3).toLowerCase()];
	if (!monthNumber) return { isValidDate: false };

	return buildParsedDate(expandTwoDigitYear(yearText), monthNumber, dayOfMonth);
}

function expandTwoDigitYear(yearText: string): number {
	const yearNumber = Number(yearText);
	if (yearText.length === 4) return yearNumber;

	return yearNumber >= FIRST_TWO_DIGIT_YEAR_IN_1900S ? 1900 + yearNumber : 2000 + yearNumber;
}

function buildParsedDateFromDateObject(dateObject: Date): ParsedDate {
	if (Number.isNaN(dateObject.getTime())) return { isValidDate: false };
	return buildParsedDate(
		dateObject.getUTCFullYear(),
		dateObject.getUTCMonth() + 1,
		dateObject.getUTCDate()
	);
}

function buildParsedDate(fullYear: number, monthNumber: number, dayOfMonth: number): ParsedDate {
	const isYearPlausible = fullYear >= EARLIEST_YEAR && fullYear <= LATEST_YEAR;
	const isMonthInRange = monthNumber >= 1 && monthNumber <= MONTHS_PER_YEAR;
	const isDayInRange = dayOfMonth >= 1 && dayOfMonth <= LONGEST_MONTH_IN_DAYS;
	if (!isYearPlausible || !isMonthInRange || !isDayInRange) return { isValidDate: false };

	// JavaScript rolls impossible dates forward, so 31 February comes back as a day in March.
	const utcMilliseconds = Date.UTC(fullYear, monthNumber - 1, dayOfMonth);
	const isRealCalendarDay = new Date(utcMilliseconds).getUTCDate() === dayOfMonth;
	if (!isRealCalendarDay) return { isValidDate: false };

	const monthText = String(monthNumber).padStart(2, '0');
	const dayText = String(dayOfMonth).padStart(2, '0');

	return {
		isValidDate: true,
		isoDate: `${fullYear}-${monthText}-${dayText}`,
		dayNumber: Math.round(utcMilliseconds / MILLISECONDS_PER_DAY)
	};
}
