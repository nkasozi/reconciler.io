import type { EngineRequest, EngineResponse } from '$lib/ports/matchingEngine';
import type { TableFileReader } from '$lib/ports/tableFileReader';
import type { WorkbookWriter } from '$lib/ports/workbookWriter';
import { createEngineMemory } from './engineMemory';
import { scorePartnersOfColumn, suggestStagePlan } from './planningRequests';
import { exportExcel, readResultGrid, readResultPage } from './resultRequests';
import { runStage } from './stageRequests';
import { addFile, removeTable } from './tableRequests';

type MatchingEngineServiceDependencies = {
	readTableFile: TableFileReader;
	writeWorkbook: WorkbookWriter;
};

export type MatchingEngineService = {
	handleRequest: (request: EngineRequest) => Promise<EngineResponse>;
};

/** Answers every request the page can make, without knowing that it runs inside a web worker. */
export function createMatchingEngineService({
	readTableFile,
	writeWorkbook
}: MatchingEngineServiceDependencies): MatchingEngineService {
	const memory = createEngineMemory();

	async function handleRequest(request: EngineRequest): Promise<EngineResponse> {
		switch (request.requestType) {
			case 'add_file':
				return addFile(memory, request, readTableFile);
			case 'remove_table':
				return removeTable(memory, request);
			case 'suggest_stage_plan':
				return suggestStagePlan(memory, request);
			case 'score_column_partners':
				return scorePartnersOfColumn(memory, request);
			case 'run_stage':
				return runStage(memory, request);
			case 'get_result_grid':
				return readResultGrid(memory, request);
			case 'get_result_page':
				return readResultPage(memory, request);
			case 'export_excel':
				return exportExcel(memory, request, writeWorkbook);
		}
	}

	return { handleRequest };
}
