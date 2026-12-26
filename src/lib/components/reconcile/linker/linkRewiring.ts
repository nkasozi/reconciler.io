import { decodeColumnSource } from '$lib/engine/planEditing';
import { buildRule } from '$lib/engine/planning/fieldRules';
import type { FieldRule, MatchPlan } from '$lib/engine/types';
import type { TableOverview } from '$lib/ports/matchingEngine';
import {
	chooseFieldKindForLink,
	reconnectFallback,
	removeLink,
	replaceLinkRule
} from './linkEditing';
import { listLinks, type LinkerColumn, type LinkView } from './linkerModel';

export type EndpointMoveOutcome =
	| 'moved'
	| 'merged_into_existing_link'
	| 'unchanged'
	| 'link_not_found';

export type EndpointMoveResult = { updatedPlan: MatchPlan; moveOutcome: EndpointMoveOutcome };

type LinkedColumns = { leftValue: string; rightValue: string };

/** Moves one end of a link onto `newColumn`, whose side says which end moves. */
export function moveLinkEndpoint(
	plan: MatchPlan,
	ruleId: string,
	newColumn: LinkerColumn,
	leftOverview: TableOverview
): EndpointMoveResult {
	const links = listLinks(plan);
	const movingLink = links.find((link) => link.ruleId === ruleId);
	if (!movingLink) {
		console.warn(`[linkRewiring] Tried to move an end of link ${ruleId}, but it no longer exists`);
		return { updatedPlan: plan, moveOutcome: 'link_not_found' };
	}

	const newColumns = chooseNewColumns(movingLink, newColumn);
	if (connectsColumns(movingLink, newColumns)) {
		console.log(`[linkRewiring] Link ${ruleId} was dropped back where it started`);
		return { updatedPlan: plan, moveOutcome: 'unchanged' };
	}

	// The moving link does not connect the new columns yet, so any match is a different link.
	const isAlreadyLinked = links.some((link) => connectsColumns(link, newColumns));
	if (isAlreadyLinked) {
		console.log(
			`[linkRewiring] ${newColumns.leftValue} → ${newColumns.rightValue} is already linked, so link ${ruleId} is folded into it`
		);
		return { updatedPlan: removeLink(plan, ruleId), moveOutcome: 'merged_into_existing_link' };
	}

	const rebuiltRule = rebuildRuleForColumns(movingLink, newColumns, leftOverview);
	console.log(
		`[linkRewiring] Moved the ${newColumn.side} end of ${ruleId}: ${newColumns.leftValue} → ${newColumns.rightValue} (${rebuiltRule.fieldKind})`
	);
	return { updatedPlan: swapInRebuiltRule(plan, movingLink, rebuiltRule), moveOutcome: 'moved' };
}

function chooseNewColumns(
	{ leftValue, rightValue }: LinkView,
	newColumn: LinkerColumn
): LinkedColumns {
	return newColumn.side === 'left'
		? { leftValue: newColumn.encodedValue, rightValue }
		: { leftValue, rightValue: newColumn.encodedValue };
}

function connectsColumns(link: LinkView, columns: LinkedColumns): boolean {
	return link.leftValue === columns.leftValue && link.rightValue === columns.rightValue;
}

// Tolerances only make sense for the kind of field they were set on, so a new kind starts afresh.
function rebuildRuleForColumns(
	{ rule, role, ruleId }: LinkView,
	newColumns: LinkedColumns,
	leftOverview: TableOverview
): FieldRule {
	const leftSource = decodeColumnSource(newColumns.leftValue);
	const rightSource = decodeColumnSource(newColumns.rightValue);
	const newFieldKind = chooseFieldKindForLink(role, leftOverview, newColumns.leftValue);
	return newFieldKind === rule.fieldKind
		? { ...rule, leftSource, rightSource }
		: buildRule(ruleId, newFieldKind, leftSource, rightSource);
}

function swapInRebuiltRule(
	plan: MatchPlan,
	movingLink: LinkView,
	rebuiltRule: FieldRule
): MatchPlan {
	const updatedPlan = replaceLinkRule(plan, rebuiltRule);
	const isSameKindOfField = rebuiltRule.fieldKind === movingLink.rule.fieldKind;
	return reconnectFallback(
		isSameKindOfField ? updatedPlan : forgetFallbackRule(updatedPlan, rebuiltRule.ruleId)
	);
}

function forgetFallbackRule(plan: MatchPlan, ruleId: string): MatchPlan {
	const { amountRuleId, dateRuleId } = plan.fallbackMatching;
	return {
		...plan,
		fallbackMatching: {
			...plan.fallbackMatching,
			amountRuleId: amountRuleId === ruleId ? null : amountRuleId,
			dateRuleId: dateRuleId === ruleId ? null : dateRuleId
		}
	};
}
