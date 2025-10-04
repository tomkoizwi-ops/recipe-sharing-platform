'use client'

import Link from 'next/link';
import { Search, TrendingUp, Clock, Users } from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthProvider';

export default function Hero() {
  const { user } = useAuth();
  return (
    <section className="relative bg-gray-100 py-20 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Discover & Share
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500">
              Amazing Recipes
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Join our community of food lovers. Create your free account to start sharing recipes and discovering amazing dishes from around the world.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              href={user ? "/explore" : "/auth/sign-up"}
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
            >
              <Search className="h-5 w-5" />
              <span>Explore Recipes</span>
            </Link>
            <Link
              href={user ? "/create" : "/auth/sign-up"}
              className="bg-white hover:bg-gray-50 text-gray-900 px-8 py-3 rounded-lg font-semibold border border-gray-200 transition-colors"
            >
              Share Your Recipe
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="bg-white/70 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <div className="text-2xl font-bold text-gray-900 mb-1">10K+</div>
            <div className="text-gray-600 text-sm">Recipes Shared</div>
          </div>
          <div className="bg-white/70 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <div className="text-2xl font-bold text-gray-900 mb-1">5K+</div>
            <div className="text-gray-600 text-sm">Home Cooks</div>
          </div>
          <div className="bg-white/70 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <div className="text-2xl font-bold text-gray-900 mb-1">50+</div>
            <div className="text-gray-600 text-sm">Countries</div>
          </div>
          <div className="bg-white/70 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <div className="text-2xl font-bold text-gray-900 mb-1">4.8★</div>
            <div className="text-gray-600 text-sm">Avg Rating</div>
          </div>
        </div>
      </div>

      {/* Background Decoration */}
      <div className="absolute top-10 left-10 text-6xl opacity-10 rotate-12">🍳</div>
      <div className="absolute top-20 right-20 text-4xl opacity-10 -rotate-12">🥘</div>
      <div className="absolute bottom-10 left-20 text-5xl opacity-10 rotate-45">🍝</div>
      <div className="absolute bottom-20 right-10 text-3xl opacity-10 -rotate-45">🥗</div>
    </section>
  );
}
