import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export type SpreadsheetGrid = { sheetName: string; grid: string[][] };

const BYTE_ORDER_MARK_PATTERN = /^\uFEFF/;
const MAXIMUM_LOGGED_CSV_ISSUES = 3;

export function decodeTextBytes(fileBytes: ArrayBuffer): string {
	try {
		const fileText = new TextDecoder('utf-8', { fatal: true }).decode(fileBytes);
		return fileText.replace(BYTE_ORDER_MARK_PATTERN, '');
	} catch {
		console.log('[gridReaders] File is not valid UTF-8, decoding as Windows-1252');
		return new TextDecoder('windows-1252').decode(fileBytes);
	}
}

export function readDelimitedTextGrid(fileText: string): string[][] {
	const parseResult = Papa.parse<string[]>(fileText, { skipEmptyLines: 'greedy' });

	if (parseResult.errors.length > 0) {
		console.log(
			`[gridReaders] CSV parser reported ${parseResult.errors.length} recoverable issues`,
			parseResult.errors.slice(0, MAXIMUM_LOGGED_CSV_ISSUES)
		);
	}

	return parseResult.data.map((row) => row.map((cell) => String(cell ?? '')));
}

/** Reads the sheet with the most rows, since that is where a workbook keeps its data. */
export function readSpreadsheetGrid(fileBytes: ArrayBuffer): SpreadsheetGrid {
	const workbook = XLSX.read(fileBytes, {
		type: 'array',
		cellDates: false,
		cellNF: true
	});
	const sheetGrids = workbook.SheetNames.map((sheetName) => ({
		sheetName,
		grid: convertWorksheetToGrid(workbook.Sheets[sheetName])
	}));
	const largestSheet = sheetGrids.reduce(
		(largestSoFar, candidate) =>
			candidate.grid.length > largestSoFar.grid.length ? candidate : largestSoFar,
		sheetGrids[0]
	);

	console.log(
		`[gridReaders] Workbook has ${sheetGrids.length} sheets, using "${largestSheet?.sheetName}" with ${largestSheet?.grid.length} rows`
	);
	return largestSheet ?? { sheetName: '', grid: [] };
}

function convertWorksheetToGrid(worksheet: XLSX.WorkSheet): string[][] {
	const usedRange = worksheet?.['!ref'];
	if (!usedRange) return [];

	const { s: firstCell, e: lastCell } = XLSX.utils.decode_range(usedRange);
	const grid: string[][] = [];

	for (let rowNumber = firstCell.r; rowNumber <= lastCell.r; rowNumber++) {
		const gridRow: string[] = [];
		for (let columnNumber = firstCell.c; columnNumber <= lastCell.c; columnNumber++) {
			const cellAddress = XLSX.utils.encode_cell({ r: rowNumber, c: columnNumber });
			gridRow.push(convertCellToText(worksheet[cellAddress]));
		}
		grid.push(gridRow);
	}

	return grid;
}

// The one-letter cell types are SheetJS's own: number, date, boolean and error.
function convertCellToText(cell: XLSX.CellObject | undefined): string {
	const isEmptyCell = cell?.v === undefined || cell.v === null;
	if (isEmptyCell) return '';

	switch (cell.t) {
		case 'n':
			return convertNumberCellToText(cell);
		case 'd':
			return convertDateCellToText(cell);
		case 'b':
			return cell.v ? 'TRUE' : 'FALSE';
		case 'e':
			return '';
		default:
			return String(cell.w ?? cell.v).trim();
	}
}

// Excel stores a date as a day count, and only the number format says that it is a date.
function convertNumberCellToText(cell: XLSX.CellObject): string {
	const numberFormat = typeof cell.z === 'string' ? cell.z : '';
	const isDateFormatted = numberFormat !== '' && XLSX.SSF.is_date(numberFormat);
	if (!isDateFormatted) return String(cell.v);

	const dateParts = XLSX.SSF.parse_date_code(cell.v as number);
	return formatIsoDate(dateParts.y, dateParts.m, dateParts.d);
}

function convertDateCellToText(cell: XLSX.CellObject): string {
	const cellDate = cell.v as Date;
	return formatIsoDate(cellDate.getFullYear(), cellDate.getMonth() + 1, cellDate.getDate());
}

function formatIsoDate(year: number, month: number, day: number): string {
	return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
