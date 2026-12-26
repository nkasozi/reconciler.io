import type { WorkbookCellValue, WorkbookSheet } from '$lib/ports/workbookWriter';
import { buildPairedGrid, buildUnpairedGrid } from './results/reportRowGrids';
import { buildSummaryGrid } from './results/reportSummaryGrid';
import type { ResultViewContext } from './results/resultItems';
import type { DataTable } from './types';
import type { TableLabels } from './workflowTypes';

export type StageExportInput = {
	context: ResultViewContext;
	labels: TableLabels;
	outputTable: DataTable | null;
	stageNumber: number;
};

type SheetDraft = {
	preferredName: string;
	/** Used when the preferred name is already taken, or holds nothing Excel accepts. */
	fallbackName: string;
	rows: WorkbookCellValue[][];
};

// Excel refuses to open a workbook whose sheet names are longer or use these characters.
const MAXIMUM_SHEET_NAME_LENGTH = 31;
const FORBIDDEN_SHEET_NAME_CHARACTERS_PATTERN = /[\\/?*[\]:]/g;

export function buildWorkflowReportSheets(stageExports: StageExportInput[]): WorkbookSheet[] {
	const hasSeveralStages = stageExports.length > 1;
	const sheets: WorkbookSheet[] = [];

	for (const stageExport of stageExports) {
		const namePrefix = hasSeveralStages ? `S${stageExport.stageNumber} ` : '';

		for (const sheetDraft of draftStageSheets(stageExport)) {
			const sheetName = chooseSheetName(sheetDraft, namePrefix, sheets);
			sheets.push({ sheetName, rows: sheetDraft.rows });
		}
	}

	console.log(`[resultExporter] Report has ${sheets.length} sheets`);
	return sheets;
}

function draftStageSheets({ context, labels, outputTable }: StageExportInput): SheetDraft[] {
	const sheetDrafts: SheetDraft[] = [
		{
			preferredName: 'Summary',
			fallbackName: 'Summary',
			rows: buildSummaryGrid(context, labels)
		},
		{
			preferredName: 'Needs review',
			fallbackName: 'Needs review',
			rows: buildPairedGrid(context, labels, 'needs_review')
		},
		{
			preferredName: `Only in ${labels.leftLabel}`,
			fallbackName: 'Only in file 1',
			rows: buildUnpairedGrid(context, 'left')
		},
		{
			preferredName: `Only in ${labels.rightLabel}`,
			fallbackName: 'Only in file 2',
			rows: buildUnpairedGrid(context, 'right')
		},
		{
			preferredName: 'Matched',
			fallbackName: 'Matched',
			rows: buildPairedGrid(context, labels, 'matched')
		}
	];
	if (!outputTable) return sheetDrafts;

	const outputSheetDraft: SheetDraft = {
		preferredName: 'Result table',
		fallbackName: 'Result table',
		rows: [outputTable.columnNames, ...outputTable.rows]
	};
	return [...sheetDrafts, outputSheetDraft];
}

function chooseSheetName(
	{ preferredName, fallbackName }: SheetDraft,
	namePrefix: string,
	existingSheets: WorkbookSheet[]
): string {
	const prefixedFallbackName = `${namePrefix}${fallbackName}`;
	const candidateName = cleanSheetName(`${namePrefix}${preferredName}`, prefixedFallbackName);
	if (!isSheetNameTaken(candidateName, existingSheets)) return candidateName;

	const secondChoice = cleanSheetName(prefixedFallbackName, fallbackName);
	return numberUntilFree(secondChoice, existingSheets);
}

// Excel treats "Summary" and "summary" as the same sheet.
function isSheetNameTaken(sheetName: string, existingSheets: WorkbookSheet[]): boolean {
	return existingSheets.some((sheet) => sheet.sheetName.toLowerCase() === sheetName.toLowerCase());
}

function numberUntilFree(sheetName: string, existingSheets: WorkbookSheet[]): string {
	let numberedName = sheetName;
	for (let copyNumber = 2; isSheetNameTaken(numberedName, existingSheets); copyNumber += 1) {
		const suffix = ` (${copyNumber})`;
		numberedName = `${sheetName.slice(0, MAXIMUM_SHEET_NAME_LENGTH - suffix.length)}${suffix}`;
	}
	return numberedName;
}

function cleanSheetName(sheetName: string, nameWhenEmpty: string): string {
	const cleanedName = sheetName
		.replace(FORBIDDEN_SHEET_NAME_CHARACTERS_PATTERN, ' ')
		.replace(/…$/, '')
		.slice(0, MAXIMUM_SHEET_NAME_LENGTH)
		.trim();

	return cleanedName === '' ? nameWhenEmpty : cleanedName;
}
