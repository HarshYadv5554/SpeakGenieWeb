declare global {
  interface Window {
    __SG_SESSION_ACTIVE?: boolean;
  }
}

export function isSessionActive(): boolean {
  try {
    return !!(window && window.__SG_SESSION_ACTIVE);
  } catch {
    return false;
  }
}

export function acquireSession(): boolean {
  try {
    if (window.__SG_SESSION_ACTIVE) return false;
    window.__SG_SESSION_ACTIVE = true;
    return true;
  } catch {
    return false;
  }
}

export function releaseSession(): void {
  try {
    window.__SG_SESSION_ACTIVE = false;
  } catch { }
}

export default { isSessionActive, acquireSession, releaseSession };
