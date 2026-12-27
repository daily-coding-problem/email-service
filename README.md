<h1>
  <img src="brand/logo.svg" width="44" height="44" align="absmiddle" alt=""> Email Service
</h1>

<p>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="brand/banner.png">
    <img src="brand/banner.gif" width="800" alt="Email Service turns a problem into a finished email, with or without its solution.">
  </picture>
</p>

<p>
  <a href="server.js"><img src="https://img.shields.io/badge/Express-server-FFCDB8?style=flat-square&labelColor=17121F&logo=express&logoColor=FFCDB8" alt="Runs on Express"></a>
  <a href="emails"><img src="https://img.shields.io/badge/React%20Email-templates-FFCDB8?style=flat-square&labelColor=17121F&logo=react&logoColor=FFCDB8" alt="Templates in React Email"></a>
  <a href="jest.config.js"><img src="https://img.shields.io/badge/Jest-tests-FFCDB8?style=flat-square&labelColor=17121F&logo=jest&logoColor=FFCDB8" alt="Tested with Jest"></a>
  <a href="Dockerfile"><img src="https://img.shields.io/badge/Docker-run-FFCDB8?style=flat-square&labelColor=17121F&logo=docker&logoColor=FFCDB8" alt="Runs in Docker"></a>
  <a href=".flox/env/manifest.toml"><img src="https://img.shields.io/badge/Flox-dev%20env-FFCDB8?style=flat-square&labelColor=17121F" alt="Developed and checked with Flox"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/PolyForm%20Shield%201.0.0-license-FFCDB8?style=flat-square&labelColor=17121F" alt="PolyForm Shield 1.0.0 license"></a>
</p>

Turns a problem into a finished HTML email, with its solution when you send one.

An application that provides an API service for generating HTML email templates. The service is built using Express.js and React. It allows clients to submit problem descriptions, and the service will generate a complete HTML email using React components.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Running Tests](#running-tests)
- [API Documentation](#api-documentation)
- [License](#license)

## Project Overview

This project is a back-end service built with Express.js and React. It is designed to generate HTML emails based on input data provided by clients. The service can be used as a standalone microservice or integrated into larger systems that require email generation functionality.

## Features

- **API for Email Generation**
	- Submit problem data and generate styled HTML emails.
	- Show the difficulty, the problem's number and its topics when they are sent.
	- Lead with the solution when one is sent, with its code highlighted, and repeat the problem below it.
- **React-based Email Templates**
	- Modularized components for easy customization.
	- Every style is written on its element, because many mail apps drop style sheets.

The solution is HTML. Code in `<pre><code class="language-python">`, which is what a Markdown code block becomes, is highlighted. The languages are listed in [`emails/highlight.js`](emails/highlight.js); code in any other language is shown in the same box in one color.

The email names its difficulty and number, and keeps the topics for the solution, because a topic such as "Hash Table" gives the approach away.

The unsubscribe link is marked `rel="unsubscribe"`. The [mail service](https://github.com/daily-coding-problem/mail-service) reads its address from there for the mail app's own unsubscribe button, so keep the mark when you change the footer.

## Installation

Clone the repository.

```bash
git clone https://github.com/daily-coding-problem/email-service.git
cd email-service
```

Install the dependencies.

```bash
pnpm install
```

## Usage

Start the development server.

```bash
pnpm start
```

Open [http://localhost:3000](http://localhost:3000) to access the service.

### Docker

Build the Docker image.

```bash
docker compose build
```

Run the Docker container.

```bash
docker compose up
```

The compose file publishes port 3000 on `127.0.0.1` only, so the service answers on this computer and not on the network.

### Rate limit

Each IP address may make 100 requests to the service every 15 minutes. A request to `/api/v1/email/generate` with a non-empty `unsubscribeToken` query parameter, which is how a daily email is requested, is not counted, so this limit never refuses a daily email. Other requests, such as open sample reads, still count.

## Running Tests

Run the checks with [Bellows](https://github.com/cinderwood-labs/bellows), which reads `.bellows.yml`:

```sh
bellows verify --repository daily-coding-problem/email-service --base origin/main --profile local
```

The command installs the dependencies with `pnpm install --frozen-lockfile`, then runs the Jest tests with `pnpm test`. The tests run on Node 18 from the Flox environment in `.flox/`. It needs Bellows and Flox installed on your computer.

To run only the tests, without Bellows, run `npm test` after `pnpm install`.

The GitHub Actions workflow it replaces ran the same tests on an Ubuntu runner, on pushes and pull requests to `main`, and showed its result beside each pull request. The Bellows command does none of that: nothing runs on its own, it runs on your computer only, and you run it before you push.

## API Documentation

The API is documented using Swagger. After starting the server, you can access the API documentation at:

```
http://localhost:3000/api-docs
```

## License

This project is licensed under the [PolyForm Shield License 1.0.0](https://polyformproject.org/licenses/shield/1.0.0/) -- see [LICENSE](LICENSE) for details.
