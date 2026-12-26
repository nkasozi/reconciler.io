import { untrack } from 'svelte';
import { afterNavigate, pushState, replaceState } from '$app/navigation';
import { page } from '$app/state';
import {
	areLocationsEqual,
	buildLocationKey,
	isOnlyGainingSavedId,
	readExampleId,
	buildUrlForLocation,
	readLocationFromUrl,
	type AppLocation
} from './appLocation';

export type HistorySyncDependencies = {
	readSessionLocation: () => AppLocation | null;
	applyLocation: (requestedLocation: AppLocation) => AppLocation;
	isBusyWorking: () => boolean;
};

function readHistoryLocation(): AppLocation {
	return page.state.appLocation ?? readLocationFromUrl(page.url);
}

/**
 * An example link opens its example each time it is visited, so leaving it in the history would
 * trap the Back button. `page.url` keeps the old address after a replace, hence the state check.
 */
function isStandingOnExampleLink(): boolean {
	return !page.state.appLocation && readExampleId(page.url) !== null;
}

/**
 * Keeps the address bar and the workspace in step, in both directions.
 * `lastSyncedLocationKey` is what stops each side from echoing the other's change back.
 */
export function createHistorySync({
	readSessionLocation,
	applyLocation,
	isBusyWorking
}: HistorySyncDependencies) {
	let lastSyncedLocationKey: string | null = null;
	let isRouterReady = $state(false);

	// SvelteKit refuses history changes until its first navigation has finished.
	afterNavigate(() => {
		isRouterReady = true;
	});

	function replaceHistoryEntry(location: AppLocation): boolean {
		replaceState(buildUrlForLocation(location), {
			appLocation: location,
			previousLocation: page.state.previousLocation ?? null
		});
		return true;
	}

	function addHistoryEntry(location: AppLocation, previousLocation: AppLocation): boolean {
		pushState(buildUrlForLocation(location), {
			appLocation: location,
			previousLocation
		});
		return true;
	}

	function followHistory(historyLocation: AppLocation): boolean {
		if (buildLocationKey(historyLocation) === lastSyncedLocationKey) return false;

		const isInterruptingWork = isBusyWorking() && lastSyncedLocationKey !== null;
		if (isInterruptingWork) {
			console.log('[historySync] Ignoring a back/forward press while work is running');
			return false;
		}

		const appliedLocation = applyLocation(historyLocation);
		lastSyncedLocationKey = buildLocationKey(appliedLocation);
		if (areLocationsEqual(appliedLocation, historyLocation)) return true;

		console.log('[historySync] That address is not available, showing the closest one instead');
		return replaceHistoryEntry(appliedLocation);
	}

	function followSession(sessionLocation: AppLocation): boolean {
		const sessionLocationKey = buildLocationKey(sessionLocation);
		if (sessionLocationKey === lastSyncedLocationKey) return false;

		lastSyncedLocationKey = sessionLocationKey;
		const historyLocation = readHistoryLocation();
		const isSameStep =
			isStandingOnExampleLink() || isOnlyGainingSavedId(sessionLocation, historyLocation);
		return isSameStep
			? replaceHistoryEntry(sessionLocation)
			: addHistoryEntry(sessionLocation, historyLocation);
	}

	$effect(() => {
		if (!isRouterReady) return;

		const historyLocation = readHistoryLocation();
		untrack(() => followHistory(historyLocation));
	});

	$effect(() => {
		if (!isRouterReady) return;

		const sessionLocation = readSessionLocation();
		if (sessionLocation) untrack(() => followSession(sessionLocation));
	});

	return {
		get previousLocation(): AppLocation | null {
			return page.state.previousLocation ?? null;
		}
	};
}

export type HistorySync = ReturnType<typeof createHistorySync>;
