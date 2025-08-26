import { create } from 'zustand';

const persistKey = 'auth_session_v1';

const loadSession = () => {
  try {
    const raw = localStorage.getItem(persistKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const saveSession = (session) => {
  try {
    if (session) localStorage.setItem(persistKey, JSON.stringify(session));
    else localStorage.removeItem(persistKey);
  } catch {}
};

const useAuth = create((set, get) => ({
  user: loadSession()?.user || null,
  token: loadSession()?.token || null,
  isAuthenticated: !!loadSession()?.token,

  // Mock: email login
  loginWithEmail: async ({ email, password }) => {
    await new Promise((r) => setTimeout(r, 600));
    if (!email || !password || password.length < 4) {
      throw new Error('Invalid credentials');
    }
    const session = {
      user: { id: 1, name: 'Operator', email },
      token: 'mock-token-email',
    };
    //set(session);
    set({ ...session, isAuthenticated: true });
    saveSession(session);
    return true;
  },

  // Mock: request OTP for mobile
  requestOtp: async (mobile) => {
    await new Promise((r) => setTimeout(r, 600));
    if (!/^[0-9]{10}$/.test(mobile)) {
      throw new Error('Enter a valid 10-digit mobile number');
    }
    // In real integration: call API to send OTP
    return true;
  },

  // Mock: verify OTP
  verifyOtp: async ({ mobile, otp }) => {
    await new Promise((r) => setTimeout(r, 600));
    if (otp !== '123456') {
      throw new Error('Invalid OTP. Try 123456 for demo.');
    }
    const session = {
      user: { id: 2, name: 'Operator', mobile },
      token: 'mock-token-mobile',
    };
    //set(session);
    set({ ...session, isAuthenticated: true })
    saveSession(session);
    return true;
  },

  logout: () => {
    set({ user: null, token: null, isAuthenticated: false });
    saveSession(null);
  },
}));

export default useAuth;
