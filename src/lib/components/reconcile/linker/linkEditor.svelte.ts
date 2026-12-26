import type { FieldRule, MatchPlan } from '$lib/engine/types';
import type { TableOverview } from '$lib/ports/matchingEngine';
import { addLinkToPlan, changeLinkRole, removeLink, replaceLinkRule } from './linkEditing';
import { findCurvePoint, type ScreenPoint } from './linkGeometry';
import type { LinkerColumn, LinkRole } from './linkerModel';
import { moveLinkEndpoint } from './linkRewiring';
import { toContainerPoint } from './pointerDragTracking';

export type LinkEditorDependencies = {
	getPlan: () => MatchPlan;
	getLeftOverview: () => TableOverview;
	getContainerElement: () => HTMLElement | undefined;
	findAnchor: (column: LinkerColumn) => ScreenPoint | null;
	onPlanChanged: (updatedPlan: MatchPlan) => boolean;
	onRuleConfirmed: (ruleId: string) => boolean;
};

export type OpenPopover = { ruleId: string; anchorPoint: ScreenPoint };

const MIDDLE_OF_CURVE = 0.5;

/**
 * Applies every change a person makes to a link, and remembers which link's popover and settings
 * are open. Touching a suggested link confirms it, because the person has now looked at it.
 */
export function createLinkEditor(dependencies: LinkEditorDependencies) {
	let popover = $state<OpenPopover | null>(null);
	let settingsRuleId = $state<string | null>(null);

	function createLink(leftValue: string, rightValue: string): boolean {
		const { updatedPlan, ruleId } = addLinkToPlan(
			dependencies.getPlan(),
			leftValue,
			rightValue,
			dependencies.getLeftOverview()
		);

		const leftAnchor = dependencies.findAnchor({ side: 'left', encodedValue: leftValue });
		const rightAnchor = dependencies.findAnchor({ side: 'right', encodedValue: rightValue });
		popover =
			leftAnchor && rightAnchor
				? { ruleId, anchorPoint: findCurvePoint(leftAnchor, rightAnchor, MIDDLE_OF_CURVE) }
				: null;

		dependencies.onRuleConfirmed(ruleId);
		return dependencies.onPlanChanged(updatedPlan);
	}

	function moveLinkEnd(ruleId: string, newColumn: LinkerColumn): boolean {
		const { updatedPlan, moveOutcome } = moveLinkEndpoint(
			dependencies.getPlan(),
			ruleId,
			newColumn,
			dependencies.getLeftOverview()
		);

		switch (moveOutcome) {
			case 'moved':
				dependencies.onRuleConfirmed(ruleId);
				return dependencies.onPlanChanged(updatedPlan);
			case 'merged_into_existing_link':
				closePopover();
				return dependencies.onPlanChanged(updatedPlan);
			case 'unchanged':
			case 'link_not_found':
				return false;
		}
	}

	function changeRole(ruleId: string, newRole: LinkRole): boolean {
		dependencies.onRuleConfirmed(ruleId);
		return dependencies.onPlanChanged(changeLinkRole(dependencies.getPlan(), ruleId, newRole));
	}

	function changeRule(updatedRule: FieldRule): boolean {
		dependencies.onRuleConfirmed(updatedRule.ruleId);
		return dependencies.onPlanChanged(replaceLinkRule(dependencies.getPlan(), updatedRule));
	}

	function unlink(ruleId: string): boolean {
		closePopover();
		if (settingsRuleId === ruleId) closeSettings();
		return dependencies.onPlanChanged(removeLink(dependencies.getPlan(), ruleId));
	}

	function unlinkOpenLink(): boolean {
		return popover ? unlink(popover.ruleId) : false;
	}

	function keepSuggestion(ruleId: string): boolean {
		dependencies.onRuleConfirmed(ruleId);
		return closePopover();
	}

	function togglePopover(ruleId: string, clientPoint: ScreenPoint): boolean {
		const containerElement = dependencies.getContainerElement();
		if (!containerElement) return false;

		const isAlreadyOpen = popover?.ruleId === ruleId;
		popover = isAlreadyOpen
			? null
			: { ruleId, anchorPoint: toContainerPoint(containerElement, clientPoint) };
		return true;
	}

	function closePopover(): boolean {
		popover = null;
		return true;
	}

	function openSettings(ruleId: string): boolean {
		settingsRuleId = ruleId;
		return closePopover();
	}

	function closeSettings(): boolean {
		settingsRuleId = null;
		return true;
	}

	return {
		get popover() {
			return popover;
		},
		get settingsRuleId() {
			return settingsRuleId;
		},
		createLink,
		moveLinkEnd,
		changeRole,
		changeRule,
		unlink,
		unlinkOpenLink,
		keepSuggestion,
		togglePopover,
		closePopover,
		openSettings,
		closeSettings
	};
}
