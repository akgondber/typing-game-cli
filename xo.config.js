import eslintConfigXoReact from 'eslint-config-xo-react';

/**
@type {import('xo').FlatXoConfig}
*/
const xoConfig = [
	...eslintConfigXoReact({prettier: true}),
	{
		prettier: true,
		rules: {
			complexity: 'off',
			'unicorn/filename-case': 'off',
			'unicorn/prefer-switch': 'off',
			'unicorn/no-exports-in-scripts': 'off',
			'unicorn/no-break-in-nested-loop': 'off',
		},
	},
	{
		files: ['package.json'],
		rules: {
			'package-json/no-orphan-script-hooks': 'off',
		},
	},
	{
		files: ['**/*.md'],
		rules: {
			'markdown/fenced-code-language': 'off',
		},
	},
];

export default xoConfig;
