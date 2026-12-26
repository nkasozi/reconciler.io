import { describe, expect, it } from 'vitest';
import type { StageInput } from '$lib/engine/workflowTypes';
import type { TableOverview } from '$lib/ports/matchingEngine';
import { listInputSources } from './inputSources';
import { createStageState } from './stageCreation';
import { findStagesDependingOn } from './stageDependencies';
import { labelForInput, labelsForStage, shortFileName } from './workflowLabels';
import type { StageState, WorkflowFile } from './workflowModel';

function buildOverview(fileName: string, detectedSystemName: string | null = null): TableOverview {
	return {
		fileName,
		sheetName: null,
		rowCount: 1,
		columnNames: [],
		columnRoles: [],
		previewRows: [],
		skippedRowCount: 0,
		detectedSystemName,
		dateOrder: 'day_first'
	};
}

function buildFile(fileLetter: string, fileName: string): WorkflowFile {
	return {
		tableId: `file-${fileLetter}`,
		fileLetter,
		overview: buildOverview(fileName)
	};
}

function buildInput(tableId: string, changes: Partial<StageInput> = {}): StageInput {
	return {
		tableId,
		rowFilter: 'all_rows',
		summarize: null,
		...changes
	};
}

const files = [buildFile('A', 'Ledger.csv'), buildFile('B', 'Bank.csv')];
const firstStage: StageState = {
	...createStageState([], buildInput('file-A'), buildInput('file-B')),
	stageId: 's1'
};
const secondStage: StageState = {
	...createStageState([firstStage], buildInput('stage:s1'), buildInput('file-B')),
	stageId: 's2'
};
const thirdStage: StageState = {
	...createStageState([firstStage, secondStage], buildInput('file-A'), buildInput('stage:s2')),
	stageId: 's3'
};
const stages = [thirdStage, firstStage, secondStage];

describe('workflow labels', () => {
	it('prefers the detected system, drops the extension and shortens long names', () => {
		expect(shortFileName(buildOverview('export.csv', 'Xero'))).toBe('Xero');
		expect(shortFileName(buildOverview('march.final.csv'))).toBe('march.final');
		expect(shortFileName(buildOverview('a-very-long-statement-name.csv'))).toBe(
			'a-very-long-statement…'
		);
	});

	it('names piles after where their rows came from', () => {
		const leftovers = buildInput('stage:s1', { rowFilter: 'only_left' });
		const problems = buildInput('stage:s1', { rowFilter: 'rows_needing_review' });

		expect(labelForInput(leftovers, files, stages)).toBe('Ledger leftovers');
		expect(labelForInput(problems, files, stages)).toBe('Match 1 problems');
		expect(labelForInput(buildInput('stage:gone'), files, stages)).toBe('Earlier match');
	});

	it('mentions stacked files and adding up', () => {
		const stackedInput = buildInput('file-A', {
			stackedTableIds: ['file-B'],
			summarize: {
				groupByColumnIndexes: [],
				sumColumnIndexes: []
			}
		});

		expect(labelForInput(stackedInput, files, stages)).toBe('Ledger + Bank (added up)');
	});

	it('tells apart files and sides that share a name', () => {
		const sameNameFiles = [buildFile('A', 'Bank.csv'), buildFile('B', 'Bank.csv')];
		const selfMatch = createStageState([], buildInput('file-A'), buildInput('file-A'));

		expect(labelsForStage(firstStage, sameNameFiles, stages)).toEqual({
			leftLabel: 'Bank (A)',
			rightLabel: 'Bank (B)'
		});
		expect(labelsForStage(selfMatch, files, stages)).toEqual({
			leftLabel: 'Ledger (1)',
			rightLabel: 'Ledger (2)'
		});
	});
});

describe('how matches depend on each other', () => {
	it('lists direct and indirect dependents in the order they must run', () => {
		const dependentStageIds = findStagesDependingOn(stages, 's1').map((stage) => stage.stageId);

		expect(dependentStageIds).toEqual(['s2', 's3']);
		expect(findStagesDependingOn(stages, 's3')).toEqual([]);
	});

	it('only offers results of earlier matches as a source', () => {
		const optionLabels = listInputSources(files, stages, 3).map((option) => option.optionLabel);

		expect(optionLabels).toEqual([
			'A · Ledger',
			'B · Bank',
			'Result of match 1',
			'Result of match 2'
		]);
	});
});
