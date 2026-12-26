export type Tip = {
	tipTitle: string;
	tipText: string;
	fromText: string;
	fromClass: string;
	toText: string;
	toClass: string;
};

/** Each tip shows one tile travelling onto another, the way the gesture itself feels. */
export const TIPS: Tip[] = [
	{
		tipTitle: 'Match two things',
		tipText: 'Drag a file card onto another card and let go on Match.',
		fromText: 'C',
		fromClass: 'bg-green-500',
		toText: 'A',
		toClass: 'bg-blue-500'
	},
	{
		tipTitle: 'Combine files into one',
		tipText:
			'Got January, February and March, or two mobile money statements? Drop one on the other and choose Combine.',
		fromText: 'C',
		fromClass: 'bg-green-500',
		toText: '+',
		toClass: 'bg-red-400'
	},
	{
		tipTitle: 'Chase the leftovers',
		tipText:
			'Drag a coloured pile onto another file. Only those rows are matched, and it becomes your next step.',
		fromText: '4',
		fromClass: 'bg-orange-400 text-gray-900',
		toText: 'D',
		toClass: 'bg-brand-lilac'
	},
	{
		tipTitle: 'Use it again next month',
		tipText:
			'Drop the new file from your computer straight onto the old card. Your links stay and everything is checked again.',
		fromText: '⟳',
		fromClass: 'bg-gray-500',
		toText: 'B',
		toClass: 'bg-red-400'
	},
	{
		tipTitle: 'Fix how columns are linked',
		tipText:
			'Press Change on a match, then drag a column across. Each possible partner shows how many of its values fit.',
		fromText: '#',
		fromClass: 'bg-gray-500',
		toText: '92%',
		toClass: 'bg-green-500'
	},
	{
		tipTitle: 'Prefer clicking?',
		tipText:
			'Click any file card, or “Match these with…” above the results, for the same choices without dragging.',
		fromText: '☝',
		fromClass: 'bg-gray-500',
		toText: 'A',
		toClass: 'bg-blue-500'
	}
];
