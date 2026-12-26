import { describe, expect, it } from 'vitest';
import type { StageInput } from '$lib/engine/workflowTypes';
import {
	addTableToInput,
	combineTablesIntoInput,
	isTableUsedBy,
	removeTableFromInput,
	replaceTableInInput
} from './stageInputEdits';

const combinedInput: StageInput = {
	tableId: 'january',
	rowFilter: 'all_rows',
	summarize: null,
	stackedTableIds: ['february']
};

describe('editing what goes into a match', () => {
	it('combines several tables into one side', () => {
		expect(combineTablesIntoInput(['january', 'february'])).toEqual(combinedInput);
	});

	it('forgets adding-up when another table is combined, because columns can move', () => {
		const addedUpInput: StageInput = {
			...combinedInput,
			summarize: { groupByColumnIndexes: [0], sumColumnIndexes: [1] }
		};

		expect(addTableToInput(addedUpInput, 'march')).toMatchObject({
			stackedTableIds: ['february', 'march'],
			summarize: null
		});
	});

	it('swaps a table wherever it is used', () => {
		expect(replaceTableInInput(combinedInput, 'february', 'february-fixed')).toMatchObject({
			tableId: 'january',
			stackedTableIds: ['february-fixed']
		});
	});

	it('promotes the next table when the first is removed, and reports when none is left', () => {
		const withoutJanuary = removeTableFromInput(combinedInput, 'january');

		expect(withoutJanuary).toMatchObject({
			tableId: 'february',
			stackedTableIds: []
		});
		expect(removeTableFromInput(combineTablesIntoInput(['january']), 'january')).toBeNull();
	});

	it('finds a table on either side', () => {
		const stageInputs = {
			leftInput: combineTablesIntoInput(['ledger']),
			rightInput: combinedInput
		};

		expect(isTableUsedBy(stageInputs, 'february')).toBe(true);
		expect(isTableUsedBy(stageInputs, 'march')).toBe(false);
	});
});
