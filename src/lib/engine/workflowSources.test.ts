import { describe, expect, it } from 'vitest';
import { readAnyFile } from '$lib/adapters/fileReaders/readAnyFile';
import { requireTable, runChain } from './engineTestHelpers';
import { buildThreeWaySampleFiles } from './sampleFiles';
import { countRowsMatchedInEveryStep } from './stageTables';
import type { DataTable } from './types';
import { runWorkflowStage, suggestPlanForStageInputs } from './workflowRunner';
import type { TableId } from './workflowTypes';

function tableFromCsv(fileName: string, csvText: string): DataTable {
	return readAnyFile(
		{ fileName, fileBytes: new TextEncoder().encode(csvText).buffer as ArrayBuffer },
		'day_first'
	);
}

describe('three-way purchase order match with the sample files', () => {
	it('matches only the purchase order that agrees everywhere', async () => {
		const sampleFiles = buildThreeWaySampleFiles();
		const tablesById = new Map<TableId, DataTable>();
		for (const [filePosition, sampleFile] of sampleFiles.entries()) {
			tablesById.set(
				`file-${filePosition}`,
				readAnyFile(
					{ fileName: sampleFile.name, fileBytes: await sampleFile.arrayBuffer() },
					'day_first'
				)
			);
		}
		const stages = runChain(tablesById, ['file-0', 'file-1', 'file-2'], ['PO', 'Invoice', 'GRN']);
		const firstStageOutput = requireTable(tablesById, `stage:${stages[0].stageId}`);
		const finalTable = requireTable(tablesById, `stage:${stages[1].stageId}`);
		expect(
			firstStageOutput.rowStatuses?.filter((rowStatus) => rowStatus === 'matched')
		).toHaveLength(3);
		expect(countRowsMatchedInEveryStep(finalTable)).toEqual({
			stepCount: 2,
			matchedEverywhereCount: 1
		});
	});
});

describe('stacking several sources into one input', () => {
	it('combines three mobile money statements and matches them against one ledger', () => {
		const tablesById = new Map<TableId, DataTable>([
			[
				'ledger',
				tableFromCsv('ledger.csv', 'Reference,Amount\nMTN-1,50\nAIR-7,20\nMTN-2,30\nMP-9,15')
			],
			['mtn', tableFromCsv('mtn.csv', 'Reference,Amount\nMTN-1,50\nMTN-2,30')],
			['airtel', tableFromCsv('airtel.csv', 'reference,AMOUNT,Fee\nAIR-7,20,1')],
			['mpesa', tableFromCsv('mpesa.csv', 'Reference,Amount\nMP-9,16')]
		]);
		const ledgerInput = { tableId: 'ledger', rowFilter: 'all_rows' as const, summarize: null };
		const walletsInput = {
			tableId: 'mtn',
			stackedTableIds: ['airtel', 'mpesa'],
			rowFilter: 'all_rows' as const,
			summarize: null
		};
		const { suggestedPlan, effectiveRightTable } = suggestPlanForStageInputs(
			tablesById,
			ledgerInput,
			walletsInput
		);
		expect(effectiveRightTable.columnNames).toEqual(['Reference', 'Amount', 'Fee', 'Source']);
		expect(effectiveRightTable.rows.map((row) => row[3])).toEqual([
			'mtn',
			'mtn',
			'airtel',
			'mpesa'
		]);
		const stageRun = runWorkflowStage(
			tablesById,
			{
				stageId: 's1',
				stageNumber: 1,
				leftInput: ledgerInput,
				rightInput: walletsInput,
				plan: suggestedPlan.plan,
				outputColumns: null
			},
			{ leftLabel: 'Ledger', rightLabel: 'Wallets' }
		);
		expect(stageRun.outcome.summary.matchedCount).toBe(3);
		expect(stageRun.outcome.summary.matchedWithDifferencesCount).toBe(1);
	});
});

describe('leftovers from a step matched against stacked sources', () => {
	it('finds the purchase order missing an invoice in the combined delivery notes and invoices', async () => {
		const tablesById = new Map<TableId, DataTable>();
		for (const [filePosition, sampleFile] of buildThreeWaySampleFiles().entries()) {
			tablesById.set(
				['po', 'invoice', 'grn'][filePosition],
				readAnyFile(
					{ fileName: sampleFile.name, fileBytes: await sampleFile.arrayBuffer() },
					'day_first'
				)
			);
		}
		const firstInputs = {
			leftInput: { tableId: 'po', rowFilter: 'all_rows' as const, summarize: null },
			rightInput: { tableId: 'invoice', rowFilter: 'all_rows' as const, summarize: null }
		};
		const firstPlan = suggestPlanForStageInputs(
			tablesById,
			firstInputs.leftInput,
			firstInputs.rightInput
		).suggestedPlan.plan;
		runWorkflowStage(
			tablesById,
			{ stageId: 's1', stageNumber: 1, ...firstInputs, plan: firstPlan, outputColumns: null },
			{ leftLabel: 'PO', rightLabel: 'Invoice' }
		);

		const leftoversInput = {
			tableId: 'stage:s1',
			rowFilter: 'only_left' as const,
			summarize: null
		};
		const combinedInput = {
			tableId: 'grn',
			stackedTableIds: ['invoice'],
			rowFilter: 'all_rows' as const,
			summarize: null
		};
		const { suggestedPlan } = suggestPlanForStageInputs(tablesById, leftoversInput, combinedInput);
		const thirdRun = runWorkflowStage(
			tablesById,
			{
				stageId: 's3',
				stageNumber: 3,
				leftInput: leftoversInput,
				rightInput: combinedInput,
				plan: suggestedPlan.plan,
				outputColumns: null
			},
			{ leftLabel: 'Match 1', rightLabel: 'GRN + Invoice' }
		);
		expect(thirdRun.effectiveLeftTable.rows).toHaveLength(1);
		expect(thirdRun.outcome.pairedRows).toHaveLength(1);
	});
});
