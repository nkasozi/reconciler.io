<script lang="ts">
	import type { FieldRule } from '$lib/engine/types';
	import { riseIn } from '../motion';
	import type { LinkRole, LinkView } from './linkerModel';
	import RuleSettingsFields from './RuleSettingsFields.svelte';

	type LinkSettingsPanelProps = {
		link: LinkView;
		linkTitle: string;
		onRoleChanged: (ruleId: string, newRole: LinkRole) => boolean;
		onRuleChanged: (updatedRule: FieldRule) => boolean;
		onRemoved: (ruleId: string) => boolean;
		onClosed: () => boolean;
	};

	type RoleOption = {
		role: LinkRole;
		roleLabel: string;
		roleHint: string;
		chosenClass: string;
	};

	let {
		link,
		linkTitle,
		onRoleChanged,
		onRuleChanged,
		onRemoved,
		onClosed
	}: LinkSettingsPanelProps = $props();

	const ROLE_OPTIONS: RoleOption[] = [
		{
			role: 'pair',
			roleLabel: '🔗 Pair rows by this',
			roleHint: 'Rows are paired when these are the same',
			chosenClass: 'bg-green-500 text-gray-900 shadow-lg'
		},
		{
			role: 'check',
			roleLabel: '✓ Check it agrees',
			roleHint: 'After pairing, flag rows where these differ',
			chosenClass: 'bg-blue-500 text-gray-900 shadow-lg'
		}
	];
	const RESTING_OPTION_CLASS = 'bg-gray-800 text-gray-300 hover:bg-gray-700';

	let accentClass = $derived(link.role === 'pair' ? 'border-green-500' : 'border-blue-500');
</script>

{#snippet roleButton(roleOption: RoleOption)}
	{@const isChosen = link.role === roleOption.role}
	<button
		type="button"
		onclick={() => onRoleChanged(link.ruleId, roleOption.role)}
		class="rounded-control p-2.5 text-left transition-all duration-200 active:scale-95 {isChosen
			? roleOption.chosenClass
			: RESTING_OPTION_CLASS}"
	>
		<span class="block text-sm font-bold">{roleOption.roleLabel}</span>
		<span class="block text-[11px] {isChosen ? 'text-gray-900' : 'text-gray-400'}">
			{roleOption.roleHint}
		</span>
	</button>
{/snippet}

<div
	class="rounded-card mt-4 border-l-4 bg-gray-900 p-4 shadow-xl {accentClass}"
	in:riseIn={{ distance: 10 }}
>
	<div class="mb-3 flex items-start justify-between gap-3">
		<p class="text-sm font-bold text-white">{linkTitle}</p>
		<button
			type="button"
			class="rounded-control px-2 text-lg leading-none text-gray-400 transition hover:bg-gray-700 hover:text-white"
			aria-label="Close link settings"
			onclick={onClosed}
		>
			×
		</button>
	</div>

	<div class="grid grid-cols-2 gap-2">
		{#each ROLE_OPTIONS as roleOption (roleOption.role)}
			{@render roleButton(roleOption)}
		{/each}
	</div>

	<div class="mt-3 flex flex-wrap items-end gap-3">
		<RuleSettingsFields rule={link.rule} role={link.role} {onRuleChanged} />
		<button
			type="button"
			class="rounded-control ml-auto px-3 py-2 text-sm font-semibold text-red-400 transition-all hover:bg-red-400 hover:text-gray-900 active:scale-90"
			onclick={() => onRemoved(link.ruleId)}
		>
			Unlink
		</button>
	</div>
</div>
