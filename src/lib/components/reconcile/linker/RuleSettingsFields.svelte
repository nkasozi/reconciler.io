<script lang="ts">
	import { FIELD_KIND_LABELS } from '$lib/engine/planEditing';
	import type { FieldRule } from '$lib/engine/types';
	import type { LinkRole } from './linkerModel';
	import {
		listRuleSettings,
		SIGN_MODE_LABELS,
		withAmountSignMode,
		withAmountTolerance,
		withDateTolerance,
		withFieldKind,
		withTextSimilarity
	} from './ruleSettings';
	import SettingsNumberInput from './SettingsNumberInput.svelte';
	import SettingsSelect from './SettingsSelect.svelte';

	type RuleSettingsFieldsProps = {
		rule: FieldRule;
		role: LinkRole;
		onRuleChanged: (updatedRule: FieldRule) => boolean;
	};

	let { rule, role, onRuleChanged }: RuleSettingsFieldsProps = $props();

	let ruleSettings = $derived(listRuleSettings(rule.fieldKind, role));
</script>

<SettingsSelect
	fieldLabel="Treat values as"
	optionLabels={FIELD_KIND_LABELS}
	value={rule.fieldKind}
	onValueChosen={(chosenValue) => onRuleChanged(withFieldKind(rule, chosenValue))}
/>
{#each ruleSettings as ruleSetting (ruleSetting)}
	{#if ruleSetting === 'amount_tolerance'}
		<SettingsNumberInput
			fieldLabel="Allowed difference"
			min={0}
			step={0.01}
			value={rule.amountTolerance}
			onValueTyped={(typedValue) => onRuleChanged(withAmountTolerance(rule, typedValue))}
		/>
	{:else if ruleSetting === 'amount_sign_mode'}
		<SettingsSelect
			fieldLabel="Signs"
			optionLabels={SIGN_MODE_LABELS}
			value={rule.amountSignMode}
			onValueChosen={(chosenValue) => onRuleChanged(withAmountSignMode(rule, chosenValue))}
		/>
	{:else if ruleSetting === 'date_tolerance'}
		<SettingsNumberInput
			fieldLabel="Allowed days apart"
			min={0}
			step={1}
			value={rule.dateToleranceDays}
			onValueTyped={(typedValue) => onRuleChanged(withDateTolerance(rule, typedValue))}
		/>
	{:else if ruleSetting === 'text_similarity'}
		<SettingsNumberInput
			fieldLabel="How similar (%)"
			min={1}
			max={100}
			step={5}
			value={rule.textSimilarityPercent}
			onValueTyped={(typedValue) => onRuleChanged(withTextSimilarity(rule, typedValue))}
		/>
	{/if}
{/each}
