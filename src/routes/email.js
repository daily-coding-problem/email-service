const React = require('react');
const express = require('express');
const { render } = require('@react-email/render');

const EmailTemplate = require('../../emails/EmailTemplate').default;
const { Problem } = require('../models/Problem');

const router = express.Router();

// Define the /generate endpoint
router.post('/generate', async (req, res) => {
	const { title, link, content, solution, difficulty, questionId, topics } = req.body;

	// Basic input validation
	if (!title || !link || !content) {
		return res.status(400).json({ error: 'Invalid input data' });
	}

	const {unsubscribeToken} = req.query;

	// Create a Problem instance
	const problem = new Problem(title, link, content, solution, { difficulty, questionId, topics });

	try {
		const html = await render(<EmailTemplate {...problem} unsubscribeToken={unsubscribeToken} />);

		// render() writes an XHTML doctype of its own, and an email must have only one
		res.send(`<!DOCTYPE html>${html.replace(/^<!DOCTYPE[^>]*>/i, '')}`);
	} catch (error) {
		// Express does not catch the error of an async handler, and Node would stop the service
		console.error(`The email could not be rendered: ${error.message}`);
		res.status(500).json({ error: 'The email could not be rendered' });
	}
});

module.exports = router;
