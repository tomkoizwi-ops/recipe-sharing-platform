'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { Save, ArrowLeft, Clock, ChefHat, Tag } from 'lucide-react'
import Link from 'next/link'
import Toast from '@/components/Toast'
import PhotoUpload from '@/components/PhotoUpload'
import LoadingSpinner from '@/components/LoadingSpinner'
import { RECIPE_CATEGORIES, getCategoryEmoji } from '@/lib/categories'

export default function CreateRecipe() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      setError('You must be signed in to create a recipe')
      return
    }

    // Validation
    if (!formData.title.trim()) {
      setError('Recipe title is required')
      return
    }
    if (!formData.ingredients.trim()) {
      setError('Ingredients are required')
      return
    }
    if (!formData.instructions.trim()) {
      setError('Instructions are required')
      return
    }
    if (!formData.cooking_time || parseInt(formData.cooking_time) <= 0) {
      setError('Cooking time must be greater than 0')
      return
    }
    if (!formData.difficulty) {
      setError('Please select a difficulty level')
      return
    }
    if (!formData.category.trim()) {
      setError('Category is required')
      return
    }

    try {
      setLoading(true)
      setError('')

      const { error } = await supabase
        .from('recipes')
        .insert({
          user_id: user.id,
          title: formData.title.trim(),
          ingredients: formData.ingredients.trim(),
          instructions: formData.instructions.trim(),
          cooking_time: parseInt(formData.cooking_time),
          difficulty: formData.difficulty,
          category: formData.category.trim(),
          photo_url: formData.photo_url || null,
          photo_alt_text: formData.photo_alt_text || null,
        })

      if (error) {
        console.error('Error creating recipe:', error)
        setError('Failed to create recipe. Please try again.')
        return
      }

      setToastMessage('Recipe created successfully!')
      setShowToast(true)
      
      // Redirect to explore page after a short delay
      setTimeout(() => {
        router.push('/explore')
      }, 2000)

    } catch (err) {
      console.error('Error:', err)
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (error) setError('') // Clear error when user starts typing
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
          <p className="text-gray-600 mb-6">You need to be signed in to create a recipe.</p>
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
                href="/"
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Create New Recipe</h1>
                <p className="text-gray-600">Share your favorite dish with the community</p>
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
                  disabled={loading}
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
                    <Tag className="inline h-4 w-4 mr-1" />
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
                    <ChefHat className="inline h-4 w-4 mr-1" />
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
                  <Clock className="inline h-4 w-4 mr-1" />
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
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-vertical text-black"
                  placeholder="List each ingredient on a new line:&#10;2 cups all-purpose flour&#10;1 cup sugar&#10;2 eggs&#10;1/2 cup butter"
                  required
                />
                <p className="text-sm text-gray-500 mt-2">
                  List each ingredient on a separate line for better readability
                </p>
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
                  rows={10}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-vertical text-black"
                  placeholder="Write step-by-step instructions:&#10;1. Preheat oven to 350°F&#10;2. Mix dry ingredients in a bowl&#10;3. Add wet ingredients and mix well&#10;4. Bake for 12-15 minutes"
                  required
                />
                <p className="text-sm text-gray-500 mt-2">
                  Write clear, step-by-step instructions for the best results
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t">
                <Link
                  href="/"
                  className="px-6 py-3 text-gray-600 hover:text-gray-900 font-medium transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <LoadingSpinner size="sm" className="border-white" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>{loading ? 'Creating Recipe...' : 'Create Recipe'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}
