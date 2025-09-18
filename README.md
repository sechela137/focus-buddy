# Focus Buddy 👋

A productivity app built with React Native, Expo, and TypeScript.

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or later)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)

### Installation

1. Clone the repository
   ```bash
   git clone <repository-url>
   cd focus-buddy
   ```

2. Install dependencies
   ```bash
   npm install
   # or
   yarn
   ```

3. Start the development server
   ```bash
   npx expo start
   ```

4. Run on your device/emulator
   - Press `a` for Android emulator
   - Press `i` for iOS simulator (macOS only)
   - Scan the QR code with Expo Go on your physical device

## 📱 Features

- **Task Management**: Create, update, and track your tasks
- **Statistics**: View your productivity statistics
- **User Profile**: Manage your profile and settings
- **Dark/Light Theme**: Built-in theme support

## 🏗️ Project Structure

```
app/
  (tabs)/           # Tab navigation
    index.tsx       # Home screen
    tasks.tsx       # Tasks screen
    stats.tsx       # Statistics screen
    profile.tsx     # Profile screen
  _layout.tsx      # Root layout
  modal.tsx        # Modal screen

src/
  components/      # Reusable components
  context/         # React context providers
  screens/         # Screen components (if needed)
  services/        # API and service layer
  theme/           # Theme configuration
  types/           # TypeScript type definitions
  utils/           # Utility functions
```

## 🛠️ Built With

- [Expo](https://expo.dev/) - React Native framework
- [React Navigation](https://reactnavigation.org/) - Routing and navigation
- [React Native Paper](https://reactnativepaper.com/) - UI components
- [TypeScript](https://www.typescriptlang.org/) - Type checking
- [Expo Router](https://expo.github.io/router) - File-based routing

## 🤝 Contributing

Contributions are welcome! Please read our [contributing guidelines](CONTRIBUTING.md) to get started.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📚 Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [React Navigation Documentation](https://reactnavigation.org/)
- [React Native Paper Documentation](https://reactnativepaper.com/)

## 🙏 Acknowledgments

- [Expo](https://expo.dev/) for the amazing development experience
- [React Native Community](https://reactnative.dev/community/overview) for their support
- All contributors who have helped improve this project
