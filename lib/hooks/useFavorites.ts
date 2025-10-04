'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/AuthProvider'

export function useFavorites() {
  const { user } = useAuth()
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  // Fetch user's favorite recipe IDs
  const fetchFavoriteIds = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('recipe_id')
        .eq('user_id', user.id)

      if (error) {
        console.error('Error fetching favorites:', error.message || error)
        // If table doesn't exist, show helpful message
        if (error.message?.includes('relation "favorites" does not exist')) {
          console.error('Favorites table does not exist. Please run the SQL command to create it.')
        }
        return
      }

      const ids = new Set(data?.map(item => item.recipe_id) || [])
      setFavoriteIds(ids)
    } catch (err) {
      console.error('Unexpected error fetching favorites:', err)
    }
  }

  // Add recipe to favorites
  const addToFavorites = async (recipeId: string) => {
    if (!user) return { success: false, error: 'User not authenticated' }

    try {
      setLoading(true)
      const { error } = await supabase
        .from('favorites')
        .insert({
          user_id: user.id,
          recipe_id: recipeId
        })

      if (error) {
        console.error('Error adding to favorites:', error.message || error)
        // If table doesn't exist, show helpful message
        if (error.message?.includes('relation "favorites" does not exist')) {
          return { success: false, error: 'Favorites table does not exist. Please run the SQL command to create it.' }
        }
        return { success: false, error: error.message || 'Failed to add to favorites' }
      }

      // Update local state
      setFavoriteIds(prev => new Set([...prev, recipeId]))
      return { success: true }
    } catch (err) {
      console.error('Error:', err)
      return { success: false, error: 'An unexpected error occurred' }
    } finally {
      setLoading(false)
    }
  }

  // Remove recipe from favorites
  const removeFromFavorites = async (recipeId: string) => {
    if (!user) return { success: false, error: 'User not authenticated' }

    try {
      setLoading(true)
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('recipe_id', recipeId)

      if (error) {
        console.error('Error removing from favorites:', error.message || error)
        return { success: false, error: error.message || 'Failed to remove from favorites' }
      }

      // Update local state
      setFavoriteIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(recipeId)
        return newSet
      })
      return { success: true }
    } catch (err) {
      console.error('Error:', err)
      return { success: false, error: 'An unexpected error occurred' }
    } finally {
      setLoading(false)
    }
  }

  // Toggle favorite status
  const toggleFavorite = async (recipeId: string) => {
    if (favoriteIds.has(recipeId)) {
      return await removeFromFavorites(recipeId)
    } else {
      return await addToFavorites(recipeId)
    }
  }

  // Check if recipe is favorited
  const isFavorited = (recipeId: string) => {
    return favoriteIds.has(recipeId)
  }

  // Initialize favorites when user changes
  useEffect(() => {
    if (user) {
      fetchFavoriteIds()
    } else {
      setFavoriteIds(new Set())
    }
  }, [user])

  return {
    favoriteIds,
    loading,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    isFavorited,
    refreshFavorites: fetchFavoriteIds
  }
}
