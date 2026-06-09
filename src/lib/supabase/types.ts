export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string | null
          phone: string | null
          student_id: string | null
          username: string
          password_hash: string | null
          avatar_url: string | null
          school: string | null
          grade: string | null
          is_frozen: boolean
          role: 'user' | 'admin'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email?: string | null
          phone?: string | null
          student_id?: string | null
          username: string
          password_hash?: string | null
          avatar_url?: string | null
          school?: string | null
          grade?: string | null
          is_frozen?: boolean
          role?: 'user' | 'admin'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          phone?: string | null
          student_id?: string | null
          username?: string
          password_hash?: string | null
          avatar_url?: string | null
          school?: string | null
          grade?: string | null
          is_frozen?: boolean
          role?: 'user' | 'admin'
          created_at?: string
          updated_at?: string
        }
      }
      boxes: {
        Row: {
          id: string
          user_id: string
          content: string
          images: string[] | null
          emotion_type: 'happy' | 'sad' | 'anxious' | 'lost' | 'angry' | 'neutral'
          is_public: boolean
          allow_reply: boolean
          is_featured: boolean
          view_count: number
          reply_count: number
          is_deleted: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          content: string
          images?: string[] | null
          emotion_type?: 'happy' | 'sad' | 'anxious' | 'lost' | 'angry' | 'neutral'
          is_public?: boolean
          allow_reply?: boolean
          is_featured?: boolean
          view_count?: number
          reply_count?: number
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          content?: string
          images?: string[] | null
          emotion_type?: 'happy' | 'sad' | 'anxious' | 'lost' | 'angry' | 'neutral'
          is_public?: boolean
          allow_reply?: boolean
          is_featured?: boolean
          view_count?: number
          reply_count?: number
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      replies: {
        Row: {
          id: string
          box_id: string
          user_id: string
          content: string
          like_count: number
          is_deleted: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          box_id: string
          user_id: string
          content: string
          like_count?: number
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          box_id?: string
          user_id?: string
          content?: string
          like_count?: number
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      likes: {
        Row: {
          id: string
          reply_id: string
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          reply_id: string
          user_id: string
          created_at?: string
        }
        Update: {
          id?: string
          reply_id?: string
          user_id?: string
          created_at?: string
        }
      }
      admin_logs: {
        Row: {
          id: string
          admin_id: string | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          admin_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          admin_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
