'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function TestConnection() {
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'success' | 'error'>('testing')
  const [error, setError] = useState<string | null>(null)
  const [profilesCount, setProfilesCount] = useState<number | null>(null)
  const [recipesCount, setRecipesCount] = useState<number | null>(null)

  useEffect(() => {
    async function testConnection() {
      try {
        const supabase = createClient()
        
        // Test 1: Check if we can connect to Supabase
        console.log('Testing Supabase connection...')
        
        // Test 2: Try to fetch from profiles table
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('*', { count: 'exact' })
          .limit(0)
        
        if (profilesError) {
          throw new Error(`Profiles table error: ${profilesError.message}`)
        }
        
        // Test 3: Try to fetch from recipes table
        const { data: recipes, error: recipesError } = await supabase
          .from('recipes')
          .select('*', { count: 'exact' })
          .limit(0)
        
        if (recipesError) {
          throw new Error(`Recipes table error: ${recipesError.message}`)
        }
        
        // If we get here, connection is successful
        setProfilesCount(profiles?.length || 0)
        setRecipesCount(recipes?.length || 0)
        setConnectionStatus('success')
        
      } catch (err) {
        console.error('Connection test failed:', err)
        setError(err instanceof Error ? err.message : 'Unknown error')
        setConnectionStatus('error')
      }
    }

    testConnection()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-white rounded-lg shadow-sm border p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Supabase Connection Test
          </h1>
          
          <div className="space-y-6">
            {/* Connection Status */}
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <span className="font-medium">Connection Status:</span>
              <div className="flex items-center space-x-2">
                {connectionStatus === 'testing' && (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span className="text-blue-600">Testing...</span>
                  </>
                )}
                {connectionStatus === 'success' && (
                  <>
                    <div className="h-4 w-4 bg-green-500 rounded-full"></div>
                    <span className="text-green-600 font-medium">Connected ✓</span>
                  </>
                )}
                {connectionStatus === 'error' && (
                  <>
                    <div className="h-4 w-4 bg-red-500 rounded-full"></div>
                    <span className="text-red-600 font-medium">Failed ✗</span>
                  </>
                )}
              </div>
            </div>

            {/* Environment Variables Check */}
            <div className="p-4 rounded-lg border">
              <h3 className="font-medium mb-3">Environment Variables:</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>NEXT_PUBLIC_SUPABASE_URL:</span>
                  <span className={process.env.NEXT_PUBLIC_SUPABASE_URL ? 'text-green-600' : 'text-red-600'}>
                    {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✓ Set' : '✗ Missing'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>NEXT_PUBLIC_SUPABASE_ANON_KEY:</span>
                  <span className={process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'text-green-600' : 'text-red-600'}>
                    {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✓ Set' : '✗ Missing'}
                  </span>
                </div>
              </div>
            </div>

            {/* Database Tables Check */}
            {connectionStatus === 'success' && (
              <div className="p-4 rounded-lg border bg-green-50">
                <h3 className="font-medium mb-3 text-green-800">Database Tables:</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Profiles table:</span>
                    <span className="text-green-600">✓ Accessible ({profilesCount} records)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Recipes table:</span>
                    <span className="text-green-600">✓ Accessible ({recipesCount} records)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Error Details */}
            {connectionStatus === 'error' && (
              <div className="p-4 rounded-lg border bg-red-50">
                <h3 className="font-medium mb-3 text-red-800">Error Details:</h3>
                <p className="text-sm text-red-600 font-mono bg-red-100 p-3 rounded">
                  {error}
                </p>
                
                <div className="mt-4 text-sm text-red-700">
                  <p className="font-medium mb-2">Common issues:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Missing or incorrect environment variables</li>
                    <li>Database tables not created</li>
                    <li>Row Level Security blocking access</li>
                    <li>Network connectivity issues</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="p-4 rounded-lg border bg-blue-50">
              <h3 className="font-medium mb-3 text-blue-800">Setup Instructions:</h3>
              <div className="text-sm text-blue-700 space-y-2">
                <p>1. Create <code className="bg-blue-100 px-1 rounded">.env.local</code> file in project root</p>
                <p>2. Add your Supabase URL and anon key</p>
                <p>3. Make sure your database tables are created</p>
                <p>4. Check Row Level Security policies</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
