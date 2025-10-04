'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/AuthProvider'
import { RECIPE_CATEGORIES, getCategoryEmoji, getCategoryDescription } from '@/lib/categories'
import Link from 'next/link'

interface CategoryStats {
  category: string
  count: number
}

export default function CategoriesPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    // Redirect to sign-up if not authenticated
    if (!authLoading && !user) {
      router.push('/auth/sign-up')
      return
    }

    if (user) {
      fetchCategoryStats()
    }
  }, [user, authLoading, router])

  const fetchCategoryStats = async () => {
    try {
      setLoading(true)
      
      // Get recipe counts for each category
      const { data, error } = await supabase
        .from('recipes')
        .select('category')

      if (error) {
        console.error('Error fetching category stats:', error)
        return
      }

      // Count recipes per category
      const counts: Record<string, number> = {}
      data?.forEach(recipe => {
        if (recipe.category) {
          counts[recipe.category] = (counts[recipe.category] || 0) + 1
        }
      })

      // Create stats array with all categories
      const stats = RECIPE_CATEGORIES.map(category => ({
        category,
        count: counts[category] || 0
      }))

      setCategoryStats(stats)
    } catch (err) {
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-sm border p-8 max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please sign in</h1>
          <p className="text-gray-600 mb-6">You need to be signed in to browse categories.</p>
          <Link
            href="/auth/sign-up"
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Browse by Category</h1>
          <p className="text-gray-600">Discover recipes organized by type and cuisine</p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categoryStats.map(({ category, count }) => (
            <Link
              key={category}
              href={`/explore?category=${encodeURIComponent(category)}`}
              className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-lg transition-all duration-200 group"
            >
              <div className="text-center">
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">
                  {getCategoryEmoji(category)}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">
                  {category}
                </h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {getCategoryDescription(category)}
                </p>
                <div className="text-orange-600 font-medium">
                  {count} recipe{count !== 1 ? 's' : ''}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Popular Categories */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Most Popular Categories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryStats
              .filter(({ count }) => count > 0)
              .sort((a, b) => b.count - a.count)
              .slice(0, 6)
              .map(({ category, count }) => (
                <Link
                  key={category}
                  href={`/explore?category=${encodeURIComponent(category)}`}
                  className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getCategoryEmoji(category)}</span>
                    <div>
                      <h4 className="font-medium text-gray-900">{category}</h4>
                      <p className="text-sm text-gray-600">{count} recipes</p>
                    </div>
                  </div>
                  <div className="text-orange-600 font-semibold">
                    →
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
