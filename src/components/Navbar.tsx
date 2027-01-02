'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  LogOut,
  LayoutDashboard,
  BookOpen,
  User as UserIcon,
  ShieldCheck,
  Menu,
  X,
  Sparkles
} from 'lucide-react';

const NAV_LINKS = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Courses', path: '/courses', icon: BookOpen },
  { name: 'Profile', path: '/profile', icon: UserIcon },
  { name: 'Admin', path: '/admin', icon: ShieldCheck },
] as const;

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let isMounted = true;

    async function checkUser() {
      if (!supabase) return;
      try {
        const { data: { user: authUser }, error } = await supabase.auth.getUser();
        if (error) {
          console.error('Error fetching auth user:', error.message);
        }
        if (isMounted) {
          setUser(authUser ?? null);
        }
      } catch (err) {
        console.error('Unexpected error checking auth status:', err);
      }
    }

    checkUser();

    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (isMounted) {
          setUser(session?.user ?? null);
        }
      });

      return () => {
        isMounted = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      isMounted = false;
    };
  }, []);

  // Admin link ለ Admin ብቻ (እውነተኛው ጥበቃ በ server ነው፤ ይህ UI ብቻ ነው)
  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    let cancelled = false;
    fetch('/api/user/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) setIsAdmin(data?.user?.role === 'ADMIN');
      })
      .catch(() => {
        if (!cancelled) setIsAdmin(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const visibleLinks = NAV_LINKS.filter((link) => link.path !== '/admin' || isAdmin);

  const handleSignOut = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
        router.push('/');
      } catch (err) {
        console.error('Error signing out:', err);
      }
    }
  };

  const isActive = (path: string) => pathname === path;
  const initial = (user?.email?.charAt(0) || 'E').toUpperCase();

  // ዳሽቦርድ ላይ ሲሆኑ ወደ ላይ ያሸብልላል (ቀድሞው ባህሪ)፤ ሌሎቹ በመደበኛ ይሄዳሉ
  const onLinkClick = (path: string) => (e: React.MouseEvent) => {
    setIsMobileMenuOpen(false);
    if (path === '/dashboard' && pathname === '/dashboard') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* ─── TOP BAR ─── */}
      <nav aria-label="ዋና ምናሌ" className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-canvas/80 backdrop-blur-2xl select-none">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Logo */}
          <button
            type="button"
            onClick={() => router.push('/')}
            className={`flex shrink-0 items-center gap-2.5 rounded-xl transition-transform active:scale-95 ${FOCUS}`}
            aria-label="EyOS Academy — ወደ መነሻ"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 shadow-lg shadow-indigo-500/30">
              <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
            </span>
            <span className="bg-gradient-to-r from-sky-300 via-indigo-300 to-fuchsia-300 bg-clip-text text-lg font-black tracking-wide text-transparent">EyOS</span>
            <span className="hidden rounded-full border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-indigo-300 sm:inline-block">Academy</span>
          </button>

          {/* Desktop links */}
          {user && (
            <div className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1 md:flex">
              {visibleLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    href={link.path}
                    onClick={onLinkClick(link.path)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${FOCUS} ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-md shadow-indigo-600/25'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Auth area */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <span
                  title={user.email ?? ''}
                  className="hidden h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-indigo-500/30 to-fuchsia-500/30 text-xs font-black text-white sm:flex"
                  aria-label={user.email ? `ገብተዋል፦ ${user.email}` : undefined}
                >
                  {initial}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className={`hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-slate-300 transition-all hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-300 sm:flex ${FOCUS}`}
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ውጣ</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className={`rounded-xl border border-white/10 bg-white/[0.03] p-2 text-slate-300 hover:text-white md:hidden ${FOCUS}`}
                  aria-label="ምናሌ"
                  aria-expanded={isMobileMenuOpen}
                  aria-controls="mobile-menu"
                >
                  {isMobileMenuOpen ? <X className="h-4 w-4 text-rose-300" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => router.push('/signup')}
                className={`rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 transition-all hover:from-indigo-500 hover:to-fuchsia-500 active:scale-95 ${FOCUS}`}
              >
                ይጀምሩ 🚀
              </button>
            )}
          </div>
        </div>

        {/* Mobile dropdown */}
        {user && isMobileMenuOpen && (
          <div id="mobile-menu" className="space-y-1 border-t border-white/10 bg-overlay/95 px-4 pb-4 pt-3 backdrop-blur-2xl md:hidden">
            {visibleLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={onLinkClick(link.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${FOCUS} ${
                    active ? 'border border-accent/30 bg-accent-soft text-indigo-200' : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-indigo-300' : 'text-slate-400'}`} aria-hidden="true" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleSignOut}
              className={`mt-2 flex w-full items-center gap-3 rounded-xl border border-danger/20 bg-danger-soft px-3 py-2.5 text-sm font-semibold text-rose-200 ${FOCUS}`}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" /> ውጣ
            </button>
          </div>
        )}
      </nav>

      {/* ─── MOBILE BOTTOM BAR (ብቸኛው የታች ናቭ) ─── */}
      {user && (
        <nav aria-label="ፈጣን ምናሌ" className="fixed inset-x-0 bottom-0 z-50 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          <div className="mx-auto flex max-w-md items-center justify-around rounded-2xl border border-white/10 bg-overlay/95 px-2 py-2 shadow-2xl shadow-black/50 backdrop-blur-2xl">
            {visibleLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={onLinkClick(link.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 transition-all ${FOCUS} ${
                    active ? 'text-indigo-300' : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${active ? 'bg-accent-soft' : ''}`}>
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] font-semibold tracking-tight">{link.name}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
