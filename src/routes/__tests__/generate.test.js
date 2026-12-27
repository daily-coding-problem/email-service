const { once } = require('events');
const request = require('supertest');
const app = require('../../app');

// Jest cannot load the real module, so this renders the same way and adds the same doctype
jest.mock('@react-email/render', () => ({
	render: async (email) =>
		`<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">${require('react-dom/server').renderToStaticMarkup(email)}`,
}));

let server;

// Bound to 127.0.0.1 so that no other program can answer on the same port;
// rate-limit.test.js explains how that happens when supertest gets the app.
beforeAll(async () => {
	server = app.listen(0, '127.0.0.1');
	await once(server, 'listening');
});

afterAll(() => new Promise((resolve) => server.close(resolve)));

describe('POST /email/generate', () => {
	it('should return 200 and generate HTML when valid data is sent', async () => {
		const response = await request(server)
			.post('/api/v1/email/generate')
			.send({
				title: 'Sample Problem',
				link: 'https://leetcode.com',
				content: 'This is a sample problem.',
				solution: 'This is a sample solution.',
			});

		expect(response.status).toBe(200);
		expect(response.text).toMatch(/^<!DOCTYPE html><html/);
		expect(response.text.match(/<!DOCTYPE/gi)).toHaveLength(1);
		expect(response.text).toContain('This is a sample solution.');
	});

	it('shows the difficulty, number and topics it is sent', async () => {
		const problem = {
			title: 'Two Sum',
			link: 'https://leetcode.com',
			content: '<p>Find two numbers.</p>',
			difficulty: 'Easy',
			questionId: 1,
			topics: ['Array'],
		};
		const send = (body) => request(server).post('/api/v1/email/generate').send(body);

		expect((await send(problem)).text).toContain('Easy, LeetCode problem 1');
		expect((await send({ ...problem, solution: '<p>Add.</p>' })).text).toContain('Easy. Topics: Array');
	});

	it('answers with an error, and keeps running, when the email cannot be rendered', async () => {
		const response = await request(server)
			.post('/api/v1/email/generate')
			.send({ title: { not: 'text' }, link: 'https://leetcode.com', content: '<p>x</p>' });

		expect(response.status).toBe(500);
	}, 3000);

	it('ignores topics that are not a list', async () => {
		const response = await request(server)
			.post('/api/v1/email/generate')
			.send({ title: 'x', link: 'https://leetcode.com', content: '<p>x</p>', solution: '<p>x</p>', topics: 'Array' });

		expect(response.status).toBe(200);
	}, 3000);

	it('should return 400 when missing required fields', async () => {
		const response = await request(server)
			.post('/api/v1/email/generate')
			.send({
				title: 'Sample Problem',
				link: 'https://leetcode.com',
				// Missing 'content'
				// Missing 'solution', but it's optional
			});

		expect(response.status).toBe(400);
		expect(response.body.error).toBe('Invalid input data');
	});
});
