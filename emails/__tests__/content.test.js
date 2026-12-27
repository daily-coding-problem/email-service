const { styleContent, summarize } = require('../content');

const text = (html) => html.replace(/<[^>]+>/g, '');

describe('styleContent', () => {
	it('colours the syntax of a labelled code block without changing the code', () => {
		const html = styleContent(
			'<pre><code class="language-python">def f(a):\n    return a &lt; 1 and &quot;&amp;lt;&quot;\n</code></pre>'
		);

		expect(html).toMatch(/<span style="color:#[0-9A-F]{6}">def<\/span>/);
		expect(text(html)).toBe('def f(a):\n    return a &lt; 1 and "&amp;lt;"');
	});

	it.each(['py', 'C++', 'js', 'java', 'golang', 'cs', 'ts'])('knows the language label %s', (label) => {
		const html = styleContent(`<pre><code class="language-${label}">x = 1</code></pre>`);

		expect(html).toContain('<span style="color:');
	});

	it.each(['class="language-made-up"', 'class="language-extend"', ''])('leaves code labelled %p plain', (label) => {
		const html = styleContent(`<pre><code ${label}>if x:\n    y</code></pre>`);

		expect(html).not.toContain('<span');
		expect(text(html)).toBe('if x:\n    y');
	});

	it('highlights a code block inside a list', () => {
		const html = styleContent('<ol><li>First<pre><code class="language-python">return 1</code></pre></li></ol>');

		expect(html).toContain('>return</span>');
	});

	it('removes spacing paragraphs but keeps a paragraph that holds only a picture', () => {
		const html = styleContent('<p>One</p><p>&nbsp;</p><p> </p><p><img src="https://example.com/a.png"></p>');

		expect(html.match(/<p /g)).toHaveLength(2);
		expect(html).toContain('max-width:100%');
	});

	it('turns the example and constraint labels into headings of the asked level', () => {
		const html = styleContent(
			'<p><strong class="example">Example 1:</strong></p><p><strong>Constraints:</strong></p><p><strong>Input:</strong> x</p>',
			3
		);

		expect(html).toMatch(/<h3 [^>]*>Example 1<\/h3>/);
		expect(html).toMatch(/<h3 [^>]*>Constraints<\/h3>/);
		expect(html).toMatch(/<strong>Input:<\/strong> x/);
	});

	it("starts the content's own headings at the asked level and keeps their order", () => {
		const html = styleContent('<h3>Approach</h3><h4>Step</h4>', 2);

		expect(html).toMatch(/<h2 [^>]*>Approach<\/h2>/);
		expect(html).toMatch(/<h3 [^>]*>Step<\/h3>/);
	});

	it('gives a sentence outside any paragraph its own, and adds none for the space between elements', () => {
		const html = styleContent(
			'<ul><li>x</li></ul>\n<p>&nbsp;</p><strong>Follow-up:</strong> Can <code>O(n)</code> do?'
		);

		expect(html.match(/<p /g)).toHaveLength(1);
		expect(html).toMatch(/<p [^>]*><strong>Follow-up:<\/strong> Can <code [^>]*>O\(n\)<\/code> do\?<\/p>$/);
	});

	it('keeps a picture that shares a paragraph with its label', () => {
		const html = styleContent('<p><strong>Example 1:</strong><br /><img src="https://x.test/a.png" /></p>');

		expect(html).toContain('src="https://x.test/a.png"');
		expect(html).toContain('Example 1:');
	});

	it('keeps a picture inside the column at its own proportions, whatever size it asks for', () => {
		const html = styleContent('<img width="750" height="300" style="width: 750px; height: 300px; max-width: 800px" />');

		expect(html).toMatch(/style="width: 750px;[^"]*;max-width:100%;height:auto"/);
		// Outlook reads only the attributes
		expect(html).toContain('width="560"');
		expect(html).not.toContain('height="300"');
	});

	it.each([
		'<pre><strong>Input:</strong> <code>a = 1</code>\n<strong>Output:</strong> <code>2</code></pre>',
		'<pre><code>n &lt;= 10<sup>5</sup></code></pre>',
		'<pre>Input: 1</pre>',
	])('shows an example with its markup in a light box: %s', (example) => {
		const html = styleContent(example);

		expect(html).toMatch(/<td style="[^"]*background-color:#F6F5FA/);
		expect(html).not.toMatch(/color:#FFFFFF/);
		expect(text(html)).toBe(text(example));
		expect((html.match(/<(strong|sup|code)/g) || []).length).toBe((example.match(/<(strong|sup|code)/g) || []).length);
	});

	it('puts code in a dark box', () => {
		expect(styleContent('<pre><code>x</code></pre>')).toMatch(/<td style="[^"]*background-color:#17121F/);
	});

	it('puts an example block in a light box', () => {
		expect(styleContent('<div class="example-block"><p>x</p></div>')).toMatch(
			/<td style="[^"]*background-color:#F6F5FA/
		);
	});

	it('keeps characters outside ASCII readable', () => {
		expect(text(styleContent('<p>naïve ≤ 日本</p>'))).toBe('naïve ≤ 日本');
	});
});

describe('summarize', () => {
	it('adds no ellipsis after a finished sentence', () => {
		const sentence = `${'word '.repeat(22)}end.`;

		expect(summarize(`<p>${sentence}</p><p>Supercalifragilistic</p>`)).toBe(sentence);
	});

	it('gives the first words on one line, cut between words', () => {
		const summary = summarize(`<p>Return the\n<code>sum</code>.</p><p>${'word '.repeat(60)}</p>`);

		expect(summary).toMatch(/^Return the sum\. word/);
		expect(summary.length).toBeLessThanOrEqual(121);
		expect(summary).toMatch(/word…$/);
	});
});
