module.exports = {
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/src/jest.polyfills.js'],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapper: { '\\.(css|svg)$': 'identity-obj-proxy' },
  testMatch: ['<rootDir>/src/__tests__/**/*.test.jsx', '<rootDir>/src/__tests__/**/*.test.js'],
  transform: { '^.+\\.(js|jsx)$': 'babel-jest' },
}
