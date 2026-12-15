jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));

// Tests use a saved copy of the API's edition instead of downloading it.
const { setEdition } = require('./src/lib/content');
setEdition({ version: 'test', ...require('./src/lib/__tests__/fixtures/edition.json') });
