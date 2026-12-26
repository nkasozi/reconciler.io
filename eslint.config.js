import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import typescript from 'typescript-eslint';
import svelteConfig from './svelte.config.js';

const MAXIMUM_LINES_PER_FILE = 250;
const MAXIMUM_LINES_PER_FUNCTION = 50;
const MAXIMUM_BRANCHES_PER_FUNCTION = 10;
const MAXIMUM_NESTED_BLOCKS = 2;
const MAXIMUM_PARAMETERS_BEFORE_USING_AN_OPTIONS_OBJECT = 4;

const readabilityRules = {
	'max-lines': ['error', { max: MAXIMUM_LINES_PER_FILE }],
	'max-params': ['error', MAXIMUM_PARAMETERS_BEFORE_USING_AN_OPTIONS_OBJECT],
	'max-depth': ['error', MAXIMUM_NESTED_BLOCKS],
	complexity: ['error', MAXIMUM_BRANCHES_PER_FUNCTION],
	'no-nested-ternary': 'error',
	'no-else-return': ['error', { allowElseIf: false }],
	'no-shadow': 'off',
	'@typescript-eslint/no-shadow': 'error',
	'@typescript-eslint/no-explicit-any': 'error',
	'@typescript-eslint/no-non-null-assertion': 'error',
	'@typescript-eslint/no-unused-vars': [
		'error',
		{ argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }
	],
	'@typescript-eslint/explicit-function-return-type': ['error', { allowExpressions: true }]
};

export default typescript.config(
	{
		ignores: [
			'.svelte-kit/',
			'.vercel/',
			'node_modules/',
			'static/',
			'html/',
			'api/',
			// Retired: nothing in the app calls this route. Lint it again if it is kept.
			'src/routes/api/process-document/',
			'test-pdf-processing.js'
		]
	},
	js.configs.recommended,
	...typescript.configs.recommended,
	...svelte.configs.recommended,
	prettier,
	...svelte.configs.prettier,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } },
		rules: readabilityRules
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: { parserOptions: { parser: typescript.parser, svelteConfig } },
		rules: {
			// TypeScript already reports undefined names, and it knows about Svelte's runes.
			'no-undef': 'off',
			// The app is served from the domain root, so plain "/pricing" links are correct.
			'svelte/no-navigation-without-base': 'off'
		}
	},
	{
		// The type of a factory such as createWorkspaceSession is exported with ReturnType,
		// so writing it out twice would only let the two drift apart.
		files: ['**/*.svelte.ts'],
		rules: {
			'@typescript-eslint/explicit-function-return-type': 'off',
			'no-restricted-syntax': [
				'error',
				{
					selector: 'FunctionDeclaration[id.name!=/^create/]:not([returnType])',
					message: 'Say what this function returns.'
				}
			]
		}
	},
	{
		// Factories such as createWorkspaceSession only wire functions together,
		// so the per-function limit applies to plain modules, where the logic lives.
		files: ['**/*.ts'],
		ignores: ['**/*.svelte.ts', '**/*.test.ts'],
		rules: {
			'max-lines-per-function': ['error', { max: MAXIMUM_LINES_PER_FUNCTION, skipBlankLines: true }]
		}
	}
);
