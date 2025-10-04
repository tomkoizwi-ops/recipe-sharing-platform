'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { User, Edit3, Save, X, Calendar, Mail, Clock, ChefHat, Tag, Trash2 } from 'lucide-react'
import Toast from '@/components/Toast'
import Link from 'next/link'
import { getCategoryEmoji } from '@/lib/categories'
import LikeCount from '@/components/LikeCount'

interface ProfileData {
  id: string
  user_name: string | null
  full_name: string | null
  bio: string | null
  created_at: string
  updated_at: string
}

interface UserRecipe {
  id: string
  title: string
  ingredients: string
  instructions: string
  cooking_time: number
  difficulty: string
  category: string
  created_at: string
}

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth()
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [userRecipes, setUserRecipes] = useState<UserRecipe[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  
  // Form state
  const [formData, setFormData] = useState({
    user_name: '',
    full_name: '',
    bio: '',
  })

  const supabase = createClient()

  useEffect(() => {
    if (user && !authLoading) {
      fetchProfile()
      fetchUserRecipes()
    }
  }, [user, authLoading])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single()

      if (error) {
        console.error('Error fetching profile:', error)
        setError('Failed to load profile')
        return
      }

      setProfile(data)
      setFormData({
        user_name: data.user_name || '',
        full_name: data.full_name || '',
        bio: data.bio || '',
      })
    } catch (err) {
      console.error('Error:', err)
      setError('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const fetchUserRecipes = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching user recipes:', error)
        return
      }

      setUserRecipes(data || [])
    } catch (err) {
      console.error('Error:', err)
    }
  }

  const handleDeleteRecipe = async (recipeId: string) => {
    if (!confirm('Are you sure you want to delete this recipe? This action cannot be undone.')) {
      return
    }

    try {
      const { error } = await supabase
        .from('recipes')
        .delete()
        .eq('id', recipeId)
        .eq('user_id', user?.id) // Ensure user can only delete their own recipes

      if (error) {
        console.error('Error deleting recipe:', error)
        setError('Failed to delete recipe')
        return
      }

      // Refresh recipes list
      await fetchUserRecipes()
      setToastMessage('Recipe deleted successfully!')
      setShowToast(true)
    } catch (err) {
      console.error('Error:', err)
      setError('Failed to delete recipe')
    }
  }

  const handleSave = async () => {
    if (!user) return

    try {
      setSaving(true)
      setError('')

      const { error } = await supabase
        .from('profiles')
        .update({
          user_name: formData.user_name || null,
          full_name: formData.full_name || null,
          bio: formData.bio || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) {
        console.error('Error updating profile:', error)
        setError('Failed to update profile')
        return
      }

      // Refresh profile data
      await fetchProfile()
      setEditing(false)
      setToastMessage('Profile updated successfully!')
      setShowToast(true)
    } catch (err) {
      console.error('Error:', err)
      setError('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    if (profile) {
      setFormData({
        user_name: profile.user_name || '',
        full_name: profile.full_name || '',
        bio: profile.bio || '',
      })
    }
    setEditing(false)
    setError('')
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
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
          <p className="text-gray-600 mb-6">You need to be signed in to view your profile.</p>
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
          <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">
                    {profile?.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                  </span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    {profile?.full_name || 'Your Profile'}
                  </h1>
                  <p className="text-gray-600">@{profile?.user_name || 'username'}</p>
                  {profile?.bio && (
                    <p className="text-gray-700 mt-2 max-w-md">{profile.bio}</p>
                  )}
                </div>
              </div>
              
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {/* Profile Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Email */}
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{user.email}</p>
                </div>
              </div>

              {/* Join Date */}
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Member since</p>
                  <p className="font-medium text-gray-900">
                    {profile?.created_at ? formatDate(profile.created_at) : 'Unknown'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Edit Form */}
          {editing && (
            <div className="bg-white rounded-xl shadow-sm border p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Profile</h2>
              
              <div className="space-y-6">
                {/* Full Name */}
                <div>
                  <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                      <input
                        type="text"
                        id="full_name"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
                        placeholder="Enter your full name"
                      />
                </div>

                {/* Username */}
                <div>
                  <label htmlFor="user_name" className="block text-sm font-medium text-gray-700 mb-2">
                    Username
                  </label>
                      <input
                        type="text"
                        id="user_name"
                        value={formData.user_name}
                        onChange={(e) => setFormData({ ...formData, user_name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
                        placeholder="Enter your username"
                      />
                  <p className="text-sm text-gray-500 mt-1">
                    This will be your public username on RecipeShare
                  </p>
                </div>

                {/* Bio */}
                <div>
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-vertical text-black"
                    placeholder="Tell us about yourself, your cooking style, favorite cuisines, or anything you'd like to share..."
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Optional: Share a bit about yourself with the community
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-4 mt-8">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
                
                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          )}

          {/* Stats Section */}
          <div className="bg-white rounded-xl shadow-sm border p-8 mt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Activity</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-orange-50 rounded-lg">
                <div className="text-3xl font-bold text-orange-600 mb-2">{userRecipes.length}</div>
                <div className="text-gray-600">Recipes Created</div>
              </div>
              
              <div className="text-center p-6 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600 mb-2">0</div>
                <div className="text-gray-600">Recipes Favorited</div>
              </div>
              
              <div className="text-center p-6 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600 mb-2">0</div>
                <div className="text-gray-600">Total Views</div>
              </div>
            </div>
          </div>

          {/* User Recipes Section */}
          <div className="bg-white rounded-xl shadow-sm border p-8 mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Your Recipes</h2>
              <Link
                href="/create"
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Create New Recipe
              </Link>
            </div>

            {userRecipes.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🍽️</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No recipes yet</h3>
                <p className="text-gray-600 mb-6">Start sharing your favorite recipes with the community!</p>
                <Link
                  href="/create"
                  className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  Create Your First Recipe
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userRecipes.map((recipe) => (
                  <div key={recipe.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                        {recipe.title}
                      </h3>
                      
                      {/* Recipe Meta */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center space-x-1 text-sm text-gray-600">
                            <Clock className="h-4 w-4" />
                            <span>{recipe.cooking_time}m</span>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            recipe.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                            recipe.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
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

                      {/* Created Date */}
                      <div className="text-xs text-gray-500 mb-4">
                        Created {new Date(recipe.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-4 border-t">
                      <Link
                        href={`/recipe/${recipe.id}`}
                        className="text-orange-600 hover:text-orange-700 font-medium text-sm"
                      >
                        View Recipe →
                      </Link>
                      <div className="flex items-center space-x-2">
                        <Link
                          href={`/edit/${recipe.id}`}
                          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Edit recipe"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteRecipe(recipe.id)}
                          className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete recipe"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
