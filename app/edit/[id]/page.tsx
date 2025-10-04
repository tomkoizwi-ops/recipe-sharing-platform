'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { Save, ArrowLeft, Clock, ChefHat, Tag } from 'lucide-react'
import Link from 'next/link'
import Toast from '@/components/Toast'
import PhotoUpload from '@/components/PhotoUpload'
import LoadingSpinner from '@/components/LoadingSpinner'
import { RECIPE_CATEGORIES, getCategoryEmoji } from '@/lib/categories'

interface Recipe {
  id: string
  title: string
  ingredients: string
  instructions: string
  cooking_time: number
  difficulty: string
  category: string
  photo_url: string | null
  photo_alt_text: string | null
  user_id: string
}

export default function EditRecipePage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const recipeId = params.id as string
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  
  const [formData, setFormData] = useState({
    title: '',
    ingredients: '',
    instructions: '',
    cooking_time: '',
    difficulty: '',
    category: '',
    photo_url: '',
    photo_alt_text: '',
  })

  const supabase = createClient()

  useEffect(() => {
    // Redirect to sign-up if not authenticated
    if (!authLoading && !user) {
      router.push('/auth/sign-up')
      return
    }

    if (user && recipeId) {
      fetchRecipe()
    }
  }, [user, authLoading, router, recipeId])

  const fetchRecipe = async () => {
    try {
      setLoading(true)
      setError('')

      const { data: recipe, error } = await supabase
        .from('recipes')
        .select('*')
        .eq('id', recipeId)
        .single()

      if (error) {
        console.error('Error fetching recipe:', error)
        setError('Failed to load recipe.')
        return
      }

      // Check if user owns this recipe
      if (recipe.user_id !== user?.id) {
        setError('You can only edit your own recipes.')
        return
      }

      // Populate form with existing data
      setFormData({
        title: recipe.title || '',
        ingredients: recipe.ingredients || '',
        instructions: recipe.instructions || '',
        cooking_time: recipe.cooking_time?.toString() || '',
        difficulty: recipe.difficulty || '',
        category: recipe.category || '',
        photo_url: recipe.photo_url || '',
        photo_alt_text: recipe.photo_alt_text || '',
      })

    } catch (err) {
      console.error('Unexpected error:', err)
      setError('An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      setError('You must be logged in to edit recipes.')
      return
    }

    try {
      setSaving(true)
      setError('')

      // Basic validation
      if (!formData.title || !formData.ingredients || !formData.instructions || !formData.cooking_time || !formData.difficulty || !formData.category) {
        setError('Please fill in all required fields.')
        setSaving(false)
        return
      }

      const { error } = await supabase
        .from('recipes')
        .update({
          title: formData.title.trim(),
          ingredients: formData.ingredients.trim(),
          instructions: formData.instructions.trim(),
          cooking_time: parseInt(formData.cooking_time),
          difficulty: formData.difficulty,
          category: formData.category.trim(),
          photo_url: formData.photo_url || null,
          photo_alt_text: formData.photo_alt_text || null,
        })
        .eq('id', recipeId)
        .eq('user_id', user.id) // Extra security check

      if (error) {
        console.error('Error updating recipe:', error)
        setError('Failed to update recipe. Please try again.')
        return
      }

      setToastMessage('Recipe updated successfully!')
      setShowToast(true)
      
      // Redirect to recipe detail page after a short delay
      setTimeout(() => {
        router.push(`/recipe/${recipeId}`)
      }, 2000)

    } catch (err) {
      console.error('Error:', err)
      setError('An unexpected error occurred')
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (error) setError('') // Clear error when user starts typing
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
          <p className="text-gray-600 mb-6">You need to be signed in to edit recipes.</p>
          <Link
            href="/auth/sign-in"
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    )
  }

  if (error && !loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-sm border p-8 max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            href="/explore"
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Back to Recipes
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <Toast
        message={toastMessage}
        type="success"
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
      
      <div className="min-h-screen bg-gray-100 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <Link
                href={`/recipe/${recipeId}`}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Edit Recipe</h1>
                <p className="text-gray-600">Update your recipe details</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-xl shadow-sm border p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Error Message */}
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              {/* Recipe Photo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recipe Photo
                </label>
                <PhotoUpload
                  onPhotoUploaded={(url, altText) => {
                    setFormData(prev => ({
                      ...prev,
                      photo_url: url,
                      photo_alt_text: altText
                    }))
                  }}
                  currentPhotoUrl={formData.photo_url}
                  currentAltText={formData.photo_alt_text}
                  disabled={saving}
                />
              </div>

              {/* Recipe Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Recipe Title *
                </label>
                <input
                  type="text"
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
                  placeholder="e.g., Grandma's Chocolate Chip Cookies"
                  required
                />
              </div>

              {/* Category and Difficulty Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Category */}
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    id="category"
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
                    required
                  >
                    <option value="">Select a category</option>
                    {RECIPE_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {getCategoryEmoji(category)} {category}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Difficulty */}
                <div>
                  <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">
                    Difficulty *
                  </label>
                  <select
                    id="difficulty"
                    value={formData.difficulty}
                    onChange={(e) => handleInputChange('difficulty', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
                    required
                  >
                    <option value="">Select difficulty</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              {/* Cooking Time */}
              <div>
                <label htmlFor="cooking_time" className="block text-sm font-medium text-gray-700 mb-2">
                  Cooking Time (minutes) *
                </label>
                <input
                  type="number"
                  id="cooking_time"
                  value={formData.cooking_time}
                  onChange={(e) => handleInputChange('cooking_time', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
                  placeholder="e.g., 30"
                  min="1"
                  required
                />
              </div>

              {/* Ingredients */}
              <div>
                <label htmlFor="ingredients" className="block text-sm font-medium text-gray-700 mb-2">
                  Ingredients *
                </label>
                <textarea
                  id="ingredients"
                  value={formData.ingredients}
                  onChange={(e) => handleInputChange('ingredients', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
                  placeholder="List each ingredient on a new line..."
                  rows={6}
                  required
                />
              </div>

              {/* Instructions */}
              <div>
                <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-2">
                  Instructions *
                </label>
                <textarea
                  id="instructions"
                  value={formData.instructions}
                  onChange={(e) => handleInputChange('instructions', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
                  placeholder="Write step-by-step instructions..."
                  rows={8}
                  required
                />
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t">
                <Link
                  href={`/recipe/${recipeId}`}
                  className="px-6 py-3 text-gray-600 hover:text-gray-900 font-medium transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}