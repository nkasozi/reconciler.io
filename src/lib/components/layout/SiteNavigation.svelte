<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { crossfade, slide } from 'svelte/transition';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import BrandLogo from '../BrandLogo.svelte';
	import MenuIcon from './MenuIcon.svelte';
	import { isCurrentPage, NAVIGATION_LINKS, RECONCILE_LINK } from './navigationLinks';

	type SiteNavigationProps = { onWaitlistRequested: () => boolean };

	let { onWaitlistRequested }: SiteNavigationProps = $props();
	let isMenuOpen = $state(false);
	let motionDuration = $derived(prefersReducedMotion.current ? 0 : 260);
	let isOnReconcilePage = $derived(isCurrentPage(RECONCILE_LINK, page.url.pathname));
	// Every other page paints its own colours edge to edge, so the bar floats over them.
	let headerColorClass = $derived(isOnReconcilePage ? 'bg-gray-900' : '');
	let barColorClass = $derived(isOnReconcilePage ? 'bg-gray-800' : 'bg-brand-ink');

	// The highlight glides from the page you were on to the page you opened.
	const [sendHighlight, receiveHighlight] = crossfade({
		duration: () => motionDuration,
		easing: cubicOut
	});

	afterNavigate(closeMenu);

	function closeMenu(): void {
		isMenuOpen = false;
	}

	function toggleMenu(): void {
		isMenuOpen = !isMenuOpen;
	}

	function joinWaitlist(): void {
		closeMenu();
		onWaitlistRequested();
	}

	function closeMenuOnEscape(keyboardEvent: KeyboardEvent): void {
		if (keyboardEvent.key === 'Escape') closeMenu();
	}
</script>

<svelte:window onkeydown={closeMenuOnEscape} />

{#snippet reconcileButton(sizeClass: string)}
	<a
		href={RECONCILE_LINK.href}
		aria-current={isOnReconcilePage ? 'page' : undefined}
		class="group rounded-control bg-brand-orange text-brand-ink hover:bg-brand-mint flex items-center justify-center gap-2 font-bold transition-all duration-200 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:shadow-lg active:scale-95 {sizeClass}"
	>
		{RECONCILE_LINK.label}
		<svg
			viewBox="0 0 16 16"
			class="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
			fill="none"
			stroke="currentColor"
			stroke-width="2.4"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M2 8h12M9 3l5 5-5 5" />
		</svg>
	</a>
{/snippet}

<header class="{headerColorClass} sticky top-0 z-40 px-4 py-3 sm:px-6">
	<nav aria-label="Main" class="rounded-card {barColorClass} mx-auto max-w-[69rem] shadow-xl">
		<div
			class="flex h-16 items-center justify-between gap-4 px-3 md:grid md:grid-cols-[1fr_auto_1fr]"
		>
			<a
				href="/"
				class="rounded-control flex items-center justify-self-start p-1"
				aria-label="Reconciler.io home"
			>
				<BrandLogo isCompact />
			</a>

			<ul class="hidden items-center gap-1 md:flex">
				{#each NAVIGATION_LINKS as link (link.href)}
					{@const isCurrent = isCurrentPage(link, page.url.pathname)}
					<li class="relative">
						{#if isCurrent}
							<span
								class="rounded-control bg-brand-violet absolute inset-0"
								in:receiveHighlight={{ key: 'highlight' }}
								out:sendHighlight={{ key: 'highlight' }}
							></span>
						{/if}
						<a
							href={link.href}
							aria-current={isCurrent ? 'page' : undefined}
							class="rounded-control relative flex h-10 items-center px-4 text-sm font-bold transition-colors duration-200
								{isCurrent ? 'text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'}"
						>
							{link.label}
						</a>
					</li>
				{/each}
			</ul>

			<div class="hidden items-center gap-2 justify-self-end md:flex">
				<button
					type="button"
					class="rounded-control hidden h-10 px-3 text-sm font-bold text-gray-300 transition-colors duration-200 hover:bg-white/10 hover:text-white lg:block"
					onclick={joinWaitlist}
				>
					Join the waitlist
				</button>
				{@render reconcileButton('h-10 px-4 text-sm')}
			</div>

			<button
				type="button"
				class="rounded-control flex h-11 w-11 items-center justify-center text-white transition-colors duration-200 hover:bg-white/10 active:scale-90 md:hidden"
				aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
				aria-expanded={isMenuOpen}
				aria-controls="site-menu"
				onclick={toggleMenu}
			>
				<MenuIcon isOpen={isMenuOpen} />
			</button>
		</div>

		{#if isMenuOpen}
			<div
				id="site-menu"
				class="border-t border-white/15 p-3 md:hidden"
				transition:slide={{ duration: motionDuration, easing: cubicOut }}
			>
				<ul class="space-y-1">
					{#each NAVIGATION_LINKS as link (link.href)}
						{@const isCurrent = isCurrentPage(link, page.url.pathname)}
						<li>
							<a
								href={link.href}
								aria-current={isCurrent ? 'page' : undefined}
								class="rounded-control flex h-12 items-center justify-center text-base font-bold transition-colors duration-200
									{isCurrent ? 'bg-brand-violet text-white' : 'text-gray-200 hover:bg-white/10'}"
							>
								{link.label}
							</a>
						</li>
					{/each}
				</ul>
				<div class="mt-3 grid gap-2">
					{@render reconcileButton('h-12 text-base')}
					<button
						type="button"
						class="rounded-control h-12 bg-white/10 text-base font-bold text-white transition-colors duration-200 hover:bg-white/20"
						onclick={joinWaitlist}
					>
						Join the waitlist
					</button>
				</div>
			</div>
		{/if}
	</nav>
</header>
