import { describe, expect, it } from 'vitest';
import type { TableOverview } from '$lib/ports/matchingEngine';
import { nextFileLetter } from '../workflow/fileLetters';
import { createStageState } from '../workflow/stageCreation';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';
import {
	createUndoHistory,
	rememberSnapshot,
	stepBack,
	stepForward
} from '../workspace/undoHistory';
import { interpretDrop, listUnusedFiles, wholeTableInput, type DraggedCard } from './boardActions';
import { buildCardMenuGroups } from './cardMenuGroups';
import { listDropChoices } from './dropChoices';

const buildFile = (fileLetter: string): WorkflowFile => ({
	tableId: `file-${fileLetter}`,
	fileLetter,
	overview: {
		fileName: `${fileLetter}.csv`,
		rowCount: 1,
		columnNames: [],
		detectedSystemName: null
	} as unknown as TableOverview
});
const files = ['A', 'B', 'C'].map(buildFile);
const firstMatch: StageState = {
	...createStageState([], wholeTableInput('file-A'), wholeTableInput('file-B')),
	stageId: 's1'
};
const draggedFileC: DraggedCard = {
	cardKind: 'file',
	tableId: 'file-C',
	cardLabel: 'C.csv',
	fileLetter: 'C'
};
const leftoverPile: DraggedCard = {
	cardKind: 'pile',
	stageId: 's1',
	rowFilter: 'only_left',
	cardLabel: 'Only in A',
	category: 'only_left',
	rowCount: 2
};
const choiceKinds = (card: DraggedCard, tableId: string): string[] =>
	listDropChoices(card, { targetKind: 'file', tableId }, [firstMatch]).map(
		(dropChoice) => dropChoice.choiceKind
	);

describe('what a dragged card can be dropped on', () => {
	it('lets a spare file match or combine with a file that is in use', () => {
		expect(choiceKinds(draggedFileC, 'file-A')).toEqual(['match', 'combine']);
		expect(choiceKinds(draggedFileC, 'file-C')).toEqual([]);
	});

	it('never combines a file with the one it is already being matched against', () => {
		expect(choiceKinds({ ...draggedFileC, tableId: 'file-B' }, 'file-A')).toEqual(['match']);
	});

	it('does not offer to match leftovers with the file they came from', () => {
		expect(choiceKinds(leftoverPile, 'file-A')).toEqual([]);
		expect(choiceKinds(leftoverPile, 'file-B')).toEqual(['match']);
	});

	it('turns drops into commands', () => {
		expect(interpretDrop(leftoverPile, 'match|file|file-C')).toEqual({
			commandKind: 'match',
			leftInput: { tableId: 'stage:s1', rowFilter: 'only_left', summarize: null },
			rightInput: wholeTableInput('file-C')
		});
		expect(interpretDrop(draggedFileC, 'match|stage|s1')).toEqual({
			commandKind: 'match',
			leftInput: wholeTableInput('stage:s1'),
			rightInput: wholeTableInput('file-C')
		});
		expect(interpretDrop(draggedFileC, 'combine|file|file-A')).toEqual({
			commandKind: 'combine',
			tableId: 'file-C',
			intoTableId: 'file-A'
		});
		expect(interpretDrop(leftoverPile, 'match|new_file|')?.commandKind).toBe('match_with_new_file');
		expect(interpretDrop(leftoverPile, 'nonsense')).toBeNull();
	});

	it('offers the same choices in the click menu', () => {
		expect(
			buildCardMenuGroups(draggedFileC, files, [firstMatch]).map((menuGroup) =>
				menuGroup.groupChoices.map((menuChoice) => menuChoice.badgeText)
			)
		).toEqual([
			['A', 'B'],
			['A', 'B']
		]);
	});

	it('finds files that are not used yet, and reuses freed letters', () => {
		expect(listUnusedFiles(files, [firstMatch]).map((file) => file.fileLetter)).toEqual(['C']);
		expect(nextFileLetter([files[0], files[2]])).toBe('B');
	});
});

describe('undo history', () => {
	it('steps back and forward, and forgets the future after a new change', () => {
		const twoChanges = rememberSnapshot(
			rememberSnapshot(createUndoHistory<string>(), 'empty'),
			'one'
		);
		const back = stepBack(twoChanges, 'two');
		expect(back?.restoredSnapshot).toBe('one');

		const historyAfterStepBack = back?.history ?? createUndoHistory<string>();
		expect(stepForward(historyAfterStepBack, 'one')?.restoredSnapshot).toBe('two');
		expect(stepForward(rememberSnapshot(historyAfterStepBack, 'one'), 'changed')).toBeNull();
		expect(stepBack(createUndoHistory<string>(), 'empty')).toBeNull();
	});
});
