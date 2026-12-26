import type { OutputColumn } from '$lib/engine/workflowTypes';

/** Keeps the original column order. The first column stays when the last one is switched off. */
export function toggleOutputColumn(
	availableOutputColumns: OutputColumn[],
	chosenOutputNames: Set<string>,
	toggledOutputName: string
): OutputColumn[] {
	const updatedOutputColumns = availableOutputColumns.filter(({ outputName }) => {
		const isChosen = chosenOutputNames.has(outputName);
		return outputName === toggledOutputName ? !isChosen : isChosen;
	});

	return updatedOutputColumns.length > 0
		? updatedOutputColumns
		: availableOutputColumns.slice(0, 1);
}
