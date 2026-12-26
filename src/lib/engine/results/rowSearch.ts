/** Returns an empty text when nothing was searched for, meaning every row should be shown. */
export function normalizeSearchText(searchText: string): string {
	return searchText.trim().toLowerCase();
}

export function doesAnyRowContainText(rows: string[][], normalizedSearchText: string): boolean {
	return rows.some((row) =>
		row.some((cellText) => cellText.toLowerCase().includes(normalizedSearchText))
	);
}
