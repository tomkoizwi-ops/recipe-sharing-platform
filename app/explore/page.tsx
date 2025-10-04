'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/AuthProvider'
import { Search, Filter, Clock, ChefHat, Tag, User, Heart } from 'lucide-react'
import Link from 'next/link'
import { RECIPE_CATEGORIES, getCategoryEmoji } from '@/lib/categories'
import { useFavorites } from '@/lib/hooks/useFavorites'
import LikeButton from '@/components/LikeButton'
import LikeCount from '@/components/LikeCount'
import FavoriteButton from '@/components/FavoriteButton'
import Toast from '@/components/Toast'

interface Recipe {
  id: string
  title: string
  ingredients: string
  instructions: string
  cooking_time: number
  difficulty: string
  category: string
  created_at: string
  photo_url: string | null
  photo_alt_text: string | null
  profiles: {
    full_name: string | null
    user_name: string | null
    bio: string | null
  }
}

export default function ExplorePage() {
  const { user, loading: authLoading } = useAuth()
  const { isFavorited, toggleFavorite, loading: favoritesLoading } = useFavorites()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState<'success' | 'error'>('success')

  const supabase = createClient()

  useEffect(() => {
    // Redirect to sign-up if not authenticated
    if (!authLoading && !user) {
      router.push('/auth/sign-up')
      return
    }

    // Set initial category from URL params
    const categoryParam = searchParams.get('category')
    if (categoryParam) {
      setSelectedCategory(categoryParam)
    }
    
    if (user) {
      fetchRecipes()
    }
  }, [sortBy, searchParams, user, authLoading, router])

  const fetchRecipes = async () => {
    try {
      setLoading(true)
      setError('')

      const query = supabase
        .from('recipes')
        .select(`
          *,
          profiles (
            full_name,
            user_name,
            bio
          )
        `)
        .order('created_at', { ascending: sortBy === 'oldest' })

      const { data, error } = await query

      if (error) {
        console.error('Error fetching recipes:', error)
        setError('Failed to load recipes')
        return
      }

      setRecipes(data || [])
    } catch (err) {
      console.error('Error:', err)
      setError('Failed to load recipes')
    } finally {
      setLoading(false)
    }
  }

  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = recipe.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         recipe.ingredients.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         recipe.category.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesCategory = !selectedCategory || recipe.category.toLowerCase() === selectedCategory.toLowerCase()
    const matchesDifficulty = !selectedDifficulty || recipe.difficulty === selectedDifficulty

    return matchesSearch && matchesCategory && matchesDifficulty
  })

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  // Use predefined categories instead of dynamic ones for consistency
  const categories = RECIPE_CATEGORIES

      if (authLoading) {
        return (
          <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Authenticating...</p>
            </div>
          </div>
        )
      }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-sm border p-8 max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please sign in</h1>
          <p className="text-gray-600 mb-6">You need to be signed in to explore recipes.</p>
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
    <>
      <Toast
        message={toastMessage}
        type={toastType}
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
      <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Explore Recipes</h1>
          <p className="text-gray-600">Discover amazing recipes from our community</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search recipes, ingredients, or categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>
                    {getCategoryEmoji(category)} {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
              >
                <option value="">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Sort Options */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
            <div className="text-sm text-gray-600">
              {filteredRecipes.length} recipe{filteredRecipes.length !== 1 ? 's' : ''} found
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Recipes Grid */}
        {filteredRecipes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No recipes found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedCategory || selectedDifficulty 
                ? 'Try adjusting your search or filters'
                : 'Be the first to share a recipe!'
              }
            </p>
            <Link
              href="/create"
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Create Recipe
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.map((recipe) => (
              <div key={recipe.id} className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-lg transition-shadow">
                {/* Recipe Photo */}
                {recipe.photo_url && (
                  <div className="w-full h-48 overflow-hidden">
                    <img
                      src={recipe.photo_url}
                      alt={recipe.photo_alt_text || recipe.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6">
                        {/* Recipe Header */}
                        <div className="mb-4">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="text-xl font-semibold text-gray-900 line-clamp-2 flex-grow">
                              {recipe.title}
                            </h3>
                            <div className="flex items-center space-x-1 ml-2">
                              {/* Like Button */}
                              <LikeButton 
                                recipeId={recipe.id} 
                                size="sm" 
                                showCount={false}
                                variant="minimal"
                                className="p-1"
                              />
                              {/* Favorite Button */}
                              <FavoriteButton 
                                recipeId={recipe.id}
                                size="sm"
                                variant="minimal"
                                className="p-1"
                              />
                            </div>
                          </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <User className="h-4 w-4" />
                      <span>{recipe.profiles.full_name || recipe.profiles.user_name || 'Anonymous'}</span>
                    </div>
                  </div>

                        {/* Recipe Meta */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-1 text-sm text-gray-600">
                              <Clock className="h-4 w-4" />
                              <span>{recipe.cooking_time}m</span>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(recipe.difficulty)}`}>
                              {recipe.difficulty}
                            </span>
                            {/* Like Count */}
                            <LikeCount 
                              recipeId={recipe.id}
                              size="sm"
                              showIcon={true}
                              className="text-gray-600"
                            />
                          </div>
                          <div className="flex items-center space-x-1 text-sm text-gray-600">
                            <Tag className="h-4 w-4" />
                            <span>{getCategoryEmoji(recipe.category)} {recipe.category}</span>
                          </div>
                        </div>

                  {/* Ingredients Preview */}
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {recipe.ingredients.split('\n').slice(0, 3).join(', ')}
                      {recipe.ingredients.split('\n').length > 3 && '...'}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <span className="text-xs text-gray-500">
                      {formatDate(recipe.created_at)}
                    </span>
                    <Link
                      href={`/recipe/${recipe.id}`}
                      className="text-orange-600 hover:text-orange-700 font-medium text-sm"
                    >
                      View Recipe →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </>
  )
}
