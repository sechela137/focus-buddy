# Contributing to Focus Buddy

We're excited to have you contribute to Focus Buddy! Here's how you can help:

## 🛠 Development Setup

1. Fork the repository
2. Clone your fork
   ```bash
   git clone https://github.com/your-username/focus-buddy.git
   cd focus-buddy
   ```
3. Install dependencies
   ```bash
   npm install
   ```
4. Start the development server
   ```bash
   npx expo start
   ```

## 🧪 Testing

Before submitting a pull request, please ensure:

1. All tests pass
   ```bash
   npm test
   ```
2. Your code is properly formatted
   ```bash
   npm run format
   ```
3. There are no TypeScript errors
   ```bash
   npx tsc --noEmit
   ```

## 📝 Pull Request Process

1. Create a new branch for your feature/fix
   ```bash
   git checkout -b feature/amazing-feature
   ```
2. Make your changes and commit them
   ```bash
   git commit -m 'feat: add amazing feature'
   ```
3. Push to your branch
   ```bash
   git push origin feature/amazing-feature
   ```
4. Open a Pull Request

## 📜 Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat:` A new feature
- `fix:` A bug fix
- `docs:` Documentation only changes
- `style:` Changes that do not affect the meaning of the code
- `refactor:` A code change that neither fixes a bug nor adds a feature
- `perf:` A code change that improves performance
- `test:` Adding missing tests or correcting existing tests
- `chore:` Changes to the build process or auxiliary tools

## 📋 Code of Conduct

Please note that this project is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.
