'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/AuthProvider'

interface LikeResult {
  success?: boolean
  error?: string
}

export function useLikes(recipeId: string) {
  const { user } = useAuth()
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  // Check if user has liked this recipe and get like count
  useEffect(() => {
    if (!recipeId) return

    const fetchLikeStatus = async () => {
      try {
        // Get like count
        const { data: likes, error: likesError } = await supabase
          .from('likes')
          .select('*', { count: 'exact' })
          .eq('recipe_id', recipeId)

        if (likesError) {
          console.error('Error fetching likes:', likesError)
          return
        }

        setLikeCount(likes?.length || 0)

        // Check if current user has liked this recipe
        if (user) {
          const { data: userLike, error: userLikeError } = await supabase
            .from('likes')
            .select('*')
            .eq('recipe_id', recipeId)
            .eq('user_id', user.id)
            .single()

          if (userLikeError && userLikeError.code !== 'PGRST116') {
            console.error('Error checking user like:', userLikeError)
            return
          }

          setIsLiked(!!userLike)
        }
      } catch (error) {
        console.error('Unexpected error fetching like status:', error)
      }
    }

    fetchLikeStatus()
  }, [recipeId, user, supabase])

  const toggleLike = async (): Promise<LikeResult> => {
    if (!user) {
      return { error: 'You must be logged in to like recipes' }
    }

    setLoading(true)

    try {
      if (isLiked) {
        // Unlike the recipe
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('recipe_id', recipeId)
          .eq('user_id', user.id)

        if (error) {
          console.error('Error unliking recipe:', error)
          return { error: 'Failed to unlike recipe' }
        }

        setIsLiked(false)
        setLikeCount(prev => Math.max(0, prev - 1))
      } else {
        // Like the recipe
        const { error } = await supabase
          .from('likes')
          .insert({
            recipe_id: recipeId,
            user_id: user.id
          })

        if (error) {
          console.error('Error liking recipe:', error)
          return { error: 'Failed to like recipe' }
        }

        setIsLiked(true)
        setLikeCount(prev => prev + 1)
      }

      return { success: true }
    } catch (error) {
      console.error('Unexpected error toggling like:', error)
      return { error: 'An unexpected error occurred' }
    } finally {
      setLoading(false)
    }
  }

  return {
    isLiked,
    likeCount,
    loading,
    toggleLike
  }
}
