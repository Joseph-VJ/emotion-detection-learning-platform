export function extractPayload(response, fallback = null) {
  const root = response?.data;
  if (root === undefined || root === null) return fallback;
  if (Object.prototype.hasOwnProperty.call(root, 'data')) return root.data;
  return root;
}

export function extractArray(response, preferredKeys = []) {
  const root = response?.data;
  if (Array.isArray(root)) return root;

  const keys = [
    ...preferredKeys,
    'data',
    'missions',
    'challenges',
    'items',
    'inventory',
    'friends',
    'requests',
    'messages',
    'users',
    'leaderboard',
    'scores',
    'notes',
    'progress',
  ];

  for (const key of keys) {
    if (Array.isArray(root?.[key])) return root[key];
  }

  const payload = extractPayload(response, []);
  return Array.isArray(payload) ? payload : [];
}

export function extractObject(response, fallback = {}, preferredKeys = []) {
  const root = response?.data;
  const keys = [...preferredKeys, 'data', 'user', 'mission', 'note'];

  for (const key of keys) {
    const value = root?.[key];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value;
    }
  }

  const payload = extractPayload(response, fallback);
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    return payload;
  }
  return fallback;
}
