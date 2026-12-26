import type { AccountingSystemSignature } from './accountingSystemSignature';

/** Exports from banks, mobile money, card processors and online shops. */
export const STATEMENT_SIGNATURES: AccountingSystemSignature[] = [
	{
		systemName: 'M-Pesa statement',
		exportHint: 'M-Pesa app → Statements → Download (convert PDF to Excel first)',
		distinctiveHeaders: [
			'receipt no',
			'completion time',
			'details',
			'transaction status',
			'paid in',
			'withdrawn',
			'balance'
		],
		minimumHeadersToMatch: 4,
		preferredDateOrder: null
	},
	{
		systemName: 'Mobile money statement',
		exportHint: 'Download your statement from the mobile money portal',
		distinctiveHeaders: [
			'id',
			'date',
			'type',
			'from',
			'to',
			'amount',
			'fee',
			'balance',
			'external transaction id'
		],
		minimumHeadersToMatch: 5,
		preferredDateOrder: 'day_first'
	},
	{
		systemName: 'Stripe',
		exportHint: 'Payments or Balance → Export → CSV',
		distinctiveHeaders: [
			'id',
			'created utc',
			'amount',
			'fee',
			'net',
			'currency',
			'description',
			'customer email'
		],
		minimumHeadersToMatch: 4,
		preferredDateOrder: null
	},
	{
		systemName: 'PayPal',
		exportHint: 'Activity → Statements → Activity download → CSV',
		distinctiveHeaders: [
			'time',
			'time zone',
			'gross',
			'fee',
			'net',
			'transaction id',
			'reference txn id',
			'from email address'
		],
		minimumHeadersToMatch: 4,
		preferredDateOrder: null
	},
	{
		systemName: 'Shopify',
		exportHint: 'Orders → Export → CSV',
		distinctiveHeaders: [
			'financial status',
			'paid at',
			'fulfillment status',
			'subtotal',
			'shipping',
			'taxes',
			'total',
			'lineitem name'
		],
		minimumHeadersToMatch: 4,
		preferredDateOrder: null
	},
	{
		systemName: 'Square',
		exportHint: 'Transactions → Export → Transactions CSV',
		distinctiveHeaders: [
			'gross sales',
			'net sales',
			'total collected',
			'payment id',
			'transaction id',
			'card brand',
			'device name'
		],
		minimumHeadersToMatch: 3,
		preferredDateOrder: null
	},
	{
		systemName: 'Bank statement',
		exportHint: 'Online banking → Statements → Download as CSV, Excel or OFX',
		distinctiveHeaders: [
			'value date',
			'tran date',
			'narration',
			'withdrawals',
			'deposits',
			'balance',
			'cheque no',
			'money in',
			'money out',
			'paid in',
			'paid out',
			'description'
		],
		minimumHeadersToMatch: 3,
		preferredDateOrder: null
	}
];
