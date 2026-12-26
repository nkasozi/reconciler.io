import { describe, expect, it } from 'vitest';
import type { StageInput } from '$lib/engine/workflowTypes';
import type { StageRunSummary, TableOverview } from '$lib/ports/matchingEngine';
import { createStageState } from '../workflow/stageCreation';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';
import { wholeTableInput } from './boardActions';
import { buildFileCard, buildPileCard, buildWholeResultCard, describePileRows } from './boardCards';
import { buildMapColumns, buildMapEdges } from './boardLayout';
import { buildDrawnEdges } from './edgeDrawing';

const addedUpLeftovers: StageInput = {
	tableId: 'stage:s1',
	rowFilter: 'only_left',
	summarize: {
		groupByColumnIndexes: [],
		sumColumnIndexes: []
	}
};
const files = ['A', 'B', 'C'].map(
	(fileLetter): WorkflowFile => ({
		tableId: `file-${fileLetter}`,
		fileLetter,
		overview: { fileName: `${fileLetter}.csv` } as unknown as TableOverview
	})
);
const firstStage: StageState = {
	...createStageState([], wholeTableInput('file-A'), wholeTableInput('file-B')),
	stageId: 's1',
	runSummary: {
		categoryCounts: {
			matched: 5,
			needs_review: 0,
			only_left: 2,
			only_right: 1
		},
		outputOverview: { rowCount: 8 }
	} as unknown as StageRunSummary
};
const secondStage: StageState = {
	...createStageState([firstStage], addedUpLeftovers, wholeTableInput('file-C')),
	stageId: 's2'
};
const stages = [secondStage, firstStage];

describe('laying out the board', () => {
	it('puts files first, then each match after everything it reads', () => {
		expect(buildMapColumns(files, stages)).toEqual([
			{ columnLevel: 0, nodeIds: ['file:file-A', 'file:file-B', 'file:file-C'] },
			{ columnLevel: 1, nodeIds: ['stage:s1'] },
			{ columnLevel: 2, nodeIds: ['stage:s2'] }
		]);
	});

	it('connects each match to its inputs and says which rows travel', () => {
		const edges = buildMapEdges(stages).map((edge) => [
			edge.fromNodeId,
			edge.toNodeId,
			edge.edgeLabel
		]);

		expect(edges).toEqual([
			['stage:s1', 'stage:s2', 'leftovers, added up'],
			['file:file-C', 'stage:s2', ''],
			['file:file-A', 'stage:s1', ''],
			['file:file-B', 'stage:s1', '']
		]);
	});

	it('marks inputs whose match no longer exists', () => {
		expect(buildMapEdges([secondStage])[0].fromNodeId).toBe('missing:stage:s1');
	});
});

describe('drawing the lines between cards', () => {
	const nodeBoxesById = {
		'file:file-A': { left: 0, right: 100, middleY: 20 },
		'file:file-B': { left: 0, right: 100, middleY: 80 },
		'stage:s1': { left: 200, right: 300, middleY: 50 }
	};

	it('brings the two sides in slightly apart', () => {
		const drawnEdges = buildDrawnEdges(buildMapEdges([firstStage]), nodeBoxesById);

		expect(drawnEdges.map((drawnEdge) => drawnEdge.endPoint)).toEqual([
			{ x: 200, y: 41 },
			{ x: 200, y: 59 }
		]);
	});

	it('leaves out lines to cards that are not measured yet', () => {
		expect(buildDrawnEdges(buildMapEdges([secondStage]), nodeBoxesById)).toEqual([]);
	});
});

describe('cards that can be picked up', () => {
	const labels = { leftLabel: 'Ledger', rightLabel: 'Bank' };

	it('describes a file', () => {
		expect(buildFileCard(files[0])).toEqual({
			cardKind: 'file',
			tableId: 'file-A',
			cardLabel: 'A.csv',
			fileLetter: 'A'
		});
	});

	it('describes one pile, and the whole result', () => {
		const pileLabel = describePileRows('only_left', labels);

		expect(buildPileCard(firstStage, 'only_left', pileLabel)).toEqual({
			cardKind: 'pile',
			stageId: 's1',
			rowFilter: 'only_left',
			cardLabel: 'Only in Ledger',
			category: 'only_left',
			rowCount: 2
		});
		expect(buildWholeResultCard(firstStage)).toEqual({
			cardKind: 'pile',
			stageId: 's1',
			rowFilter: 'all_rows',
			cardLabel: 'Everything in match 1',
			category: null,
			rowCount: 8
		});
	});
});
