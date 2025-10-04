'use client'

import { useState } from 'react'
import { MessageCircle, Send, Edit2, Trash2, Reply } from 'lucide-react'
import { useComments } from '@/lib/hooks/useComments'
import { useAuth } from '@/lib/auth/AuthProvider'
import LoadingSpinner from './LoadingSpinner'
import Toast from './Toast'

interface CommentsSectionProps {
  recipeId: string
  className?: string
}

export default function CommentsSection({ recipeId, className = '' }: CommentsSectionProps) {
  const { user } = useAuth()
  const { comments, loading, submitting, addComment, updateComment, deleteComment } = useComments(recipeId)
  const [newComment, setNewComment] = useState('')
  const [editingComment, setEditingComment] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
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

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyContent.trim() || !replyingTo) return

    const result = await addComment(replyContent.trim(), replyingTo)
    if (result.success) {
      setReplyContent('')
      setReplyingTo(null)
      showToastMessage('Reply added successfully!', 'success')
    } else {
      showToastMessage(result.error || 'Failed to add reply', 'error')
    }
  }

  const handleEditComment = async (commentId: string) => {
    if (!editContent.trim()) return

    const result = await updateComment(commentId, editContent.trim())
    if (result.success) {
      setEditingComment(null)
      setEditContent('')
      showToastMessage('Comment updated successfully!', 'success')
    } else {
      showToastMessage(result.error || 'Failed to update comment', 'error')
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return

    const result = await deleteComment(commentId)
    if (result.success) {
      showToastMessage('Comment deleted successfully!', 'success')
    } else {
      showToastMessage(result.error || 'Failed to delete comment', 'error')
    }
  }

  const startEditing = (commentId: string, currentContent: string) => {
    setEditingComment(commentId)
    setEditContent(currentContent)
  }

  const cancelEditing = () => {
    setEditingComment(null)
    setEditContent('')
  }

  const startReplying = (commentId: string) => {
    setReplyingTo(commentId)
    setReplyContent('')
  }

  const cancelReplying = () => {
    setReplyingTo(null)
    setReplyContent('')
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

  const CommentItem = ({ comment, isReply = false }: { comment: { id: string; user_id: string; content: string; created_at: string; author_name?: string }, isReply?: boolean }) => {
    const isOwner = user && comment.user_id === user.id
    const isEditing = editingComment === comment.id

    return (
      <div className={`${isReply ? 'ml-8 border-l-2 border-gray-200 pl-4' : ''}`}>
        <div className="bg-gray-50 rounded-lg p-4 mb-3">
          {/* Comment Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <span className="font-medium text-gray-900">
                {(comment as any).profiles?.full_name || (comment as any).profiles?.user_name || comment.author_name || 'Anonymous'}
              </span>
              <span className="text-sm text-gray-500">
                {formatDate(comment.created_at)}
              </span>
              {(comment as any).updated_at && (comment as any).updated_at !== comment.created_at && (
                <span className="text-xs text-gray-400">(edited)</span>
              )}
            </div>
            
            {isOwner && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => startEditing(comment.id, comment.content)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Edit comment"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDeleteComment(comment.id)}
                  className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                  title="Delete comment"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Comment Content */}
          {isEditing ? (
            <div className="space-y-2">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-black"
                rows={3}
                maxLength={1000}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {editContent.length}/1000 characters
                </span>
                <div className="flex space-x-2">
                  <button
                    onClick={cancelEditing}
                    className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleEditComment(comment.id)}
                    disabled={submitting || !editContent.trim()}
                    className="px-3 py-1 text-sm bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    {submitting ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
          )}

          {/* Reply Button */}
          {!isReply && user && (
            <button
              onClick={() => startReplying(comment.id)}
              className="mt-2 flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              <Reply className="h-4 w-4" />
              <span>Reply</span>
            </button>
          )}
        </div>

        {/* Reply Form */}
        {replyingTo === comment.id && (
          <form onSubmit={handleSubmitReply} className="mb-4">
            <div className="space-y-2">
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-black"
                rows={3}
                maxLength={1000}
                required
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {replyContent.length}/1000 characters
                </span>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={cancelReplying}
                    className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !replyContent.trim()}
                    className="px-3 py-1 text-sm bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-1"
                  >
                    {submitting ? (
                      <LoadingSpinner size="sm" className="border-white" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>Reply</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Replies */}
        {(comment as any).replies && (comment as any).replies.length > 0 && (
          <div className="mt-2">
            {(comment as any).replies.map((reply: { id: string; user_id: string; content: string; created_at: string; author_name?: string }) => (
              <CommentItem key={reply.id} comment={reply} isReply={true} />
            ))}
          </div>
        )}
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

      <div className={`bg-white rounded-xl shadow-sm border p-6 ${className}`}>
        {/* Header */}
        <div className="flex items-center space-x-2 mb-6">
          <MessageCircle className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            Comments ({comments.length})
          </h3>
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
              <CommentItem key={comment.id} comment={comment} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
