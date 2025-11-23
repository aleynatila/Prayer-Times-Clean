/**
 * Fast Storage Utility using MMKV
 * 10x faster than AsyncStorage with synchronous API
 */

// Create MMKV instance
export const storage = new MMKV();

/**
 * Storage wrapper with AsyncStorage-compatible API for easy migration
 */
export const Storage = {
  /**
   * Get item from storage
   * @param {string} key
   * @returns {Promise<string|null>}
   */
  getItem: async key => {
    return storage.getString(key) || null;
  },

  /**
   * Set item in storage
   * @param {string} key
   * @param {string} value
   * @returns {Promise<void>}
   */
  setItem: async (key, value) => {
    storage.set(key, value);
  },

  /**
   * Remove item from storage
   * @param {string} key
   * @returns {Promise<void>}
   */
  removeItem: async key => {
    storage.delete(key);
  },

  /**
   * Clear all storage
   * @returns {Promise<void>}
   */
  clear: async () => {
    storage.clearAll();
  },

  /**
   * Get multiple items
   * @param {string[]} keys
   * @returns {Promise<[string, string|null][]>}
   */
  multiGet: async keys => {
    return keys.map(key => [key, storage.getString(key) || null]);
  },

  /**
   * Set multiple items
   * @param {[string, string][]} keyValuePairs
   * @returns {Promise<void>}
   */
  multiSet: async keyValuePairs => {
    keyValuePairs.forEach(([key, value]) => {
      storage.set(key, value);
    });
  },

  /**
   * Remove multiple items
   * @param {string[]} keys
   * @returns {Promise<void>}
   */
  multiRemove: async keys => {
    keys.forEach(key => {
      storage.delete(key);
    });
  },

  /**
   * Get all keys
   * @returns {Promise<string[]>}
   */
  getAllKeys: async () => {
    return storage.getAllKeys();
  },
};

/**
 * Synchronous storage API (use when you don't need async/await)
 */
export const StorageSync = {
  getString: key => storage.getString(key),
  getNumber: key => storage.getNumber(key),
  getBoolean: key => storage.getBoolean(key),
  set: (key, value) => storage.set(key, value),
  delete: key => storage.delete(key),
  clearAll: () => storage.clearAll(),
  getAllKeys: () => storage.getAllKeys(),
  contains: key => storage.contains(key),
};

export default Storage;
