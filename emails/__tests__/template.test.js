import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import EmailTemplate from '../EmailTemplate';

const PROBLEM = {
	title: 'Two Sum',
	link: 'https://leetcode.com/problems/two-sum',
	content: '<p>Find two numbers.</p>',
	difficulty: 'Easy',
	questionId: 1,
	topics: ['Array', 'Hash Table'],
};

const email = (props) => renderToStaticMarkup(<EmailTemplate {...PROBLEM} {...props} />);

describe('EmailTemplate', () => {
	it('shows the title once as the only h1, with the difficulty and one clear link', () => {
		const html = email();

		expect(html.match(/<h1/g)).toHaveLength(1);
		expect(html).toMatch(/<h1[^>]*>Two Sum<\/h1>/);
		expect(html).toContain('Easy, LeetCode problem 1');
		expect(html).toContain('Solve on LeetCode');
		expect(html).toContain('href="https://leetcode.com/problems/two-sum"');
	});

	it('puts the solution before the problem', () => {
		const html = email({ solution: '<h2>Approach</h2>' });

		expect(html).toMatch(/<h1[^>]*>How to solve Two Sum<\/h1>/);
		expect(html).toContain('Easy. Topics: Array, Hash Table');
		expect(html.indexOf('Approach')).toBeLessThan(html.lastIndexOf('Find two numbers.'));
	});

	it.each([undefined, ''])('has no solution section when the solution is %p', (solution) => {
		expect(email({ solution })).not.toContain('How to solve');
	});

	it('leaves out the details it was not given', () => {
		const html = email({ difficulty: null, questionId: null, topics: null, solution: '<p>x</p>' });

		expect(html).not.toMatch(/null|undefined|Topics/);
	});

	it('marks the unsubscribe link for the mail-service and escapes its token', () => {
		const html = email({ unsubscribeToken: 'a+b' });

		expect(html).toMatch(
			/<a (?=[^>]*rel="unsubscribe")[^>]*href="http:\/\/localhost:8080\/api\/v1\/subscriptions\/unsubscribe\?token=a%2Bb"/
		);
	});

	it('does not mark the link of a sample, which nobody can unsubscribe from', () => {
		expect(email()).not.toContain('rel="unsubscribe"');
	});

	it('names neither the dead site address nor snoozing', () => {
		expect(email({ solution: '<p>x</p>' })).not.toMatch(/dailycodingproblem\.dev|snooze/i);
	});
});
