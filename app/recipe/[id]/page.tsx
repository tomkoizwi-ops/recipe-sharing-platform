'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/AuthProvider'
import { Clock, ChefHat, Tag, User, Calendar, ArrowLeft, Heart, Edit } from 'lucide-react'
import Link from 'next/link'
import { getCategoryEmoji } from '@/lib/categories'
import { useFavorites } from '@/lib/hooks/useFavorites'
import LikeButton from '@/components/LikeButton'
import LikeCount from '@/components/LikeCount'
import FavoriteButton from '@/components/FavoriteButton'
import CommentsSectionThreaded from '@/components/CommentsSectionThreaded'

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

export default function RecipeDetailPage() {
  const { user, loading: authLoading } = useAuth()
  const { isFavorited, toggleFavorite, loading: favoritesLoading } = useFavorites()
  const router = useRouter()
  const params = useParams()
  const recipeId = params.id as string
  
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const supabase = createClient()

  useEffect(() => {
    // Redirect to sign-up if not authenticated
    if (!authLoading && !user) {
      router.push('/auth/sign-up')
      return
    }

    if (recipeId && user) {
      fetchRecipe()
    }
  }, [recipeId, user, authLoading, router])

  const fetchRecipe = async () => {
    try {
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('recipes')
        .select(`
          *,
          profiles (
            full_name,
            user_name,
            bio
          )
        `)
        .eq('id', recipeId)
        .single()

      if (error) {
        console.error('Error fetching recipe:', error)
        setError('Recipe not found')
        return
      }

      setRecipe(data)
    } catch (err) {
      console.error('Error:', err)
      setError('Failed to load recipe')
    } finally {
      setLoading(false)
    }
  }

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
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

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
          <p className="text-gray-600 mb-6">You need to be signed in to view recipes.</p>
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

  if (error || !recipe) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-sm border p-8 max-w-md">
          <div className="text-6xl mb-4">😕</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Recipe not found</h1>
          <p className="text-gray-600 mb-6">The recipe you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Link
            href="/explore"
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Browse Recipes
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            href="/explore"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Recipes</span>
          </Link>
        </div>

        {/* Recipe Header */}
        <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
          <div className="mb-6">
            <div className="flex items-start justify-between mb-4">
              <h1 className="text-4xl font-bold text-gray-900 flex-grow">{recipe.title}</h1>
                  <div className="flex items-center space-x-2 ml-4">
                    {/* Edit Button - Only show if user owns the recipe */}
                    {user && (recipe as any).user_id === user.id && (
                      <Link
                        href={`/edit/${recipe.id}`}
                        className="p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
                        title="Edit recipe"
                      >
                        <Edit className="h-6 w-6" />
                      </Link>
                    )}
                    {/* Like Button */}
                    <LikeButton 
                      recipeId={recipe.id} 
                      size="lg" 
                      showCount={true}
                      variant="default"
                      className="p-3 rounded-full hover:bg-gray-100 transition-colors"
                    />
                    {/* Favorite Button */}
                    <FavoriteButton 
                      recipeId={recipe.id}
                      size="lg"
                      variant="outline"
                      showText={true}
                      className="shadow-sm"
                    />
                  </div>
            </div>
            
            {/* Author Info */}
            <div className="mb-4">
              <div className="flex items-center space-x-3 mb-2">
                <User className="h-5 w-5 text-gray-400" />
                <span className="text-gray-600">
                  By {recipe.profiles.full_name || recipe.profiles.user_name || 'Anonymous'}
                </span>
                <span className="text-gray-400">•</span>
                <div className="flex items-center space-x-1 text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDate(recipe.created_at)}</span>
                </div>
              </div>
              {recipe.profiles.bio && (
                <p className="text-gray-600 text-sm ml-8 max-w-2xl">{recipe.profiles.bio}</p>
              )}
            </div>

                {/* Recipe Meta */}
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-600">{recipe.cooking_time} minutes</span>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(recipe.difficulty)}`}>
                    {recipe.difficulty}
                  </span>

                  <div className="flex items-center space-x-2">
                    <Tag className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-600">{getCategoryEmoji(recipe.category)} {recipe.category}</span>
                  </div>

                  {/* Like Count */}
                  <LikeCount 
                    recipeId={recipe.id}
                    size="md"
                    showIcon={true}
                    className="text-gray-600"
                  />
                </div>
          </div>
        </div>

        {/* Recipe Photo */}
        {recipe.photo_url && (
          <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
            <div className="w-full h-96 overflow-hidden rounded-lg">
              <img
                src={recipe.photo_url}
                alt={recipe.photo_alt_text || recipe.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {/* Recipe Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Ingredients */}
          <div className="bg-white rounded-xl shadow-sm border p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Ingredients</h2>
            <div className="space-y-3">
              {recipe.ingredients.split('\n').map((ingredient, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-gray-700">{ingredient.trim()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-white rounded-xl shadow-sm border p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Instructions</h2>
            <div className="space-y-6">
              {recipe.instructions.split('\n').map((instruction, index) => {
                if (!instruction.trim()) return null
                return (
                  <div key={index} className="flex items-start space-x-4">
                    <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 leading-relaxed">{instruction.trim()}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Recipe Tips */}
        <div className="bg-orange-50 rounded-xl border border-orange-200 p-8 mt-8">
          <h3 className="text-xl font-semibold text-orange-900 mb-4">💡 Cooking Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-orange-800">
            <div>
              <strong>Prep Time:</strong> Make sure all ingredients are at room temperature for best results.
            </div>
            <div>
              <strong>Storage:</strong> Store leftovers in an airtight container in the refrigerator.
              </div>
            </div>
          </div>
        </div>

              {/* Comments Section */}
              <CommentsSectionThreaded recipeId={recipe.id} />
      </div>
    )
  }
