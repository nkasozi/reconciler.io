import type { ReconciliationLibrary } from '../history/reconciliationLibrary.svelte';
import { START_LOCATION, type AppLocation, type MatchLocation } from '../navigation/appLocation';
import { applyLocationToWorkspace } from '../navigation/workspaceLocations';
import type { WorkspaceSession } from '../workspace/workspaceSession.svelte';

export type SavedWorkDependencies = {
	workspace: WorkspaceSession;
	library: ReconciliationLibrary;
};

function buildDefaultLocation(reconciliationId: string): MatchLocation {
	return {
		view: 'match',
		matchNumber: null,
		detailTab: 'results',
		reconciliationId
	};
}

/** Opening, renaming and deleting saved work, and the drawer that lists it. */
export function createSavedWorkActions({ workspace, library }: SavedWorkDependencies) {
	const { session } = workspace;
	let isDrawerOpen = $state(false);

	function openDrawer(): boolean {
		isDrawerOpen = true;
		return true;
	}

	function closeDrawer(): boolean {
		isDrawerOpen = false;
		return true;
	}

	function startNew(): boolean {
		closeDrawer();
		workspace.clearWorkspace();
		session.phase = 'start';
		return true;
	}

	async function restoreSaved(
		reconciliationId: string,
		requestedLocation: AppLocation
	): Promise<boolean> {
		try {
			await library.openSavedReconciliation(reconciliationId);
			applyLocationToWorkspace(workspace, requestedLocation);
			return true;
		} catch (error) {
			console.error('[savedWorkActions] Could not open a saved reconciliation', error);
			startNew();
			session.friendlyErrorMessage =
				error instanceof Error ? error.message : 'Could not open that reconciliation.';
			return false;
		}
	}

	function openSaved(reconciliationId: string): boolean {
		closeDrawer();
		void restoreSaved(reconciliationId, buildDefaultLocation(reconciliationId));
		return true;
	}

	function renameSaved(reconciliationId: string, newTitle: string): boolean {
		void library.renameSavedReconciliation(reconciliationId, newTitle);
		return true;
	}

	function renameCurrent(newTitle: string): boolean {
		if (!session.reconciliationId) return false;
		return renameSaved(session.reconciliationId, newTitle);
	}

	function deleteSaved(reconciliationId: string): boolean {
		if (reconciliationId === session.reconciliationId) startNew();
		void library.deleteSavedReconciliation(reconciliationId);
		return true;
	}

	/** Back and forward can cross from one saved reconciliation to another. */
	function goToLocation(requestedLocation: AppLocation): AppLocation {
		closeDrawer();
		if (requestedLocation.view === 'start') {
			return applyLocationToWorkspace(workspace, START_LOCATION);
		}

		const { reconciliationId } = requestedLocation;
		if (reconciliationId === null || reconciliationId === session.reconciliationId) {
			return applyLocationToWorkspace(workspace, requestedLocation);
		}

		void restoreSaved(reconciliationId, requestedLocation);
		return requestedLocation;
	}

	return {
		get isDrawerOpen(): boolean {
			return isDrawerOpen;
		},
		openDrawer,
		closeDrawer,
		startNew,
		openSaved,
		renameSaved,
		renameCurrent,
		deleteSaved,
		goToLocation
	};
}
