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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      cached_passages: {
        Row: {
          created_at: string | null
          grade_level: number
          id: string
          passage_text: string
          questions: NonNullable<Json>
          skill_focus: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          grade_level: number
          id?: string
          passage_text: string
          questions: NonNullable<Json>
          skill_focus?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          grade_level?: number
          id?: string
          passage_text?: string
          questions?: NonNullable<Json>
          skill_focus?: string | null
          title?: string
        }
        Relationships: []
      }
      daily_country_stats: {
        Row: {
          city: string
          country_code: string
          id: string
          region: string
          request_count: number
          stat_date: string
        }
        ComputedFields: never
        Insert: {
          city?: string
          country_code?: string
          id?: string
          region?: string
          request_count?: number
          stat_date?: string
        }
        Update: {
          city?: string
          country_code?: string
          id?: string
          region?: string
          request_count?: number
          stat_date?: string
        }
        Relationships: []
      }
      daily_usage_stats: {
        Row: {
          call_count: number
          call_type: string
          id: string
          stat_date: string
        }
        ComputedFields: never
        Insert: {
          call_count?: number
          call_type?: string
          id?: string
          stat_date?: string
        }
        Update: {
          call_count?: number
          call_type?: string
          id?: string
          stat_date?: string
        }
        Relationships: []
      }
      levels_groups: {
        Row: {
          created_at: string
          id: string
          join_hash: string
          last_used_at: string
          lead_confirmed_at: string
          leader_hash: string
          permission_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          join_hash: string
          last_used_at?: string
          lead_confirmed_at?: string
          leader_hash: string
          permission_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          join_hash?: string
          last_used_at?: string
          lead_confirmed_at?: string
          leader_hash?: string
          permission_at?: string | null
        }
        Relationships: []
      }
      levels_learners: {
        Row: {
          age_band: string
          code_hash: string
          created_at: string
          group_id: string | null
          id: string
          label: string
          last_used_at: string
          levels: NonNullable<Json>
          made_in_group: boolean
          levels_learner_json: Json | null
        }
        ComputedFields: "levels_learner_json"
        Insert: {
          age_band: string
          code_hash: string
          created_at?: string
          group_id?: string | null
          id?: string
          label: string
          last_used_at?: string
          levels?: NonNullable<Json>
          made_in_group?: boolean
        }
        Update: {
          age_band?: string
          code_hash?: string
          created_at?: string
          group_id?: string | null
          id?: string
          label?: string
          last_used_at?: string
          levels?: NonNullable<Json>
          made_in_group?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "levels_learners_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "levels_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      passages: {
        Row: {
          created_at: string
          fk_grade_level: number
          id: string
          session_id: string
          skill_focus: string | null
          text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fk_grade_level: number
          id?: string
          session_id: string
          skill_focus?: string | null
          text: string
        }
        Update: {
          created_at?: string
          fk_grade_level?: number
          id?: string
          session_id?: string
          skill_focus?: string | null
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "passages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          correct_answer: string
          created_at: string
          explanation: string
          id: string
          options: Json | null
          passage_id: string
          question_type: string
          text: string
        }
        ComputedFields: never
        Insert: {
          correct_answer: string
          created_at?: string
          explanation: string
          id?: string
          options?: Json | null
          passage_id: string
          question_type: string
          text: string
        }
        Update: {
          correct_answer?: string
          created_at?: string
          explanation?: string
          id?: string
          options?: Json | null
          passage_id?: string
          question_type?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "questions_passage_id_fkey"
            columns: ["passage_id"]
            isOneToOne: false
            referencedRelation: "passages"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limit_hits: {
        Row: {
          bucket: string
          hits: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          hits?: number
          window_start: string
        }
        Update: {
          bucket?: string
          hits?: number
          window_start?: string
        }
        Relationships: []
      }
      responses: {
        Row: {
          created_at: string
          id: string
          is_correct: boolean
          question_id: string
          session_id: string
          user_answer: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_correct: boolean
          question_id: string
          session_id: string
          user_answer: string
        }
        Update: {
          created_at?: string
          id?: string
          is_correct?: boolean
          question_id?: string
          session_id?: string
          user_answer?: string
        }
        Relationships: [
          {
            foreignKeyName: "responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "responses_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          assessment_taken: boolean | null
          created_at: string
          end_time: string | null
          id: string
          secret_hash: string | null
          selected_reading_level: number | null
          start_time: string
        }
        ComputedFields: never
        Insert: {
          assessment_taken?: boolean | null
          created_at?: string
          end_time?: string | null
          id?: string
          secret_hash?: string | null
          selected_reading_level?: number | null
          start_time?: string
        }
        Update: {
          assessment_taken?: boolean | null
          created_at?: string
          end_time?: string | null
          id?: string
          secret_hash?: string | null
          selected_reading_level?: number | null
          start_time?: string
        }
        Relationships: []
      }
      writing_spend: {
        Row: {
          day: string
          micro_usd: number
        }
        ComputedFields: never
        Insert: {
          day: string
          micro_usd?: number
        }
        Update: {
          day?: string
          micro_usd?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_passage: {
        Args: {
          p_fk_grade_level: number
          p_id: string
          p_secret: string
          p_skill_focus?: string
          p_text: string
          session_uuid: string
        }
        Returns: undefined
      }
      add_questions: {
        Args: {
          p_passage_id: string
          p_questions: Json
          p_secret: string
          session_uuid: string
        }
        Returns: undefined
      }
      add_response: {
        Args: {
          p_is_correct: boolean
          p_question_id: string
          p_secret: string
          p_user_answer: string
          session_uuid: string
        }
        Returns: undefined
      }
      delete_session_data: {
        Args: { p_secret: string; session_uuid: string }
        Returns: undefined
      }
      increment_country_stat:
        | { Args: { p_country: string }; Returns: undefined }
        | {
            Args: { p_city?: string; p_country: string; p_region?: string }
            Returns: undefined
          }
      increment_usage_stat: {
        Args: { p_call_type: string }
        Returns: undefined
      }
      levels_create: {
        Args: {
          p_age: string
          p_code_hash: string
          p_label: string
          p_levels: Json
        }
        Returns: boolean
      }
      levels_delete: { Args: { p_code_hash: string }; Returns: boolean }
      levels_group_create: {
        Args: {
          p_join_hash: string
          p_leader_hash: string
          p_permission: boolean
        }
        Returns: boolean
      }
      levels_group_delete: { Args: { p_leader_hash: string }; Returns: boolean }
      levels_group_join: {
        Args: {
          p_age: string
          p_code_hash: string
          p_join_hash: string
          p_labels: string[]
          p_levels: Json
        }
        Returns: Json
      }
      levels_group_new_code: {
        Args: { p_code_hash: string; p_leader_hash: string; p_learner: string }
        Returns: boolean
      }
      levels_group_new_join: {
        Args: { p_join_hash: string; p_leader_hash: string }
        Returns: boolean
      }
      levels_group_permission: {
        Args: { p_leader_hash: string }
        Returns: boolean
      }
      levels_group_remove: {
        Args: { p_leader_hash: string; p_learner: string }
        Returns: boolean
      }
      levels_group_view: { Args: { p_leader_hash: string }; Returns: Json }
      levels_learner_json: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["levels_learners"]["Row"],
            Database["public"]["Tables"]["levels_learners"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      levels_load: { Args: { p_code_hash: string }; Returns: Json }
      levels_merge: { Args: { p_new: Json; p_old: Json }; Returns: Json }
      levels_purge_unused: { Args: { p_limit?: number }; Returns: number }
      levels_save: {
        Args: { p_code_hash: string; p_levels: Json }
        Returns: Json
      }
      levels_set_age: {
        Args: { p_age: string; p_code_hash: string }
        Returns: string
      }
      levels_writing_who: { Args: { p_code_hash: string }; Returns: Json }
      passage_is_open: { Args: { passage_uuid: string }; Returns: boolean }
      purge_old_sessions: {
        Args: { p_delete?: boolean; p_limit?: number }
        Returns: number
      }
      rate_limit_hit: {
        Args: { p_bucket: string; p_window_seconds: number }
        Returns: number
      }
      rate_limit_refund: {
        Args: { p_bucket: string; p_window_seconds: number }
        Returns: undefined
      }
      session_is_open: { Args: { session_uuid: string }; Returns: boolean }
      session_secret_ok: {
        Args: { p_secret: string; session_uuid: string }
        Returns: boolean
      }
      update_session: {
        Args: {
          p_assessment_taken?: boolean
          p_end?: boolean
          p_reading_level?: number
          p_secret: string
          session_uuid: string
        }
        Returns: undefined
      }
      writing_spend_add: { Args: { p_micro: number }; Returns: number }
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
