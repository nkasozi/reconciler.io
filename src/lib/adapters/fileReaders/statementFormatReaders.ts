import { parseFlexibleDate } from '$lib/engine/dateParser';

export type HeaderAndRows = { columnNames: string[]; rows: string[][] };

type QifField = 'date' | 'amount' | 'reference' | 'payee' | 'memo' | 'category';
type QifRecord = Partial<Record<QifField, string>>;

const OFX_COLUMN_NAMES = ['Date', 'Amount', 'Reference', 'Payee', 'Memo', 'Cheque No', 'Type'];

// Older OFX files are SGML and leave out closing tags, so a block may also end where the next
// transaction, or the end of the list, begins.
const OFX_TRANSACTION_BLOCK_PATTERN =
	/<STMTTRN>([\s\S]*?)(?:<\/STMTTRN>|(?=<STMTTRN>)|(?=<\/BANKTRANLIST>))/gi;

const QIF_COLUMN_NAMES = ['Date', 'Amount', 'Reference', 'Payee', 'Memo', 'Category'];
const QIF_END_OF_RECORD_CODE = '^';
const QIF_HEADER_PREFIX = '!';

const QIF_FIELD_BY_CODE = new Map<string, QifField>([
	['D', 'date'],
	['T', 'amount'],
	['U', 'amount'],
	['N', 'reference'],
	['P', 'payee'],
	['M', 'memo'],
	['L', 'category']
]);

export function looksLikeOfxText(fileText: string): boolean {
	return /<OFX>/i.test(fileText) || /OFXHEADER:/i.test(fileText);
}

export function looksLikeQifText(fileText: string): boolean {
	return /^\s*!Type:/im.test(fileText);
}

export function readOfxStatement(fileText: string): HeaderAndRows {
	const rows = [...fileText.matchAll(OFX_TRANSACTION_BLOCK_PATTERN)].map((blockMatch) =>
		convertOfxTransactionToRow(blockMatch[1])
	);
	console.log(`[statementFormatReaders] OFX statement contained ${rows.length} transactions`);
	return { columnNames: OFX_COLUMN_NAMES, rows };
}

function convertOfxTransactionToRow(transactionBlock: string): string[] {
	const postedDate = readOfxTag(transactionBlock, 'DTPOSTED');
	const parsedPostedDate = parseFlexibleDate(postedDate);
	return [
		parsedPostedDate.isValidDate ? parsedPostedDate.isoDate : postedDate,
		readOfxTag(transactionBlock, 'TRNAMT'),
		readOfxTag(transactionBlock, 'FITID'),
		readOfxTag(transactionBlock, 'NAME'),
		readOfxTag(transactionBlock, 'MEMO'),
		readOfxTag(transactionBlock, 'CHECKNUM'),
		readOfxTag(transactionBlock, 'TRNTYPE')
	];
}

function readOfxTag(transactionBlock: string, tagName: string): string {
	const tagPattern = new RegExp(`<${tagName}>([^<\\r\\n]*)`, 'i');
	return transactionBlock.match(tagPattern)?.[1]?.trim() ?? '';
}

export function readQifStatement(fileText: string): HeaderAndRows {
	const records: QifRecord[] = [];
	let currentRecord: QifRecord = {};

	for (const rawLine of fileText.split(/\r?\n/)) {
		const line = rawLine.trim();
		if (line === '' || line.startsWith(QIF_HEADER_PREFIX)) continue;

		if (line.startsWith(QIF_END_OF_RECORD_CODE)) {
			records.push(currentRecord);
			currentRecord = {};
			continue;
		}

		currentRecord = { ...currentRecord, ...readQifField(line) };
	}
	// The last record is often missing its end marker.
	records.push(currentRecord);

	const rows = records.filter(hasAnyField).map(convertQifRecordToRow);
	console.log(`[statementFormatReaders] QIF statement contained ${rows.length} transactions`);
	return { columnNames: QIF_COLUMN_NAMES, rows };
}

function readQifField(line: string): QifRecord {
	const field = QIF_FIELD_BY_CODE.get(line[0]);
	if (!field) return {};

	const fieldValue = line.slice(1).trim();
	// Quicken writes years after 1999 with an apostrophe, as in 3/15'24.
	return { [field]: field === 'date' ? fieldValue.replace(/'/g, '/') : fieldValue };
}

function hasAnyField(qifRecord: QifRecord): boolean {
	return Object.keys(qifRecord).length > 0;
}

function convertQifRecordToRow(qifRecord: QifRecord): string[] {
	return [
		qifRecord.date ?? '',
		qifRecord.amount ?? '',
		qifRecord.reference ?? '',
		qifRecord.payee ?? '',
		qifRecord.memo ?? '',
		qifRecord.category ?? ''
	];
}
