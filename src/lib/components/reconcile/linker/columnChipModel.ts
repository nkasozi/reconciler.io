import type { ColumnRole } from '$lib/engine/referenceData/headerNamesByRole';
import { decodeColumnSource } from '$lib/engine/planEditing';
import type { TableOverview } from '$lib/ports/matchingEngine';
import { readLinkValue, type LinkerColumn, type LinkRole, type LinkView } from './linkerModel';

export type ChipAppearance =
	| 'armed'
	| 'promising_target'
	| 'possible_target'
	| 'paired'
	| 'checked'
	| 'unlinked';

export type ChipSituation = {
	isArmed: boolean;
	isTargetHighlighted: boolean;
	isPromisingPartner: boolean;
	linkRoles: LinkRole[];
};

// A column sharing at least this share of the lifted column's values is shown as a likely partner.
const PROMISING_PARTNER_SCORE_PERCENT = 20;

export const ROLE_ICONS: Record<ColumnRole, string> = {
	date: '📅',
	reference: '#',
	description: 'Aa',
	amount: '💰',
	debit: '−',
	credit: '+',
	balance: '⚖',
	account: '🗂',
	party: '👤',
	quantity: '📦',
	other: '·'
};

export const CHIP_CLASSES: Record<ChipAppearance, string> = {
	armed: 'z-10 scale-[1.04] bg-blue-500 text-gray-900 shadow-xl',
	promising_target: 'bg-gray-700 text-white ring-2 scale-[1.03] ring-green-500',
	possible_target: 'bg-gray-700 text-white ring-2 ring-gray-600',
	paired: 'bg-green-500 text-gray-900 shadow-md',
	checked: 'bg-gray-700 text-white ring-2 ring-blue-500',
	unlinked: 'bg-gray-900 text-gray-200 hover:bg-gray-700'
};

/** What the person is doing right now outranks how the column is already linked. */
export function chooseChipAppearance(situation: ChipSituation): ChipAppearance {
	if (situation.isArmed) return 'armed';
	if (situation.isTargetHighlighted)
		return situation.isPromisingPartner ? 'promising_target' : 'possible_target';
	if (situation.linkRoles.includes('pair')) return 'paired';
	if (situation.linkRoles.includes('check')) return 'checked';
	return 'unlinked';
}

export function isPromisingScore(partnerScore: number | null): boolean {
	return partnerScore !== null && partnerScore >= PROMISING_PARTNER_SCORE_PERCENT;
}

export function listLinkRoles(links: LinkView[], column: LinkerColumn): LinkRole[] {
	return links
		.filter((link) => readLinkValue(link, column.side) === column.encodedValue)
		.map((link) => link.role);
}

export function readSampleValue(tableOverview: TableOverview, encodedValue: string): string {
	const source = decodeColumnSource(encodedValue);
	if (source.sourceKind !== 'column') return 'combined amount';

	const firstFilledRow = tableOverview.previewRows.find((previewRow) =>
		previewRow[source.columnIndex]?.trim()
	);
	return firstFilledRow?.[source.columnIndex] ?? '';
}

export function readColumnRole(tableOverview: TableOverview, encodedValue: string): ColumnRole {
	const source = decodeColumnSource(encodedValue);
	if (source.sourceKind !== 'column') return 'amount';
	return tableOverview.columnRoles[source.columnIndex] ?? 'other';
}
