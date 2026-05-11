module.exports = {
  preset: '@react-native/jest-preset',
  moduleNameMapper: {
    '^@env$': '<rootDir>/__mocks__/env.js',
  },
  setupFiles: ['<rootDir>/jest.setup.js'],
  watchman: false,
};
