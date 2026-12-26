import type { Question } from '../shared/questions';

export const WHY_QUESTIONS: Question[] = [
	{
		question: 'Do my files get uploaded?',
		answer:
			'No. Your files are read and matched inside your browser, on your own device. We never receive them.'
	},
	{
		question: 'Can it handle big files?',
		answer:
			'Yes. We test it on 100,000 rows, which takes a couple of seconds on a laptop. Very large files depend on how much memory your device has.'
	},
	{
		question: 'Do I need to tidy my files first?',
		answer:
			'No. It finds the header row, works out which columns are dates and amounts, and suggests how the files link up. You can change any of it.'
	},
	{
		question: 'What if it links the wrong columns?',
		answer:
			'Drag the end of a link to another column, or click the link to remove it. The results update straight away, and you can undo anything.'
	}
];
