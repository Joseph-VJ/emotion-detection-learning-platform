export const ROLE = Object.freeze({
  ADMIN: 'admin',
  CREATOR: 'creator',
  CUSTOMER: 'customer',
});

const LEGACY_ROLE_MAP = Object.freeze({
  student: ROLE.CUSTOMER,
});

const ADMIN_ONLY_SCREENS = new Set([
  'admin-dashboard',
  'admin-users',
  'admin-missions',
  'admin-user-detail',
  'admin-reports',
  'admin-creator-apps',
  'admin-review-queue',
  'admin-moderation',
  'admin-events',
]);

const CREATOR_SCREENS = new Set([
  'creator-dashboard',
  'creator-upload',
  'creator-content',
  'creator-analytics',
  'creator-builder',
  'creator-submissions',
  'creator-feedback',
]);

const CUSTOMER_ADMIN_SCREENS = new Set([
  'learning-plan',
  'session-replay',
  'revision-lab',
  'study-rooms',
  'certificates',
]);

const CUSTOMER_ONLY_SCREENS = new Set([
  'creator-application',
]);

export function normalizeRole(role) {
  if (!role) return ROLE.CUSTOMER;
  const normalized = String(role).toLowerCase().trim();
  return LEGACY_ROLE_MAP[normalized] || normalized;
}

export function getHomeScreenForRole(role) {
  const normalized = normalizeRole(role);
  if (normalized === ROLE.ADMIN) return 'admin-dashboard';
  if (normalized === ROLE.CREATOR) return 'creator-dashboard';
  return 'dashboard';
}

export function canAccessScreen(role, screen) {
  if (!screen || screen === 'login') return true;

  const normalized = normalizeRole(role);
  if (normalized === ROLE.ADMIN) return true;

  if (ADMIN_ONLY_SCREENS.has(screen) || screen.startsWith('admin-')) {
    return false;
  }

  if (screen === 'creator-application-status') {
    return normalized === ROLE.CUSTOMER || normalized === ROLE.CREATOR;
  }

  if (CUSTOMER_ONLY_SCREENS.has(screen)) {
    return normalized === ROLE.CUSTOMER;
  }

  if (CREATOR_SCREENS.has(screen) || screen.startsWith('creator-')) {
    return normalized === ROLE.CREATOR;
  }

  if (CUSTOMER_ADMIN_SCREENS.has(screen)) {
    return normalized === ROLE.CUSTOMER;
  }
  return true;
}
