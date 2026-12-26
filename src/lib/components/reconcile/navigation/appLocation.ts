import type { DetailTab } from '../workspace/workspaceState.svelte';

export type MatchLocation = {
	view: 'match';
	matchNumber: number | null;
	detailTab: DetailTab;
	reconciliationId: string | null;
};

export type AppLocation = { view: 'start' } | MatchLocation;

export const RECONCILE_PATH = '/reconcile';
export const START_LOCATION: AppLocation = { view: 'start' };
const EXAMPLE_PARAMETER = 'example';

export function buildExampleUrl(exampleId: string): string {
	return `${RECONCILE_PATH}?${new URLSearchParams({ [EXAMPLE_PARAMETER]: exampleId })}`;
}

export function readExampleId(url: URL): string | null {
	return url.searchParams.get(EXAMPLE_PARAMETER);
}

export function buildLocationKey(location: AppLocation): string {
	if (location.view === 'start') return 'start';

	const { matchNumber, detailTab, reconciliationId } = location;
	return ['match', matchNumber, detailTab, reconciliationId].join('|');
}

export function areLocationsEqual(
	firstLocation: AppLocation | null,
	secondLocation: AppLocation | null
): boolean {
	if (!firstLocation || !secondLocation) return firstLocation === secondLocation;
	return buildLocationKey(firstLocation) === buildLocationKey(secondLocation);
}

export function buildUrlForLocation(location: AppLocation): string {
	if (location.view === 'start') return RECONCILE_PATH;
	const searchParameters = new URLSearchParams();
	if (location.reconciliationId) searchParameters.set('r', location.reconciliationId);
	searchParameters.set('match', String(location.matchNumber ?? 'none'));
	if (location.detailTab === 'links') searchParameters.set('show', 'links');
	return `${RECONCILE_PATH}?${searchParameters}`;
}

function readMatchNumber(matchText: string | null): number | null {
	const matchNumber = Number(matchText);
	const isUsableMatchNumber = Number.isInteger(matchNumber) && matchNumber > 0;
	return isUsableMatchNumber ? matchNumber : null;
}

/** Also reads "step" and "view", so links saved before the redesign keep working. */
export function readLocationFromUrl(url: URL): AppLocation {
	const { searchParams } = url;
	const reconciliationId = searchParams.get('r');
	const matchText = searchParams.get('match') ?? searchParams.get('step');
	const shownTab = searchParams.get('show') ?? searchParams.get('view');

	const isStartAddress = !reconciliationId && matchText === null;
	if (isStartAddress) return START_LOCATION;

	return {
		view: 'match',
		matchNumber: readMatchNumber(matchText),
		detailTab: shownTab === 'links' ? 'links' : 'results',
		reconciliationId
	};
}

export function describeLocationForBackButton(location: AppLocation): string {
	if (location.view === 'start') return 'Home';
	if (location.matchNumber === null) return 'Board';

	const matchName = `Match ${location.matchNumber}`;
	return location.detailTab === 'links' ? `${matchName} links` : matchName;
}

/** The first autosave gives the same screen an id, which should not add a step to Back. */
export function isOnlyGainingSavedId(
	sessionLocation: AppLocation,
	historyLocation: AppLocation
): boolean {
	if (sessionLocation.view === 'start' || historyLocation.view === 'start') return false;
	if (historyLocation.reconciliationId) return false;

	return areLocationsEqual({ ...sessionLocation, reconciliationId: null }, historyLocation);
}
