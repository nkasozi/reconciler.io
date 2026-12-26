import type { EngineResponse, MatchingEngineGateway } from '$lib/ports/matchingEngine';
import type { WorkerRequestEnvelope, WorkerResponseEnvelope } from './workerMessages';

type PendingRequest = {
	resolveRequest: (response: EngineResponse) => void;
	rejectRequest: (error: Error) => void;
};

const WORKER_CRASH_MESSAGE = 'Something went wrong while processing your files. Please try again.';

export function createWebWorkerMatchingEngine(): MatchingEngineGateway {
	const worker = new Worker(new URL('./reconcile.worker.ts', import.meta.url), { type: 'module' });
	const pendingRequests = new Map<number, PendingRequest>();
	let nextRequestId = 1;

	worker.onmessage = (messageEvent: MessageEvent<WorkerResponseEnvelope>): void => {
		const envelope = messageEvent.data;
		const pendingRequest = pendingRequests.get(envelope.requestId);
		if (!pendingRequest) return;

		pendingRequests.delete(envelope.requestId);
		if (envelope.isSuccess) pendingRequest.resolveRequest(envelope.response);
		else pendingRequest.rejectRequest(new Error(envelope.errorMessage));
	};

	worker.onerror = (errorEvent: ErrorEvent): void => {
		console.error('[webWorkerMatchingEngine] Worker crashed', errorEvent.message);
		for (const pendingRequest of pendingRequests.values())
			pendingRequest.rejectRequest(new Error(WORKER_CRASH_MESSAGE));
		pendingRequests.clear();
	};

	return {
		sendRequest: (request) =>
			new Promise((resolveRequest, rejectRequest) => {
				const requestId = nextRequestId++;
				pendingRequests.set(requestId, {
					// The caller names the response type it expects, which the worker's answer cannot prove.
					resolveRequest: resolveRequest as PendingRequest['resolveRequest'],
					rejectRequest
				});
				worker.postMessage({ requestId, request } satisfies WorkerRequestEnvelope);
			}),

		terminate: () => {
			worker.terminate();
			return true;
		}
	};
}
