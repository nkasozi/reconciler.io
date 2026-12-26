import type { FileInput } from '$lib/ports/tableFileReader';
import { decodeTextBytes } from './gridReaders';
import { looksLikeOfxText, looksLikeQifText } from './statementFormatReaders';

export type FileFormat = 'spreadsheet' | 'delimited_text' | 'ofx' | 'qif';

const BYTES_TO_INSPECT = 4096;

const FORMAT_BY_EXTENSION = new Map<string, FileFormat>([
	['.xlsx', 'spreadsheet'],
	['.xls', 'spreadsheet'],
	['.xlsm', 'spreadsheet'],
	['.xlsb', 'spreadsheet'],
	['.ods', 'spreadsheet'],
	['.ofx', 'ofx'],
	['.qfx', 'ofx'],
	['.qbo', 'ofx'],
	['.qif', 'qif']
]);

/** Trusts a telling file extension, and otherwise looks at how the file begins. */
export function detectFileFormat(fileInput: FileInput): FileFormat {
	const lowerCaseName = fileInput.fileName.toLowerCase();
	const fileExtension = lowerCaseName.slice(lowerCaseName.lastIndexOf('.'));
	return FORMAT_BY_EXTENSION.get(fileExtension) ?? detectTextFormat(fileInput.fileBytes);
}

function detectTextFormat(fileBytes: ArrayBuffer): FileFormat {
	const leadingText = decodeTextBytes(fileBytes.slice(0, BYTES_TO_INSPECT));
	if (looksLikeOfxText(leadingText)) return 'ofx';
	if (looksLikeQifText(leadingText)) return 'qif';
	return 'delimited_text';
}
