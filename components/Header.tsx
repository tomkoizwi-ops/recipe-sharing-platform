'use client';

import Link from 'next/link';
import { User, Bookmark, PlusCircle, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthProvider';

export default function Header() {
  const { user, signOut, loading } = useAuth();
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
            <span className="text-white font-bold text-lg">R</span>
          </div>
          <span className="font-bold text-xl text-gray-900">RecipeShare</span>
        </Link>


        {/* Navigation */}
        <nav className="flex items-center space-x-4">
          <Link
            href={user ? "/explore" : "/auth/sign-up"}
            className="hidden sm:block text-gray-600 hover:text-gray-900 font-medium"
          >
            Explore
          </Link>
          
          {user ? (
            <>
              <Link
                href="/create"
                className="flex items-center space-x-1 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                <PlusCircle className="h-4 w-4" />
                <span className="hidden sm:block">Create Recipe</span>
              </Link>
              <Link
                href="/favorites"
                className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                title="View favorites"
              >
                <Bookmark className="h-5 w-5" />
              </Link>
              <Link
                href="/profile"
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <User className="h-5 w-5" />
              </Link>
              <button
                onClick={() => signOut()}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Sign out"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/sign-in"
                className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 font-medium"
              >
                <LogIn className="h-4 w-4" />
                <span className="hidden sm:block">Sign In</span>
              </Link>
              <Link
                href="/auth/sign-up"
                className="flex items-center space-x-1 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:block">Sign Up</span>
              </Link>
            </>
          )}
        </nav>
      </div>

    </header>
  );
}
