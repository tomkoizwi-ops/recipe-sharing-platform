export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_name: string | null
          full_name: string | null
          bio: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          user_name?: string | null
          full_name?: string | null
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_name?: string | null
          full_name?: string | null
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      recipes: {
        Row: {
          id: string
          created_at: string
          user_id: string
          title: string
          ingredients: string
          instructions: string
          cooking_time: number | null
          difficulty: 'easy' | 'medium' | 'hard' | null
          category: string | null
          photo_url: string | null
          photo_alt_text: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          user_id: string
          title: string
          ingredients: string
          instructions: string
          cooking_time?: number | null
          difficulty?: 'easy' | 'medium' | 'hard' | null
          category?: string | null
          photo_url?: string | null
          photo_alt_text?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          user_id?: string
          title?: string
          ingredients?: string
          instructions?: string
          cooking_time?: number | null
          difficulty?: 'easy' | 'medium' | 'hard' | null
          category?: string | null
          photo_url?: string | null
          photo_alt_text?: string | null
        }
      }
          favorites: {
            Row: {
              id: string
              user_id: string
              recipe_id: string
              created_at: string
            }
            Insert: {
              id?: string
              user_id: string
              recipe_id: string
              created_at?: string
            }
            Update: {
              id?: string
              user_id?: string
              recipe_id?: string
              created_at?: string
            }
          }
          likes: {
            Row: {
              id: string
              user_id: string
              recipe_id: string
              created_at: string
            }
            Insert: {
              id?: string
              user_id: string
              recipe_id: string
              created_at?: string
            }
            Update: {
              id?: string
              user_id?: string
              recipe_id?: string
              created_at?: string
            }
          }
          comments: {
            Row: {
              id: string
              user_id: string
              recipe_id: string
              parent_id: string | null
              content: string
              created_at: string
              updated_at: string
              is_deleted: boolean
            }
            Insert: {
              id?: string
              user_id: string
              recipe_id: string
              parent_id?: string | null
              content: string
              created_at?: string
              updated_at?: string
              is_deleted?: boolean
            }
            Update: {
              id?: string
              user_id?: string
              recipe_id?: string
              parent_id?: string | null
              content?: string
              created_at?: string
              updated_at?: string
              is_deleted?: boolean
            }
          }
    }
  }
}
