import { describe, expect, it } from 'vitest';
import type { TableOverview } from '$lib/ports/matchingEngine';
import { wholeTableInput } from '../board/boardActions';
import { createStageState } from '../workflow/stageCreation';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';
import { chooseBetterPartner, listPossiblePartners } from './partnerSuggestions';

function buildFile(fileLetter: string): WorkflowFile {
	return {
		tableId: `file-${fileLetter}`,
		fileLetter,
		overview: { fileName: `${fileLetter}.csv` } as TableOverview
	};
}

function buildFinishedStage(onlyLeftCount: number, onlyRightCount: number): StageState {
	return {
		...createStageState([], wholeTableInput('file-A'), wholeTableInput('file-B')),
		stageId: 'first',
		runSummary: {
			categoryCounts: {
				matched: 3,
				needs_review: 0,
				only_left: onlyLeftCount,
				only_right: onlyRightCount
			}
		} as StageState['runSummary']
	};
}

describe('finding where a new file fits', () => {
	it('considers other files, finished results, and only the piles that have rows', () => {
		const files = ['A', 'B', 'C'].map(buildFile);
		const partners = listPossiblePartners(files[2], files, [buildFinishedStage(2, 0)]);

		expect(partners.map((partner) => `${partner.tableId} ${partner.rowFilter}`)).toEqual([
			'file-A all_rows',
			'file-B all_rows',
			'stage:first all_rows',
			'stage:first only_left'
		]);
	});

	it('prefers the best overlap, lets later candidates win ties, and ignores weak ones', () => {
		const wholeResult = { partnerInput: wholeTableInput('result'), overlapPercent: 100 };
		const leftovers = { partnerInput: wholeTableInput('leftovers'), overlapPercent: 100 };
		const weakPartner = { partnerInput: wholeTableInput('weak'), overlapPercent: 19 };

		expect(chooseBetterPartner(wholeResult, leftovers)).toBe(leftovers);
		expect(chooseBetterPartner(leftovers, { ...wholeResult, overlapPercent: 50 })).toBe(leftovers);
		expect(chooseBetterPartner(null, weakPartner)).toBeNull();
	});
});
