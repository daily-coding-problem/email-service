# Email Generation Service
[![License: PolyForm Shield 1.0.0](https://img.shields.io/badge/License-PolyForm%20Shield%201.0.0-blue.svg)](https://polyformproject.org/licenses/shield/1.0.0/)

![Docker](https://img.shields.io/badge/-Docker-2496ED?style=flat-square&logo=Docker&logoColor=white)
![Express](https://img.shields.io/badge/-Express-000000?style=flat-square&logo=express&logoColor=white)
![React](https://img.shields.io/badge/-React-61DAFB?style=flat-square&logo=react&logoColor=black)
![Tailwind-CSS](https://img.shields.io/badge/-Tailwind_CSS-white?style=flat-square&logo=tailwind-css&logoColor=38bdf9)

![preview](assets/preview.png)

An application that provides an API service for generating HTML email templates. The service is built using Express.js and React, with Tailwind CSS for styling. It allows clients to submit problem descriptions, and the service will generate a complete HTML email using React components.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Running Tests](#running-tests)
- [API Documentation](#api-documentation)
- [License](#license)

## Project Overview

This project is a back-end service built with Express.js and React, using Tailwind CSS for styling. It is designed to generate HTML emails based on input data provided by clients. The service can be used as a standalone microservice or integrated into larger systems that require email generation functionality.

## Features

- **API for Email Generation**
	- Submit problem data and generate styled HTML emails.
	- Optional solution content in emails.
- **React-based Email Templates**
	- Modularized components for easy customization.
	- Tailwind CSS for consistent and responsive styling.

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
