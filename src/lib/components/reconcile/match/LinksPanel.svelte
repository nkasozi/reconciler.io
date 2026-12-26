<script lang="ts">
	import { decodeColumnSource } from '$lib/engine/planEditing';
	import type { MatchPlan } from '$lib/engine/types';
	import type { StageInput, TableLabels } from '$lib/engine/workflowTypes';
	import ColumnLinker from '../linker/ColumnLinker.svelte';
	import type { LinkSide } from '../linker/linkerModel';
	import { riseIn } from '../motion';
	import { listInputSources } from '../workflow/inputSources';
	import StageInputPicker from '../workflow/StageInputPicker.svelte';
	import type { StageState } from '../workflow/workflowModel';
	import type { WorkspaceSession } from '../workspace/workspaceSession.svelte';
	import { canPairLeftoversByAmount } from './leftoverPairing';
	import LeftoverPairing from './LeftoverPairing.svelte';

	type LinksPanelProps = {
		workspace: WorkspaceSession;
		stage: StageState;
		labels: TableLabels;
	};

	let { workspace, stage, labels }: LinksPanelProps = $props();

	const session = workspace.session;

	let sourceOptions = $derived(listInputSources(session.files, session.stages, stage.stageNumber));
	let hasPairLink = $derived(stage.plan.keyRules.length > 0);
	let isConfident = $derived(hasPairLink && stage.confidenceLevel !== 'low');
	let hasDoubtfulLinks = $derived(
		stage.confidenceLevel === 'low' && stage.suggestedRuleIds.length > 0
	);

	function changePlan(updatedPlan: MatchPlan): boolean {
		return workspace.changePlan(stage.stageId, updatedPlan);
	}

	function confirmRule(ruleId: string): boolean {
		return workspace.confirmRule(stage.stageId, ruleId);
	}

	function changeLeftInput(leftInput: StageInput): boolean {
		void workspace.changeStageInputs(stage.stageId, leftInput, stage.rightInput);
		return true;
	}

	function changeRightInput(rightInput: StageInput): boolean {
		void workspace.changeStageInputs(stage.stageId, stage.leftInput, rightInput);
		return true;
	}

	async function requestPartnerScores(
		side: LinkSide,
		encodedValue: string,
		partnerValues: string[]
	): Promise<number[]> {
		const [sourceInput, targetInput] =
			side === 'left' ? [stage.leftInput, stage.rightInput] : [stage.rightInput, stage.leftInput];

		const response = await workspace.stageRunner
			.requireMatchingEngine()
			.sendRequest<'column_partners_scored'>({
				requestType: 'score_column_partners',
				sourceInput: $state.snapshot(sourceInput),
				targetInput: $state.snapshot(targetInput),
				source: decodeColumnSource(encodedValue),
				targetSources: partnerValues.map(decodeColumnSource)
			});
		return response.partnerScores;
	}
</script>

{#snippet leftPicker()}
	<StageInputPicker
		sideTitle={labels.leftLabel}
		stageInput={stage.leftInput}
		{sourceOptions}
		accentClass="text-blue-300"
		onInputChanged={changeLeftInput}
	/>
{/snippet}

{#snippet rightPicker()}
	<StageInputPicker
		sideTitle={labels.rightLabel}
		stageInput={stage.rightInput}
		{sourceOptions}
		accentClass="text-red-300"
		onInputChanged={changeRightInput}
	/>
{/snippet}

<section class="space-y-3" in:riseIn={{ distance: 12 }} aria-label="How these are matched">
	<p
		class="mx-auto max-w-2xl text-center text-sm text-balance {isConfident
			? 'text-gray-300'
			: 'font-semibold text-orange-300'}"
	>
		{#if !hasPairLink}
			Show us one column that is the same in both, like a reference or invoice number. Drag it
			across to its partner.
		{:else if hasDoubtfulLinks}
			We're not sure about these. Drag a column to its true partner if a line looks wrong.
		{:else}
			Drag a column across to link it, or drag the end of a line to move it.
			<strong class="text-green-400">Green</strong>
			pairs the rows, <strong class="text-blue-400">blue</strong> checks they agree. Results below update
			as you go.
		{/if}
	</p>

	{#if stage.leftOverview && stage.rightOverview}
		<ColumnLinker
			plan={stage.plan}
			leftOverview={stage.leftOverview}
			rightOverview={stage.rightOverview}
			leftLabel={labels.leftLabel}
			rightLabel={labels.rightLabel}
			suggestedRuleIds={stage.suggestedRuleIds}
			onPlanChanged={changePlan}
			onRuleConfirmed={confirmRule}
			{requestPartnerScores}
			leftHeader={leftPicker}
			rightHeader={rightPicker}
		/>
	{:else}
		<div class="rounded-card h-64 animate-pulse bg-gray-800" aria-busy="true"></div>
	{/if}

	{#if canPairLeftoversByAmount(stage.plan)}
		<LeftoverPairing plan={stage.plan} onPlanChanged={changePlan} />
	{/if}
</section>
