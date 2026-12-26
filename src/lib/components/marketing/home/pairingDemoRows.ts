export type DemoVerdict = 'agrees' | 'differs' | 'only_in_books';

export type DemoRow = {
	reference: string;
	booksAmount: string;
	bankAmount: string | null;
	verdict: DemoVerdict;
	explanation: string;
};

/** The same rows as the "Books against the bank" example, so the demo shows real output. */
export const DEMO_ROWS: DemoRow[] = [
	{
		reference: 'DEP-1001',
		booksAmount: '1,250,000',
		bankAmount: '1,250,000',
		verdict: 'agrees',
		explanation: 'Agrees'
	},
	{
		reference: 'CHQ-2045',
		booksAmount: '185,400',
		bankAmount: '185,400',
		verdict: 'agrees',
		explanation: 'Agrees'
	},
	{
		reference: 'DEP-1002',
		booksAmount: '640,000',
		bankAmount: '604,000',
		verdict: 'differs',
		explanation: 'Swapped digits?'
	},
	{
		reference: 'DEP-1003',
		booksAmount: '980,500',
		bankAmount: '980,500',
		verdict: 'agrees',
		explanation: 'Agrees'
	},
	{
		reference: 'DEP-1005',
		booksAmount: '1,410,000',
		bankAmount: null,
		verdict: 'only_in_books',
		explanation: 'Not in the bank'
	}
];
