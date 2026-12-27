import { DomUtils, parseDocument } from 'htmlparser2';

import { escapeText, highlight } from './highlight';
import { colors, fonts } from './theme';

const INLINE = new Set(['a', 'b', 'br', 'code', 'em', 'i', 'span', 'strong', 'sub', 'sup', 'u']);
const HEADING = /^h[1-6]$/;
const SUMMARY_LENGTH = 120;
// The email's 640px without the space at its sides
const COLUMN_WIDTH = 560;

export const headingStyle = `margin:32px 0 0;font-size:18px;line-height:24px;font-weight:700;color:${colors.ink}`;

const listStyle = 'margin:16px 0 0;padding-left:20px';
const cellStyle = `padding:8px;border:1px solid ${colors.line};text-align:left;vertical-align:top`;

const STYLES = {
	p: 'margin:16px 0 0;font-size:16px;line-height:26px',
	ul: listStyle,
	ol: listStyle,
	li: 'margin:8px 0 0;font-size:16px;line-height:26px',
	code: `font-family:${fonts.mono};font-size:14px;background-color:${colors.tint};padding:2px 4px`,
	a: `color:${colors.violet};text-decoration:underline`,
	table: 'margin:16px 0 0;border-collapse:collapse;font-size:14px;line-height:22px',
	th: cellStyle,
	td: cellStyle,
	blockquote: `margin:16px 0 0;padding-left:16px;border-left:2px solid ${colors.line}`,
	hr: `margin:24px 0 0;border:0;border-top:1px solid ${colors.line}`,
};

const PRE_STYLE = `margin:0;font-family:${fonts.mono};font-size:14px;line-height:22px;white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere`;

const setStyle = (element, style) => {
	// The content's own style comes last, so it wins
	element.attribs.style = [style, element.attribs.style].filter(Boolean).join(';');
};

const fitImage = (image) => {
	// Unlike other elements, a picture's own style comes first: its size is made for LeetCode's wider page
	image.attribs.style = [image.attribs.style?.replace(/;\s*$/, ''), 'max-width:100%;height:auto']
		.filter(Boolean)
		.join(';');

	// Outlook ignores max-width and reads the attributes
	if (Number.parseInt(image.attribs.width, 10) > COLUMN_WIDTH && !image.attribs.width.includes('%')) {
		image.attribs.width = String(COLUMN_WIDTH);
		delete image.attribs.height;
	}
};

// LeetCode leaves some sentences, such as the follow-up question, outside any paragraph
const wrapLooseText = (root) => {
	let paragraph;

	[...root.children].forEach((child) => {
		if (child.type !== 'text' && !INLINE.has(child.name)) {
			paragraph = undefined;
			return;
		}

		if (!paragraph) {
			[paragraph] = parseDocument('<p></p>').children;
			DomUtils.prepend(child, paragraph);
		}

		DomUtils.removeElement(child);
		DomUtils.appendChild(paragraph, child);
	});
};

const setChildren = (element, html) => {
	element.children = parseDocument(html).children;
	element.children.forEach((child) => {
		child.parent = element;
	});
};

const elements = (root, test) => DomUtils.findAll(test, root.children);

const hasPicture = (element) =>
	DomUtils.existsOne((child) => ['img', 'svg', 'video'].includes(child.name), element.children);

const isBlank = (element) => DomUtils.textContent(element).trim() === '' && !hasPicture(element);

// LeetCode writes the headings of its examples and constraints as a paragraph of bold text that ends in a colon
const labelOf = (paragraph) => {
	if (hasPicture(paragraph)) {
		return null;
	}

	const children = paragraph.children.filter((child) => DomUtils.textContent(child).trim() !== '');
	const text = DomUtils.textContent(paragraph).trim();

	return children.length === 1 && children[0].name === 'strong' && text.endsWith(':') ? text.slice(0, -1) : null;
};

// Outlook ignores the padding of <pre> and <div>, but not that of a table cell
const putInBox = (element, background, border) => {
	const [table] = parseDocument(
		'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:12px 0 0;border-collapse:collapse">' +
			`<tbody><tr><td style="padding:16px;background-color:${background};border:1px solid ${border}"></td></tr></tbody></table>`
	).children;
	const [cell] = DomUtils.getElementsByTagName('td', table);

	DomUtils.replaceElement(element, table);
	DomUtils.appendChild(cell, element);
};

const styleHeadings = (root, startLevel) => {
	const headings = elements(root, (element) => HEADING.test(element.name));
	const highest = Math.min(...headings.map(({ name }) => Number(name[1])));

	headings.forEach((heading) => {
		heading.name = `h${Math.min(6, Number(heading.name[1]) - highest + startLevel)}`;
		setStyle(heading, headingStyle);
	});

	elements(root, (element) => element.name === 'p').forEach((paragraph) => {
		const label = labelOf(paragraph);

		if (label) {
			paragraph.name = `h${startLevel}`;
			paragraph.attribs = { style: headingStyle };
			setChildren(paragraph, escapeText(label));
		}
	});
};

// Code is one <code> of plain text. LeetCode's examples also use <pre>, with markup that highlighting would lose
const codeOf = (pre) => {
	const [code, ...others] = pre.children.filter((child) => DomUtils.textContent(child).trim() !== '');

	return code?.name === 'code' && others.length === 0 && !code.children.some(({ type }) => type === 'tag')
		? code
		: null;
};

const styleBlock = (pre) => {
	const code = codeOf(pre);

	setStyle(pre, PRE_STYLE);

	if (!code) {
		putInBox(pre, colors.tint, colors.line);
		return;
	}

	const [, language] = /(?:^|\s)language-(\S+)/.exec(code.attribs.class || '') || [];

	pre.attribs.class = 'code';
	pre.attribs.style += `;color:${colors.white}`;
	code.attribs = { style: 'font-family:inherit;font-size:inherit' };
	setChildren(code, highlight(DomUtils.textContent(code).trimEnd(), language));
	putInBox(pre, colors.ink, colors.ink);
};

// Mail apps drop stylesheets, so every element of the problem and solution carries its own style
export const styleContent = (html, headingLevel = 2) => {
	const root = parseDocument(html);

	wrapLooseText(root);
	elements(root, (element) => element.name === 'p' && isBlank(element)).forEach(DomUtils.removeElement);
	styleHeadings(root, headingLevel);

	const blocks = elements(root, (element) => element.name === 'pre');
	const examples = elements(root, (element) => /(?:^|\s)example-block(?:\s|$)/.test(element.attribs.class || ''));

	elements(root, (element) => element.name in STYLES).forEach((element) => {
		setStyle(element, STYLES[element.name]);
	});

	elements(root, (element) => element.name === 'img').forEach(fitImage);
	blocks.forEach(styleBlock);
	examples.forEach((example) => {
		DomUtils.getElementsByTagName('p', example).forEach((paragraph) => {
			paragraph.attribs.style = `margin:0;font-family:${fonts.mono};font-size:14px;line-height:22px`;
		});
		putInBox(example, colors.tint, colors.line);
	});

	return DomUtils.getInnerHTML(root, { encodeEntities: 'utf8' });
};

export const summarize = (html) => {
	const text = elements(parseDocument(html), (element) => element.name === 'p')
		.map((paragraph) => DomUtils.textContent(paragraph))
		.join(' ')
		.replace(/\s+/g, ' ')
		.trim();

	if (text.length <= SUMMARY_LENGTH) {
		return text;
	}

	const start = text.slice(0, SUMMARY_LENGTH + 1).replace(/\s+\S*$/, '');

	return /[.!?]$/.test(start) ? start : `${start}…`;
};
