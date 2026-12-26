import type { WorkspaceSession } from '../workspace/workspaceSession.svelte';
import { START_LOCATION, type AppLocation } from './appLocation';

const FEWEST_FILES_TO_SHOW_A_WORKSPACE = 2;

export function readSessionLocation(session: WorkspaceSession['session']): AppLocation | null {
	switch (session.phase) {
		case 'start':
			return START_LOCATION;
		case 'opening':
			return null;
		case 'workspace': {
			const activeStage = session.stages.find((stage) => stage.stageId === session.activeStageId);
			return {
				view: 'match',
				matchNumber: activeStage?.stageNumber ?? null,
				detailTab: activeStage ? session.detailTab : 'results',
				reconciliationId: session.reconciliationId
			};
		}
	}
}

/** Returns where we ended up, which differs from the request when that match is gone. */
export function applyLocationToWorkspace(
	workspace: WorkspaceSession,
	requestedLocation: AppLocation
): AppLocation {
	const { session } = workspace;
	console.log(`[workspaceLocations] Going to ${requestedLocation.view}`);

	const hasNothingToShow = session.files.length < FEWEST_FILES_TO_SHOW_A_WORKSPACE;
	if (requestedLocation.view === 'start' || hasNothingToShow) {
		session.phase = 'start';
		return START_LOCATION;
	}

	session.phase = 'workspace';
	const { matchNumber, detailTab } = requestedLocation;
	const requestedStage = session.stages.find((stage) => stage.stageNumber === matchNumber);
	const stageToOpen = requestedStage ?? session.stages.at(-1);
	if (stageToOpen) workspace.openStage(stageToOpen.stageId, detailTab);

	return readSessionLocation(session) ?? START_LOCATION;
}
