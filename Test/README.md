# Lab Diagnostics Tests

This directory contains all test files for the Lab Diagnostics application.

## Structure

- `/backend` - Tests for backend APIs and services
  - `health.test.js` - Health endpoint tests
- (More test categories will be added as needed)

## Running Tests

From the root directory:

```bash
# Run all tests
npm test

# Run specific test file
npm test Test/backend/health.test.js

# Run tests in watch mode
npm test -- --watch
```

## Test Organization

- Place all test files in appropriate subdirectories based on the component being tested
- Use `.test.js` suffix for test files
- Group related tests in describe blocks
- Follow Jest best practices for test organization
