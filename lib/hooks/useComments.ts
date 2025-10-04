'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/AuthProvider'
import { Database } from '@/types/database'

type Comment = Database['public']['Tables']['comments']['Row'] & {
  profiles: {
    full_name: string | null
    user_name: string | null
    bio: string | null
  } | null
  replies?: Comment[]
}

interface CommentResult {
  success?: boolean
  error?: string
  comment?: Comment
}

export function useComments(recipeId: string) {
  const { user } = useAuth()
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const supabase = createClient()

  // Fetch comments for the recipe
  const fetchComments = async () => {
    if (!recipeId) return

    setLoading(true)
    try {
      console.log('Fetching comments for recipe:', recipeId)
      
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          profiles (
            full_name,
            user_name,
            bio
          )
        `)
        .eq('recipe_id', recipeId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error fetching comments:', error)
        console.error('Error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        })
        return
      }

      console.log('Comments fetched successfully:', data)

      // Organize comments into parent-child structure
      const parentComments = data?.filter(comment => !comment.parent_id) || []
      const replies = data?.filter(comment => comment.parent_id) || []

      const commentsWithReplies = parentComments.map(parent => ({
        ...parent,
        replies: replies.filter(reply => reply.parent_id === parent.id)
      }))

      setComments(commentsWithReplies)
    } catch (error) {
      console.error('Unexpected error fetching comments:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchComments()
  }, [recipeId])

  const addComment = async (content: string, parentId?: string): Promise<CommentResult> => {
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
      console.log('Adding comment:', { recipeId, userId: user.id, content: content.trim(), parentId })
      
      const { data, error } = await supabase
        .from('comments')
        .insert({
          recipe_id: recipeId,
          user_id: user.id,
          content: content.trim(),
          parent_id: parentId || null
        })
        .select(`
          *,
          profiles (
            full_name,
            user_name,
            bio
          )
        `)
        .single()

      if (error) {
        console.error('Error adding comment:', error)
        console.error('Error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        })
        return { error: 'Failed to add comment' }
      }

      console.log('Comment added successfully:', data)

      // Update local state
      if (parentId) {
        // Add as reply
        setComments(prev => prev.map(comment => 
          comment.id === parentId 
            ? { ...comment, replies: [...(comment.replies || []), data] }
            : comment
        ))
      } else {
        // Add as new parent comment
        setComments(prev => [...prev, { ...data, replies: [] }])
      }

      return { success: true, comment: data }
    } catch (error) {
      console.error('Unexpected error adding comment:', error)
      return { error: 'An unexpected error occurred' }
    } finally {
      setSubmitting(false)
    }
  }

  const updateComment = async (commentId: string, content: string): Promise<CommentResult> => {
    if (!user) {
      return { error: 'You must be logged in to edit comments' }
    }

    if (!content.trim()) {
      return { error: 'Comment cannot be empty' }
    }

    if (content.length > 1000) {
      return { error: 'Comment is too long (max 1000 characters)' }
    }

    setSubmitting(true)

    try {
      const { data, error } = await supabase
        .from('comments')
        .update({ content: content.trim() })
        .eq('id', commentId)
        .eq('user_id', user.id)
        .select(`
          *,
          profiles (
            full_name,
            user_name,
            bio
          )
        `)
        .single()

      if (error) {
        console.error('Error updating comment:', error)
        return { error: 'Failed to update comment' }
      }

      // Update local state
      setComments(prev => prev.map(comment => {
        if (comment.id === commentId) {
          return { ...comment, ...data }
        }
        if (comment.replies) {
          return {
            ...comment,
            replies: comment.replies.map(reply => 
              reply.id === commentId ? { ...reply, ...data } : reply
            )
          }
        }
        return comment
      }))

      return { success: true, comment: data }
    } catch (error) {
      console.error('Unexpected error updating comment:', error)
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
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', user.id)

      if (error) {
        console.error('Error deleting comment:', error)
        return { error: 'Failed to delete comment' }
      }

      // Update local state
      setComments(prev => prev.map(comment => {
        if (comment.id === commentId) {
          return null // Will be filtered out
        }
        if (comment.replies) {
          return {
            ...comment,
            replies: comment.replies.filter(reply => reply.id !== commentId)
          }
        }
        return comment
      }).filter(Boolean) as Comment[])

      return { success: true }
    } catch (error) {
      console.error('Unexpected error deleting comment:', error)
      return { error: 'An unexpected error occurred' }
    } finally {
      setSubmitting(false)
    }
  }

  return {
    comments,
    loading,
    submitting,
    addComment,
    updateComment,
    deleteComment,
    refetch: fetchComments
  }
}
