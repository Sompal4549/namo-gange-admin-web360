/*
 * Static build: there is no backend origin to annotate requests for, and no
 * activity-log round trip. This hook stays as a harmless no-op so the
 * dashboard shell can keep installing it without any network behaviour.
 */
export function installAdminFetch(): void {}
