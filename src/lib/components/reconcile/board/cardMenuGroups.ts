import { fileLetterColor } from '../workflow/fileLetters';
import { labelForTable } from '../workflow/workflowLabels';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';
import type { DraggedCard } from './boardActions';
import { listDropChoices, type BoardTarget, type DropChoice } from './dropChoices';

export type CardMenuChoice = {
	dropKey: string;
	choiceLabel: string;
	badgeText: string;
	badgeClass: string;
};

export type CardMenuGroup = {
	groupTitle: string;
	groupChoices: CardMenuChoice[];
};

type ChoiceKind = DropChoice['choiceKind'];
type FindDropKeys = (target: BoardTarget, choiceKind: ChoiceKind) => string[];

function toMenuChoices(
	dropKeys: string[],
	appearance: Omit<CardMenuChoice, 'dropKey'>
): CardMenuChoice[] {
	return dropKeys.map((dropKey) => ({ dropKey, ...appearance }));
}

function listStageChoices(stages: StageState[], findDropKeys: FindDropKeys): CardMenuChoice[] {
	const stagesWithResults = stages.filter((stage) => stage.runSummary);

	return stagesWithResults.flatMap((stage) =>
		toMenuChoices(findDropKeys({ targetKind: 'stage', stageId: stage.stageId }, 'match'), {
			choiceLabel: `Result of match ${stage.stageNumber}`,
			badgeText: String(stage.stageNumber),
			badgeClass: 'bg-green-500'
		})
	);
}

function listNewFileChoices(findDropKeys: FindDropKeys): CardMenuChoice[] {
	return toMenuChoices(findDropKeys({ targetKind: 'new_file' }, 'match'), {
		choiceLabel: 'A new file…',
		badgeText: '+',
		badgeClass: 'bg-gray-600'
	});
}

/** The click and keyboard alternative to dragging: every place this card could be dropped. */
export function buildCardMenuGroups(
	card: DraggedCard,
	files: WorkflowFile[],
	stages: StageState[]
): CardMenuGroup[] {
	const findDropKeys: FindDropKeys = (target, choiceKind) =>
		listDropChoices(card, target, stages)
			.filter((dropChoice) => dropChoice.choiceKind === choiceKind)
			.map((dropChoice) => dropChoice.dropKey);

	const listFileChoices = (choiceKind: ChoiceKind): CardMenuChoice[] =>
		files.flatMap((file) =>
			toMenuChoices(findDropKeys({ targetKind: 'file', tableId: file.tableId }, choiceKind), {
				choiceLabel: labelForTable(file.tableId, files, stages),
				badgeText: file.fileLetter,
				badgeClass: fileLetterColor(file.fileLetter)
			})
		);

	return [
		{
			groupTitle: 'Match with',
			groupChoices: [
				...listFileChoices('match'),
				...listStageChoices(stages, findDropKeys),
				...listNewFileChoices(findDropKeys)
			]
		},
		{
			groupTitle: 'Combine with',
			groupChoices: listFileChoices('combine')
		}
	];
}
