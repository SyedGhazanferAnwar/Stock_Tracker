# Stock Tracker Monorepo

A stock portfolio tracking application built with a modern web stack.

## Tech Stack

- **Monorepo**: npm workspaces
- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **Backend**: NestJS, TypeScript, Mongoose (MongoDB)
- **AI**: AWS Bedrock (Claude 3 Haiku) for insights

## Prerequisites

- Node.js (v18+)
- MongoDB (running locally on port 27017)
- AWS Credentials (configured in `~/.aws/credentials` or env vars for Bedrock access)

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   The backend comes with a pre-configured `.env` file in `apps/backend/.env`.
   Ensure your local MongoDB is running: `mongodb://localhost:27017/stock-tracker`.

3. **Run Backend**
   ```bash
   cd apps/backend
   npm run start:dev
   ```
   Server runs on `http://localhost:3000`.

4. **Run Frontend**
   ```bash
   cd apps/frontend
   npm run dev
   ```
   App runs on `http://localhost:3001` (or 3000 if backend is on different port, Next.js auto-detects).

## Features

- **Authentication**: User signup and secure login (JWT).
- **Portfolios**: Create multiple portfolios and manage stock holdings.
- **Real-time Prices**: Value tracking (Mocked for demo purposes).
- **AI Insights**: Click "Generate Insights" on a portfolio to get a breakdown from Claude AI.

## Architecture

- `apps/backend`: NestJS API following modular architecture (Auth, Portfolios, Prices, AI).
- `apps/frontend`: Next.js Client using Functional Components and Hooks.
- `packages/shared`: Shared types and utilities.

## AI Configuration (AWS Bedrock)

The backend `AiService` uses `@aws-sdk/client-bedrock-runtime` to invoke Claude.
Region defaults to `us-east-1`. ensure your AWS identity has `bedrock:InvokeModel` permissions.
