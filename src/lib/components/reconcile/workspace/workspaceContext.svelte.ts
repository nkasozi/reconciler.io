import type { MatchingEngineGateway } from '$lib/ports/matchingEngine';
import type { DocumentPreparer } from '$lib/ports/tableFileReader';
import { createFileIntake, type FileIntake } from './fileIntake.svelte';
import { describeErrorForPeople } from './friendlyErrors';
import { createStageRunner, type StageRunner } from './stageRunner.svelte';
import { createWorkQueue, type WorkQueue } from './workQueue';
import { createWorkspaceHistory, type WorkspaceHistory } from './workspaceHistory.svelte';
import { createWorkspaceState, type WorkspaceState } from './workspaceState.svelte';

export type WorkspaceSessionDependencies = {
	getMatchingEngine: () => MatchingEngineGateway | null;
	documentPreparer: DocumentPreparer;
};

export type AnnouncementOptions = { canUndo: boolean };

/** Everything the workspace's action modules share. */
export type WorkspaceContext = WorkQueue & {
	session: WorkspaceState;
	stageRunner: StageRunner;
	fileIntake: FileIntake;
	history: WorkspaceHistory;
	announce: (noticeText: string, options?: AnnouncementOptions) => boolean;
};

export function createWorkspaceContext({
	getMatchingEngine,
	documentPreparer
}: WorkspaceSessionDependencies): WorkspaceContext {
	const session = createWorkspaceState();
	const stageRunner = createStageRunner(session, getMatchingEngine);
	const fileIntake = createFileIntake({ session, stageRunner, documentPreparer });
	const history = createWorkspaceHistory(session);
	const { doInOrder } = createWorkQueue({
		onStarted: showWorkStarted,
		onFailed: showWorkFailed,
		onFinished: showWorkFinished
	});
	let announcementCount = 0;

	function showWorkStarted(busyMessage: string): boolean {
		session.busyMessage = busyMessage;
		session.friendlyErrorMessage = '';
		return true;
	}

	function showWorkFailed(error: unknown): boolean {
		session.friendlyErrorMessage = describeErrorForPeople(error);
		return true;
	}

	function showWorkFinished(): boolean {
		session.busyMessage = '';
		return true;
	}

	function announce(
		noticeText: string,
		{ canUndo }: AnnouncementOptions = { canUndo: true }
	): boolean {
		announcementCount += 1;
		session.notice = {
			noticeId: announcementCount,
			noticeText,
			canUndo
		};
		return true;
	}

	return {
		session,
		stageRunner,
		fileIntake,
		history,
		doInOrder,
		announce
	};
}
