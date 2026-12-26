export type DemoVerdict = 'agrees' | 'differs' | 'only_in_books';

export type DemoRow = {
	reference: string;
	booksAmount: string;
	bankAmount: string | null;
	verdict: DemoVerdict;
	explanation: string;
};

function buildAgreeingRow(reference: string, amount: string): DemoRow {
	return {
		reference,
		booksAmount: amount,
		bankAmount: amount,
		verdict: 'agrees',
		explanation: 'Agrees'
	};
}

/** Made-up rows showing the kinds of problem the matching engine explains. */
export const DEMO_ROWS: DemoRow[] = [
	buildAgreeingRow('DEP-1001', '1,250,000'),
	buildAgreeingRow('CHQ-2045', '185,400'),
	{
		reference: 'DEP-1002',
		booksAmount: '640,000',
		bankAmount: '604,000',
		verdict: 'differs',
		explanation: 'Swapped digits?'
	},
	buildAgreeingRow('DEP-1003', '980,500'),
	{
		reference: 'DEP-1005',
		booksAmount: '1,410,000',
		bankAmount: null,
		verdict: 'only_in_books',
		explanation: 'Not in the bank'
	},
	buildAgreeingRow('CHQ-2046', '72,300'),
	buildAgreeingRow('DEP-1006', '315,000'),
	{
		reference: 'CHQ-2047',
		booksAmount: '48,900',
		bankAmount: '48,400',
		verdict: 'differs',
		explanation: 'Off by 500'
	},
	buildAgreeingRow('DEP-1007', '2,060,000')
];
