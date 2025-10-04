'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth/AuthProvider'
import { useCommentsSimple } from '@/lib/hooks/useCommentsSimple'
import { MessageCircle, Reply, Trash2, Send, X } from 'lucide-react'
import Toast from './Toast'

interface CommentsSectionThreadedProps {
  recipeId: string
  className?: string
}

interface CommentProps {
  comment: { id: string; user_id: string; content: string; created_at: string; author_name?: string; replies?: Array<{ id: string; user_id: string; content: string; created_at: string; author_name?: string }> }
  recipeOwnerId: string | null
  getUserDisplayName: (userId: string) => string
  canDeleteComment: (userId: string) => boolean
  onDeleteComment: (commentId: string, authorName: string) => void
  onAddReply: (content: string, parentId: string) => Promise<any>
  submitting: boolean
  user: { id: string; email?: string } | null
}

function CommentItem({ 
  comment, 
  recipeOwnerId, 
  getUserDisplayName, 
  canDeleteComment, 
  onDeleteComment, 
  onAddReply, 
  submitting, 
  user 
}: CommentProps) {
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [replyContent, setReplyContent] = useState('')
  const [isSubmittingReply, setIsSubmittingReply] = useState(false)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyContent.trim() || isSubmittingReply) return

    setIsSubmittingReply(true)
    try {
      const result = await onAddReply(replyContent.trim(), comment.id)
      if ((result as any).success) {
        setReplyContent('')
        setShowReplyForm(false)
      }
    } catch (error) {
      console.error('Error adding reply:', error)
    } finally {
      setIsSubmittingReply(false)
    }
  }

  const isRecipeOwner = user && recipeOwnerId === user.id
  const isCommentAuthor = user && user.id === comment.user_id

  return (
    <div className="bg-gray-50 rounded-lg p-4">
      {/* Comment Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="font-medium text-gray-900">
            {getUserDisplayName(comment.user_id)}
          </span>
          <span className="text-sm text-gray-500">
            {formatDate(comment.created_at)}
          </span>
          {/* Recipe Owner Badge */}
          {isRecipeOwner && isCommentAuthor && (
            <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full font-medium">
              Recipe Owner
            </span>
          )}
        </div>
        
        {/* Delete Button */}
        {canDeleteComment(comment.user_id) && (
          <button
            onClick={() => onDeleteComment(comment.id, getUserDisplayName(comment.user_id))}
            disabled={submitting}
            className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
            title={
              isCommentAuthor 
                ? 'Delete your comment' 
                : 'Delete comment (recipe owner)'
            }
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Comment Content */}
      <div className="mb-3">
        <p className="text-gray-700">{comment.content}</p>
      </div>

      {/* Reply Button */}
      {user && (
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowReplyForm(!showReplyForm)}
            className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <Reply className="h-4 w-4" />
            <span>Reply</span>
          </button>
        </div>
      )}

      {/* Reply Form */}
      {showReplyForm && user && (
        <form onSubmit={handleReplySubmit} className="mt-3 pt-3 border-t border-gray-200">
          <div className="mb-3">
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder={`Reply to ${getUserDisplayName(comment.user_id)}...`}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              rows={2}
              disabled={isSubmittingReply}
            />
          </div>
          <div className="flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={() => {
                setShowReplyForm(false)
                setReplyContent('')
              }}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
              disabled={isSubmittingReply}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!replyContent.trim() || isSubmittingReply}
              className="flex items-center space-x-1 px-3 py-1 bg-orange-500 hover:bg-orange-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmittingReply ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>Reply</span>
            </button>
          </div>
        </form>
      )}

      {/* Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-4 pl-4 border-l-2 border-gray-200 space-y-3">
          {comment.replies.map((reply: { id: string; user_id: string; content: string; created_at: string; author_name?: string }) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              recipeOwnerId={recipeOwnerId}
              getUserDisplayName={getUserDisplayName}
              canDeleteComment={canDeleteComment}
              onDeleteComment={onDeleteComment}
              onAddReply={onAddReply}
              submitting={submitting}
              user={user}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function CommentsSectionThreaded({ recipeId, className = '' }: CommentsSectionThreadedProps) {
  const { user } = useAuth()
  const { 
    comments, 
    loading, 
    submitting, 
    addComment, 
    addReply,
    deleteComment, 
    canDeleteComment, 
    recipeOwnerId, 
    getUserDisplayName 
  } = useCommentsSimple(recipeId)
  
  const [newComment, setNewComment] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState<'success' | 'error'>('success')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || submitting) return

    const result = await addComment(newComment.trim())
    
    if (result.success) {
      setNewComment('')
      setToastMessage('Comment added successfully!')
      setToastType('success')
      setShowToast(true)
    } else {
      setToastMessage(result.error || 'Failed to add comment')
      setToastType('error')
      setShowToast(true)
    }
  }

  const handleDeleteComment = async (commentId: string, authorName: string) => {
    if (!confirm(`Are you sure you want to delete this comment by ${authorName}?`)) {
      return
    }

    const result = await deleteComment(commentId)
    
    if (result.success) {
      setToastMessage('Comment deleted successfully!')
      setToastType('success')
      setShowToast(true)
    } else {
      setToastMessage(result.error || 'Failed to delete comment')
      setToastType('error')
      setShowToast(true)
    }
  }

  const handleAddReply = async (content: string, parentId: string) => {
    const result = await addReply(content, parentId)
    
    if (result.success) {
      setToastMessage('Reply added successfully!')
      setToastType('success')
      setShowToast(true)
    } else {
      setToastMessage(result.error || 'Failed to add reply')
      setToastType('error')
      setShowToast(true)
    }
    
    return result
  }

  if (!user) {
    return (
      <div className={`bg-white rounded-xl shadow-sm border p-8 ${className}`}>
        <div className="text-center">
          <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Sign in to comment</h3>
          <p className="text-gray-600">You need to be signed in to view and add comments.</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Toast
        message={toastMessage}
        type={toastType}
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
      
      <div className={`bg-white rounded-xl shadow-sm border p-8 ${className}`}>
        <div className="flex items-center space-x-2 mb-6">
          <MessageCircle className="h-6 w-6 text-orange-500" />
          <h2 className="text-2xl font-bold text-gray-900">Comments</h2>
        </div>

        {/* Add Comment Form */}
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="mb-4">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts about this recipe..."
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-vertical"
              rows={3}
              disabled={submitting}
            />
          </div>
          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={!newComment.trim() || submitting}
              className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{submitting ? 'Adding...' : 'Add Comment'}</span>
            </button>
          </div>
        </form>

        {/* Comments List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-4 animate-pulse">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                  <div className="h-3 bg-gray-200 rounded w-16"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No comments yet</h3>
            <p className="text-gray-600">Be the first to share your thoughts about this recipe!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                recipeOwnerId={recipeOwnerId}
                getUserDisplayName={getUserDisplayName}
                canDeleteComment={canDeleteComment}
                onDeleteComment={handleDeleteComment}
                onAddReply={handleAddReply}
                submitting={submitting}
                user={user}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
