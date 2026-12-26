import type { EngineRequest, EngineResponse } from '$lib/ports/matchingEngine';

// The id lets the page match each answer to its question, since answers can arrive out of order.
export type WorkerRequestEnvelope = { requestId: number; request: EngineRequest };

export type WorkerResponseEnvelope =
	| { requestId: number; isSuccess: true; response: EngineResponse }
	| { requestId: number; isSuccess: false; errorMessage: string };
