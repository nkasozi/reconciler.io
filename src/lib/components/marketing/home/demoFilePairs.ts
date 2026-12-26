export type DemoVerdict = 'agrees' | 'differs' | 'only_in_left';

export type DemoRow = {
	reference: string;
	leftValue: string;
	rightValue: string | null;
	verdict: DemoVerdict;
	explanation: string;
};

export type DemoFile = { fileName: string; fileKind: string };

export type DemoFilePair = { leftFile: DemoFile; rightFile: DemoFile; rows: DemoRow[] };

function buildAgreeingRow(reference: string, value: string): DemoRow {
	return {
		reference,
		leftValue: value,
		rightValue: value,
		verdict: 'agrees',
		explanation: 'Agrees'
	};
}

function buildDifferingRow(
	reference: string,
	leftValue: string,
	rightValue: string,
	explanation: string
): DemoRow {
	return {
		reference,
		leftValue,
		rightValue,
		verdict: 'differs',
		explanation
	};
}

function buildMissingRow(reference: string, leftValue: string, explanation: string): DemoRow {
	return {
		reference,
		leftValue,
		rightValue: null,
		verdict: 'only_in_left',
		explanation
	};
}

/** Made-up files showing the kinds of problem the matching engine explains. */
export const DEMO_FILE_PAIRS: DemoFilePair[] = [
	{
		leftFile: { fileName: 'Cash book', fileKind: 'Excel' },
		rightFile: { fileName: 'Bank statement', fileKind: 'PDF' },
		rows: [
			buildAgreeingRow('DEP-1001', '1,250,000'),
			buildAgreeingRow('CHQ-2045', '185,400'),
			buildDifferingRow('DEP-1002', '640,000', '604,000', 'Swapped digits?'),
			buildAgreeingRow('DEP-1003', '980,500'),
			buildMissingRow('DEP-1005', '1,410,000', 'Not in the bank'),
			buildAgreeingRow('CHQ-2046', '72,300'),
			buildDifferingRow('CHQ-2047', '48,900', '48,400', 'Off by 500'),
			buildAgreeingRow('DEP-1007', '2,060,000')
		]
	},
	{
		leftFile: { fileName: 'Shop sales', fileKind: 'CSV' },
		rightFile: { fileName: 'Mobile money statement', fileKind: 'Excel' },
		rows: [
			buildAgreeingRow('MP-88210', '35,000'),
			buildMissingRow('MP-88211', '120,000', 'Never paid in'),
			buildAgreeingRow('MP-88212', '64,500'),
			buildAgreeingRow('MP-88213', '18,000'),
			buildDifferingRow('MP-88214', '92,000', '29,000', 'Swapped digits?'),
			buildAgreeingRow('MP-88215', '250,000'),
			buildAgreeingRow('MP-88216', '41,200'),
			buildDifferingRow('MP-88217', '75,000', '74,250', 'Off by 750')
		]
	},
	{
		leftFile: { fileName: 'Stock list', fileKind: 'Excel' },
		rightFile: { fileName: 'Shelf count', fileKind: 'Photo' },
		rows: [
			buildAgreeingRow('Rice 5 kg', '48'),
			buildDifferingRow('Sugar 1 kg', '120', '114', '6 short'),
			buildAgreeingRow('Cooking oil', '36'),
			buildAgreeingRow('Tea leaves', '75'),
			buildMissingRow('Batteries', '24', 'Not on the shelf'),
			buildAgreeingRow('Soap bars', '210'),
			buildDifferingRow('Notebooks', '60', '62', '2 extra'),
			buildAgreeingRow('Candles', '90')
		]
	}
];
