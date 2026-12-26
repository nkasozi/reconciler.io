import type { WorkflowFile } from './workflowModel';

const FILE_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const FILE_LETTER_COLORS = [
	'bg-blue-500',
	'bg-red-400',
	'bg-green-500',
	'bg-orange-400',
	'bg-brand-lilac',
	'bg-brand-orchid',
	'bg-brand-lime',
	'bg-brand-rose'
];

/** Reuses letters freed by removed files. Past 26 files, letters start repeating. */
export function nextFileLetter(files: WorkflowFile[]): string {
	const takenLetters = new Set(files.map((file) => file.fileLetter));
	const firstFreeLetter = [...FILE_LETTERS].find((fileLetter) => !takenLetters.has(fileLetter));

	return firstFreeLetter ?? FILE_LETTERS[files.length % FILE_LETTERS.length];
}

export function fileLetterColor(fileLetter: string): string {
	return FILE_LETTER_COLORS[FILE_LETTERS.indexOf(fileLetter) % FILE_LETTER_COLORS.length];
}
