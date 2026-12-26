export const RESULT_PAGE_SIZE = 50;

export function countPages(totalRowCount: number): number {
	return Math.max(1, Math.ceil(totalRowCount / RESULT_PAGE_SIZE));
}
