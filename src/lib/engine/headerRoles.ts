import { HEADER_NAMES_BY_ROLE, type ColumnRole } from './referenceData/headerNamesByRole';
import { normalizeHeaderName } from './textNormalization';

const CURRENCY_SUFFIX_PATTERN = /\s+(ugx|kes|usd|eur|gbp|zar|ngn|tzs|inr)$/;
const FILLER_PREFIX_PATTERN = /^(the|txn|trans)\s+/;

// Checked in order: "Debit amount" is a debit, and "Invoice date" is a date.
const ROLES_BY_KEYWORD: { keywordPattern: RegExp; columnRole: ColumnRole }[] = [
	{ keywordPattern: /\bdate\b/, columnRole: 'date' },
	{ keywordPattern: /\b(debit|withdraw)/, columnRole: 'debit' },
	{ keywordPattern: /\b(credit|deposit)/, columnRole: 'credit' },
	{ keywordPattern: /\bbalance\b/, columnRole: 'balance' },
	{ keywordPattern: /\b(amount|amt|total)\b/, columnRole: 'amount' },
	{
		keywordPattern: /\b(ref|reference|id|no|number|invoice|receipt|cheque|check)\b/,
		columnRole: 'reference'
	},
	{
		keywordPattern: /\b(description|memo|narration|details|particulars)\b/,
		columnRole: 'description'
	},
	{ keywordPattern: /\b(qty|quantity)\b/, columnRole: 'quantity' }
];

const ROLE_BY_NORMALIZED_HEADER = buildRoleLookup();

function buildRoleLookup(): Map<string, ColumnRole> {
	const roleLookup = new Map<string, ColumnRole>();

	for (const [columnRole, headerNames] of Object.entries(HEADER_NAMES_BY_ROLE)) {
		for (const headerName of headerNames) {
			roleLookup.set(normalizeHeaderName(headerName), columnRole as ColumnRole);
		}
	}

	return roleLookup;
}

export function findRoleForHeader(headerName: string): ColumnRole {
	const normalizedHeader = normalizeHeaderName(headerName);
	const simplifiedHeader = normalizedHeader
		.replace(CURRENCY_SUFFIX_PATTERN, '')
		.replace(FILLER_PREFIX_PATTERN, '');

	return (
		ROLE_BY_NORMALIZED_HEADER.get(normalizedHeader) ??
		ROLE_BY_NORMALIZED_HEADER.get(simplifiedHeader) ??
		findRoleByKeyword(normalizedHeader)
	);
}

function findRoleByKeyword(normalizedHeader: string): ColumnRole {
	const matchingEntry = ROLES_BY_KEYWORD.find(({ keywordPattern }) =>
		keywordPattern.test(normalizedHeader)
	);
	return matchingEntry?.columnRole ?? 'other';
}
