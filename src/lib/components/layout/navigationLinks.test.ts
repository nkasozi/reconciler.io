import { describe, expect, it } from 'vitest';
import { isCurrentPage, NAVIGATION_LINKS } from './navigationLinks';

function findCurrentLabels(currentPath: string): string[] {
	return NAVIGATION_LINKS.filter((link) => isCurrentPage(link, currentPath)).map(
		(link) => link.label
	);
}

describe('highlighting the current page', () => {
	it('highlights exactly one link, and Home only on the home page', () => {
		expect(findCurrentLabels('/')).toEqual(['Home']);
		expect(findCurrentLabels('/features')).toEqual(['Features']);
		expect(findCurrentLabels('/features/matching')).toEqual(['Features']);
	});

	it('does not confuse pages that start with the same letters', () => {
		expect(findCurrentLabels('/features-archive')).toEqual([]);
	});
});
