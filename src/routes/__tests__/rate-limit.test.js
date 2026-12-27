const { once } = require('events');
const request = require('supertest');

// Intent (from the task goal): every subscriber's daily email renders when
// there are more than 100 of them, and open sample reads cannot use up the
// daily emails' rendering.

// The limit in src/app.js: 100 requests per 15 minutes per IP.
const SAMPLE_LIMIT = 100;
const SUBSCRIBER_COUNT = 150;
const DAILY_TOKEN = 'k3x9-made-up-token';
const PROBLEM = {
	title: 'Sample Problem',
	link: 'https://leetcode.com',
	content: 'This is a sample problem.',
};

jest.mock('@react-email/render', () => ({
	render: jest.fn(() => '<div>Mocked HTML</div>'),
}));

let server;

// The limiter's counter lives in the app module, so each test gets a fresh app.
// Given an app, supertest opens a server on all addresses for every request but
// connects to 127.0.0.1, where another program may already hold the same port
// and answer instead. One server bound to 127.0.0.1 cannot share its port.
beforeEach(async () => {
	let app;
	jest.isolateModules(() => {
		app = require('../../app');
	});
	server = app.listen(0, '127.0.0.1');
	await once(server, 'listening');
});

afterEach(() => new Promise((resolve) => server.close(resolve)));

const sampleRead = () =>
	request(server).post('/api/v1/email/generate').send(PROBLEM);

const dailyEmail = () =>
	request(server)
		.post(`/api/v1/email/generate?unsubscribeToken=${DAILY_TOKEN}`)
		.send(PROBLEM);

describe('rate limit on POST /email/generate', () => {
	it('answers 100 sample reads and refuses the 101st', async () => {
		for (let i = 0; i < SAMPLE_LIMIT; i++) {
			expect((await sampleRead()).status).toBe(200);
		}
		expect((await sampleRead()).status).toBe(429);
	});

	it('renders every daily email after sample reads have used up their limit', async () => {
		for (let i = 0; i <= SAMPLE_LIMIT; i++) {
			await sampleRead();
		}
		expect((await sampleRead()).status).toBe(429);

		for (let i = 0; i < SUBSCRIBER_COUNT; i++) {
			expect((await dailyEmail()).status).toBe(200);
		}
		expect((await sampleRead()).status).toBe(429);
	});

	it('counts a request with an empty unsubscribeToken as a sample read', async () => {
		const emptyToken = () =>
			request(server)
				.post('/api/v1/email/generate?unsubscribeToken=')
				.send(PROBLEM);

		for (let i = 0; i < SAMPLE_LIMIT; i++) {
			expect((await emptyToken()).status).toBe(200);
		}
		expect((await emptyToken()).status).toBe(429);
	});
});
