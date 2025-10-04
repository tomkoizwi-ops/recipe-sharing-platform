'use client'

import { useState } from 'react'
import { MessageCircle, Send, Trash2, Shield } from 'lucide-react'
import { useCommentsSimple } from '@/lib/hooks/useCommentsSimple'
import { useAuth } from '@/lib/auth/AuthProvider'
import LoadingSpinner from './LoadingSpinner'
import Toast from './Toast'

interface CommentsSectionSimpleProps {
  recipeId: string
  className?: string
}

export default function CommentsSectionSimple({ recipeId, className = '' }: CommentsSectionSimpleProps) {
  const { user } = useAuth()
  const { comments, loading, submitting, addComment, deleteComment, canDeleteComment, recipeOwnerId, getUserDisplayName } = useCommentsSimple(recipeId)
  const [newComment, setNewComment] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState<'success' | 'error'>('success')

  const showToastMessage = (message: string, type: 'success' | 'error') => {
    setToastMessage(message)
    setToastType(type)
    setShowToast(true)
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    const result = await addComment(newComment.trim())
    if (result.success) {
      setNewComment('')
      showToastMessage('Comment added successfully!', 'success')
    } else {
      showToastMessage(result.error || 'Failed to add comment', 'error')
    }
  }

  const handleDeleteComment = async (commentId: string, commentAuthor: string) => {
    const isRecipeOwner = user && recipeOwnerId === user.id
    const isCommentOwner = user && comments.find(c => c.id === commentId)?.user_id === user.id
    
    let confirmMessage = 'Are you sure you want to delete this comment?'
    if (isRecipeOwner && !isCommentOwner) {
      confirmMessage = 'Are you sure you want to delete this comment as the recipe owner?'
    }

    if (!confirm(confirmMessage)) return

    const result = await deleteComment(commentId)
    if (result.success) {
      showToastMessage('Comment deleted successfully!', 'success')
    } else {
      showToastMessage(result.error || 'Failed to delete comment', 'error')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <>
      <Toast
        message={toastMessage}
        type={toastType}
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />

      <div className={`bg-white rounded-xl shadow-sm border p-6 ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Comments ({comments.length})
            </h3>
          </div>
          {user && recipeOwnerId === user.id && (
            <div className="flex items-center space-x-1 text-sm text-gray-500">
              <Shield className="h-4 w-4" />
              <span>Recipe Owner</span>
            </div>
          )}
        </div>

        {/* Add Comment Form */}
        {user ? (
          <form onSubmit={handleSubmitComment} className="mb-6">
            <div className="space-y-3">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts about this recipe..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-black"
                rows={3}
                maxLength={1000}
                required
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {newComment.length}/1000 characters
                </span>
                <button
                  type="submit"
                  disabled={submitting || !newComment.trim()}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  {submitting ? (
                    <LoadingSpinner size="sm" className="border-white" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>Post Comment</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-gray-600 mb-2">Sign in to leave a comment</p>
            <a
              href="/auth/sign-in"
              className="text-orange-600 hover:text-orange-700 font-medium"
            >
              Sign In
            </a>
          </div>
        )}

        {/* Comments List */}
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="md" />
            <span className="ml-2 text-gray-600">Loading comments...</span>
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">
                      {getUserDisplayName(comment.user_id)}
                    </span>
                    <span className="text-sm text-gray-500">
                      {formatDate(comment.created_at)}
                    </span>
                    {user && recipeOwnerId === user.id && comment.user_id !== user.id && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                        Recipe Owner
                      </span>
                    )}
                  </div>
                  
                  {/* Delete Button */}
                  {canDeleteComment(comment.user_id) && (
                    <button
                      onClick={() => handleDeleteComment(comment.id, getUserDisplayName(comment.user_id))}
                      disabled={submitting}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                      title={
                        user?.id === comment.user_id 
                          ? 'Delete your comment' 
                          : 'Delete comment as recipe owner'
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
