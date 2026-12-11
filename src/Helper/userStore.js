const STORAGE_KEY = "currentUser";
const listeners = new Set();

function readUser() {
  try {
    const savedUser = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (savedUser && savedUser.id && savedUser.email && savedUser.name) {
      return { id: savedUser.id, email: savedUser.email, name: savedUser.name };
    }
  } catch {
    // Storage can be unavailable in private browsing or during SSR.
  }
  return null;
}

let currentUser = typeof window === "undefined" ? null : readUser();

function emitChange() {
  listeners.forEach((listener) => listener());
}

export const userStore = {
  getUser: () => currentUser,
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  login(user) {
    currentUser = user ? { id: user.id, email: user.email, name: user.name } : null;
    try {
      if (currentUser) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Keep the in-memory session when storage is unavailable.
    }
    emitChange();
  },
  logout() {
    currentUser = null;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Keep logout effective in memory when storage is unavailable.
    }
    emitChange();
  },
};

export const getUser = userStore.getUser;
export const subscribe = userStore.subscribe;
