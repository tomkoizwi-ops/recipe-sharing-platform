'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/AuthProvider'

export default function TestDatabasePage() {
  const { user } = useAuth()
  const [results, setResults] = useState<Record<string, unknown>>({})
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const testTables = async () => {
    setLoading(true)
    const testResults: Record<string, unknown> = {}

    try {
      // Test 1: Check if comments table exists
      console.log('Testing comments table...')
      const { data: commentsData, error: commentsError } = await supabase
        .from('comments')
        .select('*')
        .limit(1)

      testResults.comments = {
        exists: !commentsError,
        error: commentsError?.message || null,
        data: commentsData
      }

      // Test 2: Check if likes table exists
      console.log('Testing likes table...')
      const { data: likesData, error: likesError } = await supabase
        .from('likes')
        .select('*')
        .limit(1)

      testResults.likes = {
        exists: !likesError,
        error: likesError?.message || null,
        data: likesData
      }

      // Test 3: Check if profiles table exists
      console.log('Testing profiles table...')
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .limit(1)

      testResults.profiles = {
        exists: !profilesError,
        error: profilesError?.message || null,
        data: profilesData
      }

      // Test 4: Check if recipes table exists
      console.log('Testing recipes table...')
      const { data: recipesData, error: recipesError } = await supabase
        .from('recipes')
        .select('*')
        .limit(1)

      testResults.recipes = {
        exists: !recipesError,
        error: recipesError?.message || null,
        data: recipesData
      }

      // Test 5: Try to insert a test comment (if user is logged in)
      if (user && recipesData && recipesData.length > 0) {
        console.log('Testing comment insertion...')
        const { data: insertData, error: insertError } = await supabase
          .from('comments')
          .insert({
            recipe_id: recipesData[0].id,
            user_id: user.id,
            content: 'Test comment - can be deleted'
          })
          .select('*')
          .single()

        testResults.commentInsert = {
          success: !insertError,
          error: insertError?.message || null,
          data: insertData
        }

        // Clean up test comment
        if (insertData) {
          await supabase
            .from('comments')
            .delete()
            .eq('id', insertData.id)
        }
      }

    } catch (error) {
      console.error('Unexpected error during testing:', error)
      testResults.unexpectedError = error
    }

    setResults(testResults)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-xl shadow-sm border p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Database Test</h1>
          
          <button
            onClick={testTables}
            disabled={loading}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Test Database Tables'}
          </button>

          {Object.keys(results).length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Results:</h2>
              <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
                {JSON.stringify(results, null, 2)}
              </pre>
            </div>
          )}

          <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Instructions:</h2>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li>Click &quot;Test Database Tables&quot; to check if all tables exist</li>
              <li>Check the console for detailed error messages</li>
              <li>If tables don&apos;t exist, run the SQL commands from the previous step</li>
              <li>If you see permission errors, check your RLS policies</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
