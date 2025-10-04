'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/AuthProvider'
import { Heart, Clock, ChefHat, Tag, User, ArrowLeft, Edit } from 'lucide-react'
import Link from 'next/link'
import { getCategoryEmoji } from '@/lib/categories'
import FavoriteButton from '@/components/FavoriteButton'
import LikeCount from '@/components/LikeCount'

interface FavoriteRecipe {
  id: string
  title: string
  ingredients: string
  instructions: string
  cooking_time: number
  difficulty: 'easy' | 'medium' | 'hard'
  category: string
  created_at: string
  photo_url: string | null
  photo_alt_text: string | null
  user_id: string
  profiles: {
    full_name: string | null
    user_name: string | null
    bio: string | null
  }
  favorites: {
    id: string
    created_at: string
  }
}

export default function FavoritesPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [favoriteRecipes, setFavoriteRecipes] = useState<FavoriteRecipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const supabase = createClient()

  useEffect(() => {
    // Redirect to sign-up if not authenticated
    if (!authLoading && !user) {
      router.push('/auth/sign-up')
      return
    }

    if (user) {
      fetchFavoriteRecipes()
    }
  }, [user, authLoading, router])

  const fetchFavoriteRecipes = async () => {
    if (!user) return

    try {
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('favorites')
        .select(`
          id,
          created_at,
          recipes!inner (
            id,
            title,
            ingredients,
            instructions,
            cooking_time,
            difficulty,
            category,
            created_at,
            photo_url,
            photo_alt_text,
            user_id,
            profiles!inner (
              full_name,
              user_name,
              bio
            )
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching favorite recipes:', error)
        setError('Failed to load favorite recipes.')
        return
      }

      // Transform the data to match our interface
      const transformedData = data?.map(item => {
        const recipe = Array.isArray(item.recipes) ? item.recipes[0] : item.recipes
        const profile = Array.isArray(recipe?.profiles) ? recipe.profiles[0] : recipe?.profiles
        return {
          id: recipe?.id,
          title: recipe?.title,
          ingredients: recipe?.ingredients,
          instructions: recipe?.instructions,
          cooking_time: recipe?.cooking_time,
          difficulty: recipe?.difficulty,
          category: recipe?.category,
          created_at: recipe?.created_at,
          photo_url: recipe?.photo_url,
          photo_alt_text: recipe?.photo_alt_text,
          user_id: recipe?.user_id,
          profiles: profile || { full_name: null, user_name: null, bio: null },
          favorites: {
            id: item.id,
            created_at: item.created_at
          }
        }
      }) || []

      setFavoriteRecipes(transformedData)
    } catch (err) {
      console.error('Unexpected error:', err)
      setError('An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveFavorite = async (recipeId: string) => {
    if (!user) return

    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('recipe_id', recipeId)

      if (error) {
        console.error('Error removing favorite:', error)
        setError('Failed to remove favorite.')
        return
      }

      // Refresh the favorites list
      await fetchFavoriteRecipes()
    } catch (err) {
      console.error('Error:', err)
      setError('Failed to remove favorite.')
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'hard':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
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
          <p className="text-gray-600 mb-6">You need to be signed in to view your favorites.</p>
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
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/explore" className="flex items-center text-gray-600 hover:text-gray-900 transition-colors">
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Explore
            </Link>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Your Favorites</h1>
              <p className="text-gray-600">Recipes you&apos;ve saved for later</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-orange-500">
            <Heart className="h-6 w-6" />
            <span className="text-lg font-semibold">{favoriteRecipes.length}</span>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Favorites Grid */}
        {favoriteRecipes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💔</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h3>
            <p className="text-gray-600 mb-6">Start exploring recipes and add them to your favorites!</p>
            <Link
              href="/explore"
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Explore Recipes
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoriteRecipes.map((recipe) => (
              <div key={recipe.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-200 h-full flex flex-col">
                {/* Recipe Photo */}
                {recipe.photo_url ? (
                  <div className="w-full h-48 overflow-hidden">
                    <img
                      src={recipe.photo_url}
                      alt={recipe.photo_alt_text || recipe.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500 text-sm font-medium">
                    No Image
                  </div>
                )}
                
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-semibold text-gray-900 line-clamp-2 flex-grow">
                      {recipe.title}
                    </h3>
                    <FavoriteButton 
                      recipeId={recipe.id}
                      size="sm"
                      variant="minimal"
                      className="ml-2 text-red-500 hover:text-red-700"
                    />
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-3 flex-grow">
                    {recipe.ingredients.split('\n').slice(0, 3).join(', ')}...
                  </p>

                  {/* Recipe Meta */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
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
                      <span>{getCategoryEmoji(recipe.category)}</span>
                    </div>
                  </div>

                  {/* Category */}
                  <div className="text-sm text-gray-600 mb-3">
                    {getCategoryEmoji(recipe.category)} {recipe.category}
                  </div>

                  {/* Author */}
                  <div className="flex items-center space-x-2 text-sm text-gray-700 mt-auto pt-4 border-t border-gray-100">
                    <User className="h-4 w-4 text-gray-500" />
                    <span>By {recipe.profiles?.full_name || recipe.profiles?.user_name || 'Anonymous'}</span>
                  </div>

                  {/* Added to favorites date */}
                  <div className="text-xs text-gray-500 mt-2">
                    Added {new Date(recipe.favorites.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="p-6 pt-0 space-y-2">
                  <Link
                    href={`/recipe/${recipe.id}`}
                    className="block w-full text-center bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    View Recipe
                  </Link>
                  {/* Edit Button - Only show if user owns the recipe */}
                  {user && recipe.user_id === user.id && (
                    <Link
                      href={`/edit/${recipe.id}`}
                      className="block w-full text-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      Edit Recipe
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
