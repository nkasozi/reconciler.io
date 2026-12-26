import { ACCOUNTING_SOFTWARE_SIGNATURES } from './referenceData/accountingSoftwareSignatures';
import type { AccountingSystemSignature } from './referenceData/accountingSystemSignature';
import { STATEMENT_SIGNATURES } from './referenceData/statementSignatures';
import { normalizeHeaderName } from './textNormalization';

// Order matters: when two systems match equally well, the earlier one wins.
export const ACCOUNTING_SYSTEM_SIGNATURES: AccountingSystemSignature[] = [
	...ACCOUNTING_SOFTWARE_SIGNATURES,
	...STATEMENT_SIGNATURES
];

export function detectAccountingSystem(columnNames: string[]): AccountingSystemSignature | null {
	const normalizedColumnNames = new Set(columnNames.map(normalizeHeaderName));
	let bestSignature: AccountingSystemSignature | null = null;
	let bestMatchedHeaderShare = 0;

	for (const signature of ACCOUNTING_SYSTEM_SIGNATURES) {
		const matchedHeaderShare = measureMatchedHeaderShare(signature, normalizedColumnNames);

		if (matchedHeaderShare > bestMatchedHeaderShare) {
			bestSignature = signature;
			bestMatchedHeaderShare = matchedHeaderShare;
		}
	}

	console.log(`[accountingSystems] Detected system: ${bestSignature?.systemName ?? 'none'}`);
	return bestSignature;
}

/** Returns 0 when too few headers match to say anything about the file. */
function measureMatchedHeaderShare(
	signature: AccountingSystemSignature,
	normalizedColumnNames: Set<string>
): number {
	const matchedHeaderCount = signature.distinctiveHeaders.filter((headerName) =>
		normalizedColumnNames.has(headerName)
	).length;
	const isStrongEnough = matchedHeaderCount >= signature.minimumHeadersToMatch;

	return isStrongEnough ? matchedHeaderCount / signature.distinctiveHeaders.length : 0;
}
