import { buildColumnOptions, encodeColumnSource } from '$lib/engine/planEditing';
import type { FieldRule, MatchPlan } from '$lib/engine/types';
import type { TableOverview } from '$lib/ports/matchingEngine';

export type LinkSide = 'left' | 'right';

/** A 'pair' link decides which rows belong together; a 'check' link only compares them. */
export type LinkRole = 'pair' | 'check';

export type LinkView = {
	ruleId: string;
	role: LinkRole;
	leftValue: string;
	rightValue: string;
	rule: FieldRule;
};

/** One column of one table. `encodedValue` is the form `encodeColumnSource` gives. */
export type LinkerColumn = { side: LinkSide; encodedValue: string };

const COLUMN_KEY_SEPARATOR = '|';

export function listLinks(plan: MatchPlan): LinkView[] {
	return [
		...plan.keyRules.map((rule) => toLinkView(rule, 'pair')),
		...plan.compareRules.map((rule) => toLinkView(rule, 'check'))
	];
}

function toLinkView(rule: FieldRule, role: LinkRole): LinkView {
	return {
		ruleId: rule.ruleId,
		role,
		leftValue: encodeColumnSource(rule.leftSource),
		rightValue: encodeColumnSource(rule.rightSource),
		rule
	};
}

export function findLink(links: LinkView[], ruleId: string | null | undefined): LinkView | null {
	return links.find((link) => link.ruleId === ruleId) ?? null;
}

export function readLinkValue(link: LinkView, side: LinkSide): string {
	return side === 'left' ? link.leftValue : link.rightValue;
}

export function findOppositeSide(side: LinkSide): LinkSide {
	return side === 'left' ? 'right' : 'left';
}

export function isSameColumn(first: LinkerColumn | null, second: LinkerColumn | null): boolean {
	return first?.side === second?.side && first?.encodedValue === second?.encodedValue;
}

export function buildColumnKey({ side, encodedValue }: LinkerColumn): string {
	return `${side}${COLUMN_KEY_SEPARATOR}${encodedValue}`;
}

export function parseColumnKey(columnKey: string): LinkerColumn {
	const [side, encodedValue] = columnKey.split(COLUMN_KEY_SEPARATOR);
	return { side: side as LinkSide, encodedValue };
}

export function describeLinkColumns(
	link: LinkView,
	leftOverview: TableOverview,
	rightOverview: TableOverview
): string {
	const leftLabel = findColumnLabel(leftOverview, link.leftValue);
	const rightLabel = findColumnLabel(rightOverview, link.rightValue);
	return `${leftLabel} ↔ ${rightLabel}`;
}

function findColumnLabel(tableOverview: TableOverview, encodedValue: string): string {
	const matchingOption = buildColumnOptions(tableOverview).find(
		(columnOption) => columnOption.optionValue === encodedValue
	);
	return matchingOption?.optionLabel ?? 'Column';
}
