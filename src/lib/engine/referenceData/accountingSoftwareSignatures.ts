import type { AccountingSystemSignature } from './accountingSystemSignature';

export const ACCOUNTING_SOFTWARE_SIGNATURES: AccountingSystemSignature[] = [
	{
		systemName: 'QuickBooks',
		exportHint: 'Reports → Transaction Detail by Account (or General Ledger) → Export → Excel',
		distinctiveHeaders: [
			'transaction type',
			'num',
			'memo description',
			'split',
			'clr',
			'name',
			'account'
		],
		minimumHeadersToMatch: 3,
		preferredDateOrder: null
	},
	{
		systemName: 'Xero',
		exportHint: 'Accounting → Reports → Account Transactions → Export → Excel or CSV',
		distinctiveHeaders: [
			'source',
			'reference',
			'description',
			'debit',
			'credit',
			'running balance',
			'gross',
			'contact',
			'account code'
		],
		minimumHeadersToMatch: 4,
		preferredDateOrder: null
	},
	{
		systemName: 'Xero bank statement',
		exportHint: 'Bank account → Account Transactions → Export',
		distinctiveHeaders: [
			'payee',
			'description',
			'reference',
			'check number',
			'amount',
			'transaction type'
		],
		minimumHeadersToMatch: 4,
		preferredDateOrder: null
	},
	{
		systemName: 'Sage',
		exportHint: 'Reports → Nominal Activity (or Audit Trail) → Export to CSV/Excel',
		distinctiveHeaders: [
			'tran no',
			'type',
			'n c',
			'ex ref',
			'details',
			'dept',
			'ref',
			'debit',
			'credit'
		],
		minimumHeadersToMatch: 4,
		preferredDateOrder: 'day_first'
	},
	{
		systemName: 'MYOB',
		exportHint: 'Reports → Accounts → General Ledger [Detail] → Send To → Excel',
		distinctiveHeaders: ['id no', 'src', 'memo', 'debit', 'credit', 'job no', 'job'],
		minimumHeadersToMatch: 3,
		preferredDateOrder: 'day_first'
	},
	{
		systemName: 'Zoho Books',
		exportHint: 'Reports → Account Transactions → Export → CSV/XLSX',
		distinctiveHeaders: [
			'transaction details',
			'transaction type',
			'transaction',
			'reference',
			'debit',
			'credit',
			'account'
		],
		minimumHeadersToMatch: 4,
		preferredDateOrder: null
	},
	{
		systemName: 'Wave',
		exportHint: 'Accounting → Transactions → Export',
		distinctiveHeaders: [
			'transaction id',
			'transaction date',
			'account name',
			'transaction description',
			'amount one column',
			'debit amount two column approach',
			'credit amount two column approach'
		],
		minimumHeadersToMatch: 3,
		preferredDateOrder: null
	},
	{
		systemName: 'NetSuite',
		exportHint: 'Reports → General Ledger → Export → CSV',
		distinctiveHeaders: [
			'internal id',
			'document number',
			'type',
			'period',
			'memo',
			'amount',
			'name',
			'account'
		],
		minimumHeadersToMatch: 4,
		preferredDateOrder: null
	},
	{
		systemName: 'SAP',
		exportHint: 'FBL3N / FBL1N / FBL5N line items → Export → Spreadsheet',
		distinctiveHeaders: [
			'document number',
			'posting date',
			'document date',
			'amount in local currency',
			'assignment',
			'document type',
			'posting key',
			'text'
		],
		minimumHeadersToMatch: 3,
		preferredDateOrder: 'day_first'
	},
	{
		systemName: 'Microsoft Dynamics',
		exportHint: 'General Ledger Entries → Open in Excel',
		distinctiveHeaders: [
			'posting date',
			'document type',
			'document no',
			'entry no',
			'debit amount',
			'credit amount',
			'g l account no'
		],
		minimumHeadersToMatch: 3,
		preferredDateOrder: null
	},
	{
		systemName: 'Tally',
		exportHint: 'Display → Account Books → Ledger → Export (Alt+E) → Excel',
		distinctiveHeaders: ['particulars', 'vch type', 'vch no', 'debit', 'credit'],
		minimumHeadersToMatch: 3,
		preferredDateOrder: 'day_first'
	},
	{
		systemName: 'Odoo',
		exportHint: 'Accounting → Journal Items → Export',
		distinctiveHeaders: ['journal', 'partner', 'label', 'reference', 'debit', 'credit', 'matching'],
		minimumHeadersToMatch: 4,
		preferredDateOrder: null
	}
];
