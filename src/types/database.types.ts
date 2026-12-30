// Generated from the live OneSpot Supabase project. Regenerate after schema changes.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      abuse_reports: {
        Row: {
          created_at: string
          details: string
          id: string
          reason: string
          reporter_email: string
          status: string
          target_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string
          id?: string
          reason: string
          reporter_email?: string
          status?: string
          target_url: string
        }
        Update: {
          created_at?: string
          details?: string
          id?: string
          reason?: string
          reporter_email?: string
          status?: string
          target_url?: string
        }
        Relationships: []
      }
      blocked_domains: {
        Row: {
          created_at: string
          domain: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain: string
          reason?: string
        }
        Update: {
          created_at?: string
          domain?: string
          reason?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
          topic?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
          topic?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          tool_slug: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          tool_slug: string
          user_id: string
        }
        Update: {
          created_at?: string
          tool_slug?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_tool_slug_fkey"
            columns: ["tool_slug"]
            isOneToOne: false
            referencedRelation: "tools"
            referencedColumns: ["slug"]
          },
        ]
      }
      hosted_images: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          mime_type: string
          size_bytes: number
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          mime_type: string
          size_bytes: number
          storage_path: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          mime_type?: string
          size_bytes?: number
          storage_path?: string
          user_id?: string
        }
        Relationships: []
      }
      link_clicks: {
        Row: {
          clicked_at: string
          country: string
          device: string
          id: number
          link_id: string
          referrer: string
        }
        ComputedFields: never
        Insert: {
          clicked_at?: string
          country?: string
          device?: string
          id?: number
          link_id: string
          referrer?: string
        }
        Update: {
          clicked_at?: string
          country?: string
          device?: string
          id?: number
          link_id?: string
          referrer?: string
        }
        Relationships: [
          {
            foreignKeyName: "link_clicks_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "short_links"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          is_disabled: boolean
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string
          id: string
          is_disabled?: boolean
          role?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_disabled?: boolean
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      short_links: {
        Row: {
          click_count: number
          code: string
          created_at: string
          expires_at: string | null
          id: string
          is_disabled: boolean
          password_hash: string | null
          password_salt: string | null
          target_url: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          click_count?: number
          code: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_disabled?: boolean
          password_hash?: string | null
          password_salt?: string | null
          target_url: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          click_count?: number
          code?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_disabled?: boolean
          password_hash?: string | null
          password_salt?: string | null
          target_url?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      tools: {
        Row: {
          category: string
          is_enabled: boolean
          name: string
          run_count: number
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          is_enabled?: boolean
          name: string
          run_count?: number
          slug: string
          updated_at?: string
        }
        Update: {
          category?: string
          is_enabled?: boolean
          name?: string
          run_count?: number
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      usage_buckets: {
        Row: {
          actor_hash: string
          count: number
          day: string
          id: number
          scope: string
        }
        ComputedFields: never
        Insert: {
          actor_hash: string
          count?: number
          day?: string
          id?: number
          scope: string
        }
        Update: {
          actor_hash?: string
          count?: number
          day?: string
          id?: number
          scope?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_ai_calls_today: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      admin_update_profile: {
        Args: { p_id: string; p_is_disabled: boolean; p_role: string }
        Returns: {
          created_at: string
          email: string
          full_name: string
          id: string
          is_disabled: boolean
          role: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      create_short_link: {
        Args: {
          p_code: string
          p_expires_at?: string
          p_password?: string
          p_target_url: string
          p_user_id: string
        }
        Returns: {
          click_count: number
          code: string
          created_at: string
          expires_at: string | null
          id: string
          is_disabled: boolean
          password_hash: string | null
          password_salt: string | null
          target_url: string
          updated_at: string
          user_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "short_links"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_my_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_public_image_info: {
        Args: { p_id: string }
        Returns: {
          expires_at: string
          mime_type: string
          storage_path: string
        }[]
      }
      get_usage_count: {
        Args: { p_actor_hash: string; p_scope: string }
        Returns: number
      }
      has_any_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      increment_tool_run: { Args: { p_slug: string }; Returns: undefined }
      increment_usage: {
        Args: { p_actor_hash: string; p_scope: string }
        Returns: number
      }
      is_admin: { Args: { uid: string }; Returns: boolean }
      record_short_link_click: {
        Args: {
          p_country?: string
          p_device?: string
          p_link_id: string
          p_referrer?: string
        }
        Returns: undefined
      }
      resolve_short_link: {
        Args: {
          p_code: string
          p_country?: string
          p_device?: string
          p_referrer?: string
        }
        Returns: {
          link_id: string
          password_required: boolean
          status: string
          target_url: string
        }[]
      }
      verify_short_link_password: {
        Args: { p_link_id: string; p_password: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
