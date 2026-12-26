import type { ColumnProfile } from '../columnRoles';
import { normalizeHeaderName } from '../textNormalization';
import type { ColumnSource, FieldRule } from '../types';
import { detectAmountSignMode } from './amountSignEvidence';
import { buildRule, createColumnSource } from './fieldRules';
import { findProfileWithRole, type ProfiledTable } from './profiledTable';

// Files often hold several numbers, such as unit price and tax; these names mean the main one.
const MAIN_AMOUNT_HEADER_PATTERN = /^(amount|net amount|transaction amount|trnamt)/;

export function suggestAmountRule(left: ProfiledTable, right: ProfiledTable): FieldRule | null {
	const leftSource = findAmountSource(left.profiles);
	const rightSource = findAmountSource(right.profiles);
	if (!leftSource || !rightSource) return null;

	const amountSignMode = detectAmountSignMode(left.table, right.table, leftSource, rightSource);
	return buildRule('amount', 'amount', leftSource, rightSource, { amountSignMode });
}

function findAmountSource(profiles: ColumnProfile[]): ColumnSource | null {
	const debitProfile = findProfileWithRole(profiles, 'debit');
	const creditProfile = findProfileWithRole(profiles, 'credit');

	if (debitProfile && creditProfile) {
		return {
			sourceKind: 'debit_minus_credit',
			debitColumnIndex: debitProfile.columnIndex,
			creditColumnIndex: creditProfile.columnIndex
		};
	}

	const amountProfile =
		profiles.find(isMainAmountColumn) ??
		findProfileWithRole(profiles, 'amount') ??
		debitProfile ??
		creditProfile ??
		findProfileWithRole(profiles, 'quantity');

	return amountProfile ? createColumnSource(amountProfile) : null;
}

function isMainAmountColumn(profile: ColumnProfile): boolean {
	return (
		profile.effectiveRole === 'amount' &&
		MAIN_AMOUNT_HEADER_PATTERN.test(normalizeHeaderName(profile.columnName))
	);
}
