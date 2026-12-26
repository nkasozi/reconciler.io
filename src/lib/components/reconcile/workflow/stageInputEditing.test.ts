import { describe, expect, it } from 'vitest';
import type { StageInput } from '$lib/engine/workflowTypes';
import {
	chooseSource,
	setAddingUp,
	stackSource,
	toggleGroupColumn,
	toggleSumColumn,
	unstackSource
} from './stageInputEditing';

const addedUpInput: StageInput = {
	tableId: 'file-A',
	rowFilter: 'only_left',
	stackedTableIds: ['file-B', 'file-C'],
	summarize: {
		groupByColumnIndexes: [2],
		sumColumnIndexes: [1]
	}
};
const plainInput: StageInput = {
	tableId: 'file-A',
	rowFilter: 'all_rows',
	summarize: null
};

describe('editing what goes into a match', () => {
	it('starts afresh when another source is chosen, and never stacks it on itself', () => {
		expect(chooseSource(addedUpInput, 'file-B')).toEqual({
			tableId: 'file-B',
			rowFilter: 'all_rows',
			summarize: null,
			stackedTableIds: ['file-C']
		});
	});

	it('stacks and unstacks sources, dropping the add-up choices', () => {
		expect(stackSource(plainInput, 'file-B').stackedTableIds).toEqual(['file-B']);
		expect(unstackSource(addedUpInput, 'file-B')).toEqual({
			...addedUpInput,
			stackedTableIds: ['file-C'],
			summarize: null
		});
	});

	it('turns adding up on with nothing chosen, and off again', () => {
		const addingUp = setAddingUp(plainInput, true);

		expect(addingUp.summarize).toEqual({
			groupByColumnIndexes: [],
			sumColumnIndexes: []
		});
		expect(setAddingUp(addingUp, false)).toEqual(plainInput);
	});

	it('keeps chosen columns in table order and toggles them off', () => {
		const withTwoGroups = toggleGroupColumn(addedUpInput, 0);

		expect(withTwoGroups.summarize?.groupByColumnIndexes).toEqual([0, 2]);
		expect(toggleGroupColumn(withTwoGroups, 2).summarize?.groupByColumnIndexes).toEqual([0]);
	});

	it('moves a column between grouping and adding up', () => {
		expect(toggleGroupColumn(addedUpInput, 1).summarize).toEqual({
			groupByColumnIndexes: [1, 2],
			sumColumnIndexes: []
		});
		expect(toggleSumColumn(addedUpInput, 2).summarize).toEqual({
			groupByColumnIndexes: [],
			sumColumnIndexes: [1, 2]
		});
	});
});
