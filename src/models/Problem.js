export class Problem {
	title;
	link;
	content;
	solution;
	difficulty;
	questionId;
	topics;

	constructor(title, link, content, solution = '', { difficulty, questionId, topics } = {}) {
		this.title = title;
		this.link = link;
		this.content = content;
		this.solution = solution;
		this.difficulty = difficulty;
		this.questionId = questionId;
		this.topics = topics;
	}
}
