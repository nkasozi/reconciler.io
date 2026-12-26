const CONNECTION_PROBLEM_PATTERN =
	/dynamically imported module|Failed to fetch|NetworkError|Load failed/i;
const PROTECTED_FILE_PATTERN = /password|encrypted/i;
const DAMAGED_FILE_PATTERN = /Invalid PDF|corrupt/i;

export function describeErrorForPeople(error: unknown): string {
	const technicalMessage = error instanceof Error ? error.message : String(error);

	if (CONNECTION_PROBLEM_PATTERN.test(technicalMessage)) {
		return 'We could not load the part of the app that reads PDFs and photos. Check your internet connection (the text reader downloads once) and drop the file again.';
	}
	if (PROTECTED_FILE_PATTERN.test(technicalMessage)) {
		return 'This PDF is password-protected. Remove the password and drop it again.';
	}
	if (DAMAGED_FILE_PATTERN.test(technicalMessage)) {
		return 'This PDF looks damaged. Try downloading it again.';
	}
	return technicalMessage || 'Something went wrong. Please try again.';
}
