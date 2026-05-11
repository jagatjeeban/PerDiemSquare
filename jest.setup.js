/* eslint-env jest */

jest.mock('react-native-mmkv', () => {
  class MockMMKV {
    storage = new Map();

    getString(key) {
      const value = this.storage.get(key);
      return typeof value === 'string' ? value : undefined;
    }

    set(key, value) {
      this.storage.set(key, value);
    }

    remove(key) {
      this.storage.delete(key);
      return true;
    }
  }

  return {
    createMMKV: () => new MockMMKV(),
  };
});

global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve([]),
  }),
);
