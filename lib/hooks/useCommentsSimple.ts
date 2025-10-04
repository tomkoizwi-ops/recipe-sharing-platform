'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/AuthProvider'

interface SimpleComment {
  id: string
  content: string
  created_at: string
  user_id: string
  recipe_id: string
  parent_id: string | null
  profiles?: {
    full_name: string | null
    user_name: string | null
  } | null
  replies?: SimpleComment[]
}

interface UserProfile {
  id: string
  full_name: string | null
  user_name: string | null
}

interface CommentResult {
  success?: boolean
  error?: string
  comment?: SimpleComment
}

interface AddCommentParams {
  content: string
  parentId?: string | null
}

export function useCommentsSimple(recipeId: string) {
  const { user } = useAuth()
  const [comments, setComments] = useState<SimpleComment[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [recipeOwnerId, setRecipeOwnerId] = useState<string | null>(null)
  const [userProfiles, setUserProfiles] = useState<Record<string, UserProfile>>({})
  const supabase = createClient()

  // Fetch comments for the recipe
  const fetchComments = async () => {
    if (!recipeId) return

    setLoading(true)
    try {
      console.log('Fetching comments for recipe:', recipeId)
      
      // First, get the recipe owner ID
      const { data: recipeData, error: recipeError } = await supabase
        .from('recipes')
        .select('user_id')
        .eq('id', recipeId)
        .single()

      if (recipeData) {
        setRecipeOwnerId(recipeData.user_id)
      }
      
      // Then fetch comments (without profiles join for now)
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('recipe_id', recipeId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error fetching comments:', error)
        console.error('Error code:', error.code)
        console.error('Error message:', error.message)
        console.error('Error details:', error.details)
        console.error('Error hint:', error.hint)
        return
      }

      console.log('Comments fetched successfully:', data)
      
      // Organize comments into threads (parent comments and their replies)
      const organizedComments = organizeCommentsIntoThreads(data || [])
      setComments(organizedComments)

      // Fetch user profiles for comment authors
      if (data && data.length > 0) {
        const userIds = [...new Set(data.map(comment => comment.user_id))]
        await fetchUserProfiles(userIds)
      }
    } catch (error) {
      console.error('Unexpected error fetching comments:', error)
    } finally {
      setLoading(false)
    }
  }

  // Organize comments into threads
  const organizeCommentsIntoThreads = (allComments: Array<{ id: string; user_id: string; content: string; created_at: string; author_name?: string; parent_id?: string }>): SimpleComment[] => {
    const commentMap = new Map<string, SimpleComment>()
    const rootComments: SimpleComment[] = []

    // First pass: create comment objects and map them
    allComments.forEach(comment => {
      commentMap.set(comment.id, {
        ...comment,
        replies: [],
        recipe_id: (comment as any).recipe_id || '',
        parent_id: (comment as any).parent_id || null
      })
    })

    // Second pass: organize into threads
    allComments.forEach(comment => {
      const commentObj = commentMap.get(comment.id)!
      
      if (comment.parent_id) {
        // This is a reply
        const parent = commentMap.get(comment.parent_id)
        if (parent) {
          parent.replies = parent.replies || []
          parent.replies.push(commentObj)
        }
      } else {
        // This is a root comment
        rootComments.push(commentObj)
      }
    })

    return rootComments
  }

  // Fetch user profiles separately
  const fetchUserProfiles = async (userIds: string[]) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, user_name')
        .in('id', userIds)

      if (error) {
        console.error('Error fetching user profiles:', error)
        return
      }

      if (data) {
        const profilesMap: Record<string, UserProfile> = {}
        data.forEach(profile => {
          profilesMap[profile.id] = profile
        })
        setUserProfiles(profilesMap)
      }
    } catch (error) {
      console.error('Unexpected error fetching user profiles:', error)
    }
  }

  useEffect(() => {
    fetchComments()
  }, [recipeId])

  const addComment = async (content: string, parentId?: string | null): Promise<CommentResult> => {
    if (!user) {
      return { error: 'You must be logged in to comment' }
    }

    if (!content.trim()) {
      return { error: 'Comment cannot be empty' }
    }

    if (content.length > 1000) {
      return { error: 'Comment is too long (max 1000 characters)' }
    }

    setSubmitting(true)

    try {
      console.log('Adding comment:', { recipeId, userId: user.id, content: content.trim() })
      
      const { data, error } = await supabase
        .from('comments')
        .insert({
          recipe_id: recipeId,
          user_id: user.id,
          content: content.trim(),
          parent_id: parentId || null
        })
        .select('*')
        .single()

      if (error) {
        console.error('Error adding comment:', error)
        console.error('Error code:', error.code)
        console.error('Error message:', error.message)
        console.error('Error details:', error.details)
        console.error('Error hint:', error.hint)
        return { error: `Failed to add comment: ${error.message}` }
      }

      console.log('Comment added successfully:', data)
      setComments(prev => [...prev, data])
      return { success: true, comment: data }
    } catch (error) {
      console.error('Unexpected error adding comment:', error)
      return { error: 'An unexpected error occurred' }
    } finally {
      setSubmitting(false)
    }
  }

  const deleteComment = async (commentId: string): Promise<CommentResult> => {
    if (!user) {
      return { error: 'You must be logged in to delete comments' }
    }

    setSubmitting(true)

    try {
      console.log('Deleting comment:', commentId)
      
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)

      if (error) {
        console.error('Error deleting comment:', error)
        console.error('Error code:', error.code)
        console.error('Error message:', error.message)
        console.error('Error details:', error.details)
        console.error('Error hint:', error.hint)
        return { error: `Failed to delete comment: ${error.message}` }
      }

      console.log('Comment deleted successfully')
      setComments(prev => prev.filter(comment => comment.id !== commentId))
      return { success: true }
    } catch (error) {
      console.error('Unexpected error deleting comment:', error)
      return { error: 'An unexpected error occurred' }
    } finally {
      setSubmitting(false)
    }
  }

  const canDeleteComment = (commentUserId: string) => {
    if (!user) return false
    // User can delete their own comment OR if they're the recipe owner
    return user.id === commentUserId || user.id === recipeOwnerId
  }

  const getUserDisplayName = (userId: string) => {
    const profile = userProfiles[userId]
    if (profile) {
      return profile.full_name || profile.user_name || `User ${userId.slice(0, 8)}`
    }
    return `User ${userId.slice(0, 8)}`
  }

  // Add a reply to a comment
  const addReply = async (content: string, parentId: string): Promise<CommentResult> => {
    return addComment(content, parentId)
  }

  return {
    comments,
    loading,
    submitting,
    addComment,
    addReply,
    deleteComment,
    canDeleteComment,
    recipeOwnerId,
    getUserDisplayName,
    refetch: fetchComments
  }
}
