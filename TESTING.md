# Testing Guide

This document provides instructions for testing the Hyper-Dev application.

## Prerequisites

- Node.js 18+ 
- All dependencies installed (`npm install`)

## Development Testing

### Start Development Server
```bash
npm run dev
```
The application will be available at `http://localhost:3005` (or next available port).

### Type Checking
```bash
npm run type-check
```

### Linting
```bash
npm run lint
```

## Playwright Testing

### Run All Tests
```bash
npm run test
```

### Run Tests with UI
```bash
npm run test:ui
```

### Debug Tests
```bash
npm run test:debug
```

### View Test Reports
```bash
npm run test:report
```

## Test Configuration

Playwright is configured to test against:
- Chromium (Chrome)
- Firefox  
- WebKit (Safari)

Tests automatically start the development server and run against `http://localhost:3005`.

## Current Test Coverage

✅ **Basic Functionality**
- Homepage loads successfully
- Chat interface is visible  
- Can send a message

✅ **Responsive Design**
- Mobile viewport adaptation (320x568 to 393x851)
- Tablet viewport adaptation (1024x1366)
- Desktop viewport adaptation (1920x1080 to 2560x1440)
- Text readability across all viewports
- Button accessibility and touch targets

✅ **Viewport-Specific Features**
- Code execution panel responsiveness
- Mobile scrolling behavior
- Touch interactions on mobile devices

📖 **For detailed viewport testing information, see [VIEWPORT-TESTING.md](./VIEWPORT-TESTING.md)**

## Environment Setup

Ensure your `.env` file is configured with:
- `VITE_OPENAI_API_KEY` - OpenAI/OpenRouter API key
- `VITE_OPENAI_BASE_URL` - API base URL  
- `VITE_OPENAI_MODEL` - Model name
- Optional: `VITE_E2B_API_KEY` - For code execution features