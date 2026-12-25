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

// The limiter's counter lives in the app module, so each test gets a fresh app.
const freshApp = () => {
	let app;
	jest.isolateModules(() => {
		app = require('../../app');
	});
	return app;
};

const sampleRead = (app) =>
	request(app).post('/api/v1/email/generate').send(PROBLEM);

const dailyEmail = (app) =>
	request(app)
		.post(`/api/v1/email/generate?unsubscribeToken=${DAILY_TOKEN}`)
		.send(PROBLEM);

describe('rate limit on POST /email/generate', () => {
	it('answers 100 sample reads and refuses the 101st', async () => {
		const app = freshApp();

		for (let i = 0; i < SAMPLE_LIMIT; i++) {
			expect((await sampleRead(app)).status).toBe(200);
		}
		expect((await sampleRead(app)).status).toBe(429);
	});

	it('renders every daily email after sample reads have used up their limit', async () => {
		const app = freshApp();

		for (let i = 0; i <= SAMPLE_LIMIT; i++) {
			await sampleRead(app);
		}
		expect((await sampleRead(app)).status).toBe(429);

		for (let i = 0; i < SUBSCRIBER_COUNT; i++) {
			expect((await dailyEmail(app)).status).toBe(200);
		}
		expect((await sampleRead(app)).status).toBe(429);
	});

	it('counts a request with an empty unsubscribeToken as a sample read', async () => {
		const app = freshApp();
		const emptyToken = () =>
			request(app)
				.post('/api/v1/email/generate?unsubscribeToken=')
				.send(PROBLEM);

		for (let i = 0; i < SAMPLE_LIMIT; i++) {
			expect((await emptyToken()).status).toBe(200);
		}
		expect((await emptyToken()).status).toBe(429);
	});
});
