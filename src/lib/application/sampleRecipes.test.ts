import { describe, expect, it } from 'vitest';
import { readAnyFile } from '$lib/adapters/fileReaders/readAnyFile';
import { groupLookAlikeTables } from '$lib/engine/autoArrange';
import { findSampleRecipe, SAMPLE_RECIPES } from '$lib/engine/sampleRecipes';
import type { StageInput } from '$lib/engine/workflowTypes';
import type { EngineResponseOfType, TableOverview } from '$lib/ports/matchingEngine';
import { createMatchingEngineService, type MatchingEngineService } from './matchingEngineService';

type CompletedMatch = EngineResponseOfType<'stage_completed'>;

function createServiceWithRealReaders(): MatchingEngineService {
	return createMatchingEngineService({
		readTableFile: readAnyFile,
		writeWorkbook: () => new ArrayBuffer(0)
	});
}

function buildSampleFiles(recipeId: string): File[] {
	const recipe = findSampleRecipe(recipeId);
	if (!recipe) throw new Error(`There is no sample called ${recipeId}`);
	return recipe.buildFiles();
}

async function addFile(
	service: MatchingEngineService,
	tableId: string,
	file: File
): Promise<TableOverview> {
	const added = await service.handleRequest({
		requestType: 'add_file',
		tableId,
		file,
		fallbackDateOrder: 'day_first'
	});
	if (added.responseType !== 'file_added') throw new Error('expected the file to be added');
	return added.overview;
}

async function runSuggestedMatch(
	service: MatchingEngineService,
	stageNumber: number,
	leftInput: StageInput,
	rightInput: StageInput
): Promise<CompletedMatch> {
	const suggestion = await service.handleRequest({
		requestType: 'suggest_stage_plan',
		leftInput,
		rightInput
	});
	if (suggestion.responseType !== 'stage_plan_suggested') throw new Error('expected a plan');

	const completed = await service.handleRequest({
		requestType: 'run_stage',
		labels: { leftLabel: 'Left', rightLabel: 'Right' },
		stage: {
			stageId: `s${stageNumber}`,
			stageNumber,
			leftInput,
			rightInput,
			plan: suggestion.suggestedPlan.plan,
			outputColumns: null
		}
	});
	if (completed.responseType !== 'stage_completed') throw new Error('expected results');
	return completed;
}

async function runFirstMatchOfRecipe(recipeId: string): Promise<CompletedMatch> {
	const service = createServiceWithRealReaders();
	const tables: { tableId: string; columnNames: string[] }[] = [];
	for (const [filePosition, file] of buildSampleFiles(recipeId).entries()) {
		const tableId = `file-${filePosition}`;
		const { columnNames } = await addFile(service, tableId, file);
		tables.push({ tableId, columnNames });
	}

	const [leftInput, rightInput] = groupLookAlikeTables(tables).map(
		([tableId, ...stackedTableIds]) => ({
			tableId,
			stackedTableIds,
			rowFilter: 'all_rows' as const,
			summarize: null
		})
	);
	return runSuggestedMatch(service, 1, leftInput, rightInput);
}

function useWholeTable(tableId: string): StageInput {
	return {
		tableId,
		rowFilter: 'all_rows',
		summarize: null
	};
}

describe('example reconciliations work without any help', () => {
	it.each(SAMPLE_RECIPES.map((recipe) => recipe.recipeId))(
		'%s finds matches and problems by itself',
		async (recipeId) => {
			const { categoryCounts } = await runFirstMatchOfRecipe(recipeId);
			const problemCount =
				categoryCounts.needs_review + categoryCounts.only_left + categoryCounts.only_right;
			expect(categoryCounts.matched).toBeGreaterThan(0);
			expect(problemCount).toBeGreaterThan(0);
		}
	);

	it('combines both mobile money statements and explains the shop differences', async () => {
		const { categoryCounts, insights } = await runFirstMatchOfRecipe('till');
		expect(categoryCounts).toEqual({
			matched: 5,
			needs_review: 2,
			only_left: 1,
			only_right: 1
		});
		expect(insights.map((insight) => insight.insightKind).sort()).toEqual([
			'amounts_nearly_agree',
			'digits_look_swapped'
		]);
	});
});

describe('chasing leftovers into another file', () => {
	it('matches bank leftovers with mobile money, across different date styles and blank bank columns', async () => {
		const service = createServiceWithRealReaders();
		const mobileMoneyFile = new File(
			[
				'Ref,Paid On,Amount\nDEP-1004,18/03/2024,355000\nDEP-1005,28/03/2024,1410000\nDEP-9,29/03/2024,5000'
			],
			'MTN.csv'
		);
		const files = [...buildSampleFiles('bank'), mobileMoneyFile];
		for (const [filePosition, file] of files.entries())
			await addFile(service, `file-${filePosition}`, file);

		await runSuggestedMatch(service, 1, useWholeTable('file-0'), useWholeTable('file-1'));
		const leftovers: StageInput = { ...useWholeTable('stage:s1'), rowFilter: 'only_left' };
		const { categoryCounts } = await runSuggestedMatch(
			service,
			2,
			leftovers,
			useWholeTable('file-2')
		);

		expect(categoryCounts).toMatchObject({
			matched: 2,
			needs_review: 0,
			only_left: 0,
			only_right: 1
		});
	});
});
