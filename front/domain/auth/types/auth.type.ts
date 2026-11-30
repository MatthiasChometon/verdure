import type { ComputedRef, Ref } from 'vue';
import type { MeQuery } from '#gql';

// The signed-in user. The generated `me` type is `... | null` and its `avatarUrl` is
// nullable: both are mapped to `undefined` once, in useAuth, so the app never sees `null`.
export type AuthUser = Omit<NonNullable<MeQuery['me']>, 'avatarUrl'> & {
  avatarUrl: string | undefined;
};

export type AuthStatus = 'idle' | 'pending' | 'success' | 'error';

export type UseAuth = {
  user: ComputedRef<AuthUser | undefined>;
  status: Ref<AuthStatus>;
  isLoggedIn: ComputedRef<boolean>;
  isAuthReady: ComputedRef<boolean>;
  googleEnabled: ComputedRef<boolean>;
  googleStatus: Ref<AuthStatus>;
  loadGoogleEnabled: () => Promise<void>;
  refresh: () => Promise<void>;
  loginWithGoogle: () => void;
  logout: () => Promise<void>;
};
