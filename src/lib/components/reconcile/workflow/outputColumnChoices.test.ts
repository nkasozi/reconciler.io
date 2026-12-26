import { describe, expect, it } from 'vitest';
import type { OutputColumn } from '$lib/engine/workflowTypes';
import { toggleOutputColumn } from './outputColumnChoices';

const availableOutputColumns = ['Status', 'Ref', 'Amount'].map(
	(outputName): OutputColumn => ({
		outputName,
		sourceSide: 'result',
		resultField: 'status'
	})
);

function namesAfterToggling(chosenOutputNames: string[], toggledOutputName: string): string[] {
	return toggleOutputColumn(
		availableOutputColumns,
		new Set(chosenOutputNames),
		toggledOutputName
	).map((outputColumn) => outputColumn.outputName);
}

describe('choosing columns to carry forward', () => {
	it('switches columns on and off, keeping their order', () => {
		expect(namesAfterToggling(['Status', 'Amount'], 'Ref')).toEqual(['Status', 'Ref', 'Amount']);
		expect(namesAfterToggling(['Status', 'Amount'], 'Status')).toEqual(['Amount']);
	});

	it('always keeps at least one column', () => {
		expect(namesAfterToggling(['Amount'], 'Amount')).toEqual(['Status']);
	});
});
