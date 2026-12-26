import { detectAccountingSystem } from '$lib/engine/accountingSystems';
import { profileColumns } from '$lib/engine/columnRoles';
import { detectDateOrderFromSamples, type DateOrder } from '$lib/engine/dateParser';
import { convertGridToTable } from '$lib/engine/headerDetection';
import type { DataTable } from '$lib/engine/types';
import type { FileInput, TableFileReader } from '$lib/ports/tableFileReader';
import { detectFileFormat, type FileFormat } from './fileFormat';
import { decodeTextBytes, readDelimitedTextGrid, readSpreadsheetGrid } from './gridReaders';
import { readOfxStatement, readQifStatement, type HeaderAndRows } from './statementFormatReaders';

type FileContents = {
	headerAndRows: HeaderAndRows;
	sheetName: string | null;
	skippedRowCount: number;
};

const ROWS_TO_PROFILE_FOR_DATE_COLUMNS = 500;
const ROWS_TO_SAMPLE_FOR_DATE_ORDER = 5000;

export const readAnyFile: TableFileReader = (
	fileInput: FileInput,
	fallbackDateOrder: DateOrder
): DataTable => {
	const fileFormat = detectFileFormat(fileInput);
	console.log(`[readAnyFile] Reading "${fileInput.fileName}" as ${fileFormat}`);

	const { headerAndRows, sheetName, skippedRowCount } = readFileContents(fileInput, fileFormat);
	if (headerAndRows.rows.length === 0) {
		throw new Error(
			`We couldn't find any rows of data in "${fileInput.fileName}". Is it the right file?`
		);
	}

	const detectedSystem = detectAccountingSystem(headerAndRows.columnNames);
	const preferredDateOrder = detectedSystem?.preferredDateOrder ?? null;
	const isBankStatementFormat = fileFormat === 'ofx' || fileFormat === 'qif';

	return {
		fileName: fileInput.fileName,
		sheetName,
		columnNames: headerAndRows.columnNames,
		rows: headerAndRows.rows,
		skippedRowCount,
		detectedSystemName: isBankStatementFormat
			? 'Bank statement'
			: (detectedSystem?.systemName ?? null),
		dateOrder: decideDateOrder(headerAndRows, preferredDateOrder, fallbackDateOrder)
	};
};

function readFileContents(fileInput: FileInput, fileFormat: FileFormat): FileContents {
	switch (fileFormat) {
		case 'ofx':
			return readStatement(fileInput, readOfxStatement);
		case 'qif':
			return readStatement(fileInput, readQifStatement);
		case 'spreadsheet': {
			const { sheetName, grid } = readSpreadsheetGrid(fileInput.fileBytes);
			return cleanGrid(grid, sheetName);
		}
		case 'delimited_text':
			return cleanGrid(readDelimitedTextGrid(decodeTextBytes(fileInput.fileBytes)), null);
	}
}

function readStatement(
	fileInput: FileInput,
	readStatementText: (fileText: string) => HeaderAndRows
): FileContents {
	return {
		headerAndRows: readStatementText(decodeTextBytes(fileInput.fileBytes)),
		sheetName: null,
		skippedRowCount: 0
	};
}

function cleanGrid(grid: string[][], sheetName: string | null): FileContents {
	const cleanedGrid = convertGridToTable(grid);
	return {
		headerAndRows: cleanedGrid,
		sheetName,
		skippedRowCount: cleanedGrid.skippedRowCount
	};
}

function decideDateOrder(
	headerAndRows: HeaderAndRows,
	systemPreferredDateOrder: DateOrder | null,
	fallbackDateOrder: DateOrder
): DateOrder {
	const detectedDateOrder = detectDateOrderFromSamples(sampleDateValues(headerAndRows));
	console.log(
		`[readAnyFile] Date order from data: ${detectedDateOrder}, system preference: ${systemPreferredDateOrder}, fallback: ${fallbackDateOrder}`
	);
	return detectedDateOrder === 'ambiguous'
		? (systemPreferredDateOrder ?? fallbackDateOrder)
		: detectedDateOrder;
}

function sampleDateValues({ columnNames, rows }: HeaderAndRows): string[] {
	const dateColumnIndexes = profileColumns(columnNames, rows, ROWS_TO_PROFILE_FOR_DATE_COLUMNS)
		.filter((columnProfile) => columnProfile.effectiveRole === 'date')
		.map((columnProfile) => columnProfile.columnIndex);
	return rows
		.slice(0, ROWS_TO_SAMPLE_FOR_DATE_ORDER)
		.flatMap((row) => dateColumnIndexes.map((columnIndex) => row[columnIndex] ?? ''));
}
