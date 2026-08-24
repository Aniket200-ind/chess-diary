import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { loginWithGoogle, loginWithGoogleRedirect, logoutUser } from '../lib/firebase';
import { LogIn, LogOut, Loader2, RefreshCw } from 'lucide-react';

interface SyncHeaderProps {
  user: User | null;
  isLoadingAuth: boolean;
  isSyncing: boolean;
  onUserUpdate?: (user: User | null) => void;
}

export const SyncHeader: React.FC<SyncHeaderProps> = ({
  user,
  isLoadingAuth,
  isSyncing,
  onUserUpdate,
}) => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSignIn = async () => {
    try {
      setIsSigningIn(true);
      setErrorMsg(null);
      const signedInUser = await loginWithGoogle();
      if (signedInUser && onUserUpdate) {
        onUserUpdate(signedInUser);
      }
    } catch (err: any) {
      console.error('Sign-in failed:', err);
      if (err?.code === 'auth/popup-blocked') {
        setErrorMsg('Popup was blocked by your browser. Redirecting directly...');
        try {
          await loginWithGoogleRedirect();
        } catch (redirectErr: any) {
          setErrorMsg(redirectErr?.message || 'Sign in failed.');
        }
      } else if (
        err?.code === 'auth/unauthorized-domain' ||
        err?.message?.includes('unauthorized domain') ||
        err?.message?.includes('authorized domain')
      ) {
        setErrorMsg(
          `Domain not authorized in Firebase. Add "${typeof window !== 'undefined' ? window.location.hostname : 'your domain'}" to Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (err?.code === 'auth/popup-closed-by-user') {
        // User closed the popup intentionally, no need for scary error
        setErrorMsg(null);
      } else {
        setErrorMsg(err?.message || 'Sign in failed. Please try again.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleRedirectSignIn = async () => {
    try {
      setIsSigningIn(true);
      setErrorMsg(null);
      await loginWithGoogleRedirect();
    } catch (err: any) {
      console.error('Redirect sign-in error:', err);
      setErrorMsg(err?.message || 'Redirect sign-in failed.');
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error('Sign-out failed:', err);
    }
  };

  return (
    <div className="flex flex-col gap-2 pb-3 border-b border-[#26211C]/80">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Title */}
        <div className="flex items-center gap-3">
          <img
            src="/favicon-32x32.png"
            alt="Chess King Logo"
            className="w-9 h-9 rounded-xl border border-[#D99A46]/40 shadow object-cover"
          />
          <div>
            <h1 className="text-base sm:text-lg font-serif-heading text-[#F5EFE6] tracking-tight flex items-center gap-2">
              <span>Chess Self-Analysis Journal</span>
            </h1>
          </div>
        </div>

        {/* Cloud & Account Actions */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          {isLoadingAuth ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181512] border border-[#26211C] text-xs font-mono text-[#8E877E]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D99A46]" />
              <span>Connecting...</span>
            </div>
          ) : user ? (
            <div className="flex items-center gap-2.5">
              {/* Sync indicator */}
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#18231C] border border-[#2C483D] text-[11px] font-mono text-[#58B69B]"
                title="Real-time cloud database connected"
              >
                {isSyncing ? (
                  <Loader2 className="w-3 h-3 animate-spin text-[#58B69B]" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-[#58B69B] animate-pulse" />
                )}
                <span>Cloud Synced</span>
              </div>

              {/* User info */}
              <div className="flex items-center gap-2 bg-[#181512] border border-[#26211C] px-2.5 py-1 rounded-xl">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="w-5 h-5 rounded-full border border-[#D99A46]/50"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-[#D99A46] text-[#13110E] text-xs flex items-center justify-center font-bold">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-xs font-medium text-[#F5EFE6] max-w-[110px] sm:max-w-[160px] truncate">
                  {user.displayName || user.email?.split('@')[0] || 'My Journal'}
                </span>

                <button
                  onClick={handleSignOut}
                  className="p-1 text-[#8E877E] hover:text-[#E06A55] transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleSignIn}
                disabled={isSigningIn}
                className="px-3.5 py-1.5 rounded-xl bg-[#221D18] hover:bg-[#2C251F] border border-[#D99A46]/40 hover:border-[#D99A46] text-[#F5EFE6] text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                title="Sign in with Google to access your games on phone and laptop"
              >
                {isSigningIn ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D99A46]" />
                ) : (
                  <LogIn className="w-3.5 h-3.5 text-[#D99A46]" />
                )}
                <span>Sign in with Google</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {errorMsg && (
        <div className="w-full text-xs text-[#E06A55] bg-[#2B1B1B] border border-[#482C2C] p-2.5 rounded-xl flex items-center justify-between gap-3 mt-1">
          <div className="flex items-center gap-2">
            <span className="shrink-0 font-bold">⚠️</span>
            <span>{errorMsg}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleRedirectSignIn}
              className="px-2.5 py-1 bg-[#3A2222] hover:bg-[#4A2C2C] text-[#F5EFE6] rounded-lg text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Direct Sign-in</span>
            </button>
            <button
              onClick={() => setErrorMsg(null)}
              className="p-1 hover:text-[#F5EFE6] text-[#8E877E] cursor-pointer"
              title="Dismiss"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
