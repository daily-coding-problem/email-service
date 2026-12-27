import Prism from 'prismjs';
import loadLanguages from 'prismjs/components/index';

import { colors } from './theme';

loadLanguages([
	'python',
	'java',
	'javascript',
	'typescript',
	'c',
	'cpp',
	'csharp',
	'go',
	'rust',
	'ruby',
	'kotlin',
	'swift',
	'scala',
	'sql',
	'bash',
]);

// Labels that Prism does not know itself
const ALIASES = { python3: 'python', 'c++': 'cpp', 'c#': 'csharp', golang: 'go' };

// Each is at least 4.5:1 against the dark block
const TOKEN_COLORS = {
	comment: '#A79FB5',
	keyword: '#C9B8FF',
	boolean: '#F7D774',
	number: '#F7D774',
	string: '#FFCDB8',
	'triple-quoted-string': '#FFCDB8',
	'template-string': '#FFCDB8',
	char: '#FFCDB8',
	function: '#9BD7FF',
	'class-name': '#9BE3C3',
	builtin: '#9BE3C3',
	decorator: '#9BE3C3',
	annotation: '#9BE3C3',
};

export const escapeText = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const toHtml = (token) => {
	if (typeof token === 'string') {
		return escapeText(token);
	}

	if (Array.isArray(token)) {
		return token.map(toHtml).join('');
	}

	const color = TOKEN_COLORS[token.type];
	// Code put inside a string, as in an f-string, is not part of the string
	const reset = token.type === 'interpolation' ? colors.white : undefined;
	const content = toHtml(token.content);

	return color || reset ? `<span style="color:${color || reset}">${content}</span>` : content;
};

// The colours are inline because mail apps drop stylesheets
export const highlight = (code, label = '') => {
	const name = label.toLowerCase();
	const grammar = Prism.languages[ALIASES[name] || name];

	// Prism keeps its helper functions beside the languages
	return grammar && typeof grammar === 'object' ? toHtml(Prism.tokenize(code, grammar)) : escapeText(code);
};
