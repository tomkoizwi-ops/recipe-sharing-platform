'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/AuthProvider'

export default function TestFavoritesPage() {
  const { user } = useAuth()
  const [result, setResult] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const testFavoritesTable = async () => {
    if (!user) {
      setResult('No user logged in')
      return
    }

    setLoading(true)
    setResult('Testing...')

    try {
      // Test 1: Check if table exists by trying to select from it
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .limit(1)

      if (error) {
        setResult(`Error: ${error.message}`)
        return
      }

      setResult(`✅ Favorites table exists and is accessible. Found ${data?.length || 0} records.`)

      // Test 2: Try to insert a test record
      const testRecipeId = 'test-recipe-id'
      const { error: insertError } = await supabase
        .from('favorites')
        .insert({
          user_id: user.id,
          recipe_id: testRecipeId
        })

      if (insertError) {
        setResult(prev => prev + `\n❌ Insert test failed: ${insertError.message}`)
      } else {
        setResult(prev => prev + `\n✅ Insert test successful`)

        // Clean up test record
        await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('recipe_id', testRecipeId)
      }

    } catch (err) {
      setResult(`❌ Unexpected error: ${err}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Test Favorites Table</h1>
        
        <div className="bg-white rounded-xl shadow-sm border p-8">
          <button
            onClick={testFavoritesTable}
            disabled={loading}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Test Favorites Table'}
          </button>

          {result && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Test Results:</h3>
              <pre className="whitespace-pre-wrap text-sm">{result}</pre>
            </div>
          )}

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold mb-2">SQL Command to Run in Supabase:</h3>
            <pre className="text-sm bg-white p-4 rounded border overflow-x-auto">
{`-- Create favorites table
CREATE TABLE favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, recipe_id)
);

-- Enable RLS
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own favorites" ON favorites
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can add their own favorites" ON favorites
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own favorites" ON favorites
  FOR DELETE USING (auth.uid() = user_id);

-- Create index for better performance
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_favorites_recipe_id ON favorites(recipe_id);`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}
