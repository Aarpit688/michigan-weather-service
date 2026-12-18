# Contributing to MIWeather

Thanks for your interest in contributing to MIWeather! Community pull requests, bug reports, and feature ideas are welcome.

# How to Contribute

## Find or Open an Issue

- Browse the Issues tab—especially items labeled good first issue or help wanted.
- For small bug fixes, tests, UI tweaks, or documentation updates, feel free to open a pull request directly without waiting for approval.
- For major architectural changes or new backend integrations, please open an issue first so we can coordinate on approach.

## Local Setup

This project uses Bun (or standard Node/npm) with Vite, TanStack Start, and TypeScript. bash # Fork and clone the repository git clone [https://github.com<your-username>/michigan-weather-service.git](https://github.com<your-username>/michigan-weather-service.git) cd michigan-weather-service

# Install dependencies

bun install # or: npm install

# Start the local development server

bun run dev # or: npm run dev Use code with caution.

## Code Style & Checks

Before opening a pull request, make sure your changes pass linting and formatting:
- TypeScript: Keep strict types intact (tsconfig.json).
- Formatting: Run Prettier and ESLint using the repository's existing configs (.prettierrc, eslint.config.js).
- Scope: Keep pull requests focused on a single fix or feature so they are easy to review.

## Submitting a Pull Request

## Create a new branch from main (e.g., fix/zip-validation or feat/shortcut-modal).

## Commit your changes with a clear, descriptive message. ## Open a pull request against main and reference any related issue (e.g., Fixes #12). ## Note that merges to main automatically sync and deploy to production (miweatherapp.lovable.app), so all PR checks must pass before merging.

Reporting Bugs or Security Issues

- Bugs & Feature Requests: Open a standard GitHub Issue with steps to reproduce.
- Security Vulnerabilities: Please follow the private reporting instructions in **SECURITY**.md rather than opening a public issue.
