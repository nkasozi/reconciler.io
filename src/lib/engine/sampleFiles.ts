import {
	SAMPLE_BANK_LINES,
	SAMPLE_DELIVERY_NOTES_LINES,
	SAMPLE_INVOICES_LINES,
	SAMPLE_LEDGER_LINES,
	SAMPLE_PURCHASE_ORDERS_LINES
} from './referenceData/sampleAccountingLines';

export function buildCsvFile(fileName: string, lines: string[]): File {
	return new File([lines.join('\n')], fileName, { type: 'text/csv' });
}

export function buildSampleFiles(): { leftFile: File; rightFile: File } {
	return {
		leftFile: buildCsvFile('QuickBooks - Stanbic ledger March.csv', SAMPLE_LEDGER_LINES),
		rightFile: buildCsvFile('Stanbic bank statement March.csv', SAMPLE_BANK_LINES)
	};
}

export function buildThreeWaySampleFiles(): File[] {
	return [
		buildCsvFile('Purchase orders March.csv', SAMPLE_PURCHASE_ORDERS_LINES),
		buildCsvFile('Supplier invoices March.csv', SAMPLE_INVOICES_LINES),
		buildCsvFile('Goods received notes March.csv', SAMPLE_DELIVERY_NOTES_LINES)
	];
}
