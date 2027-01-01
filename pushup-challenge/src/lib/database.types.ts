export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      achievements: {
        Row: {
          description: string;
          id: string;
          metric: string;
          name: string;
          sort_order: number;
          threshold: number;
        };
        ComputedFields: never;
        Insert: {
          description: string;
          id: string;
          metric: string;
          name: string;
          sort_order: number;
          threshold: number;
        };
        Update: {
          description?: string;
          id?: string;
          metric?: string;
          name?: string;
          sort_order?: number;
          threshold?: number;
        };
        Relationships: [];
      };
      challenge_members: {
        Row: {
          challenge_id: string;
          joined_at: string;
          reset_at: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          challenge_id: string;
          joined_at?: string;
          reset_at?: string | null;
          user_id: string;
        };
        Update: {
          challenge_id?: string;
          joined_at?: string;
          reset_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "challenge_members_challenge_id_fkey";
            columns: ["challenge_id"];
            isOneToOne: false;
            referencedRelation: "challenges";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "challenge_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      challenges: {
        Row: {
          end_date: string;
          id: string;
          name: string;
          start_date: string;
        };
        ComputedFields: never;
        Insert: {
          end_date: string;
          id: string;
          name: string;
          start_date: string;
        };
        Update: {
          end_date?: string;
          id?: string;
          name?: string;
          start_date?: string;
        };
        Relationships: [];
      };
      daily_progress: {
        Row: {
          completed_reps: number;
          created_at: string;
          edited_at: string;
          is_completed: boolean | null;
          is_rest_day: boolean;
          record_date: string;
          target_reps: number | null;
          updated_at: string;
          user_id: string;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          completed_reps?: number;
          created_at?: string;
          edited_at?: string;
          is_completed?: never;
          is_rest_day?: boolean;
          record_date: string;
          target_reps?: never;
          updated_at?: string;
          user_id: string;
          version?: number;
        };
        Update: {
          completed_reps?: number;
          created_at?: string;
          edited_at?: string;
          is_completed?: never;
          is_rest_day?: boolean;
          record_date?: string;
          target_reps?: never;
          updated_at?: string;
          user_id?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "daily_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      friend_invites: {
        Row: {
          code: string;
          created_at: string;
          inviter_id: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          inviter_id: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          inviter_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "friend_invites_inviter_id_fkey";
            columns: ["inviter_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      friendships: {
        Row: {
          created_at: string;
          user_a: string;
          user_b: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          user_a: string;
          user_b: string;
        };
        Update: {
          created_at?: string;
          user_a?: string;
          user_b?: string;
        };
        Relationships: [
          {
            foreignKeyName: "friendships_user_a_fkey";
            columns: ["user_a"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "friendships_user_b_fkey";
            columns: ["user_b"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notification_preferences: {
        Row: {
          enabled: boolean;
          extra_enabled: boolean;
          extra_time: string;
          updated_at: string;
          user_id: string;
          weekly_times: string[];
        };
        ComputedFields: never;
        Insert: {
          enabled?: boolean;
          extra_enabled?: boolean;
          extra_time?: string;
          updated_at?: string;
          user_id: string;
          weekly_times?: string[];
        };
        Update: {
          enabled?: boolean;
          extra_enabled?: boolean;
          extra_time?: string;
          updated_at?: string;
          user_id?: string;
          weekly_times?: string[];
        };
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_path: string | null;
          background_color: string | null;
          created_at: string;
          external_avatar_url: string | null;
          id: string;
          onboarded_at: string | null;
          updated_at: string;
          username: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_path?: string | null;
          background_color?: string | null;
          created_at?: string;
          external_avatar_url?: string | null;
          id: string;
          onboarded_at?: string | null;
          updated_at?: string;
          username: string;
        };
        Update: {
          avatar_path?: string | null;
          background_color?: string | null;
          created_at?: string;
          external_avatar_url?: string | null;
          id?: string;
          onboarded_at?: string | null;
          updated_at?: string;
          username?: string;
        };
        Relationships: [];
      };
      push_subscriptions: {
        Row: {
          auth: string;
          created_at: string;
          endpoint: string;
          id: string;
          p256dh: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          auth: string;
          created_at?: string;
          endpoint: string;
          id?: string;
          p256dh: string;
          user_id: string;
        };
        Update: {
          auth?: string;
          created_at?: string;
          endpoint?: string;
          id?: string;
          p256dh?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      reactions: {
        Row: {
          created_at: string;
          id: number;
          kind: string;
          reaction_date: string;
          recipient_id: string;
          seen_at: string | null;
          sender_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: never;
          kind: string;
          reaction_date?: string;
          recipient_id: string;
          seen_at?: string | null;
          sender_id: string;
        };
        Update: {
          created_at?: string;
          id?: never;
          kind?: string;
          reaction_date?: string;
          recipient_id?: string;
          seen_at?: string | null;
          sender_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reactions_recipient_id_fkey";
            columns: ["recipient_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reactions_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      reminder_log: {
        Row: {
          reminder_date: string;
          sent_at: string;
          slot: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          reminder_date: string;
          sent_at?: string;
          slot: string;
          user_id: string;
        };
        Update: {
          reminder_date?: string;
          sent_at?: string;
          slot?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reminder_log_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_achievements: {
        Row: {
          achievement_id: string;
          created_at: string;
          unlocked_on: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          achievement_id: string;
          created_at?: string;
          unlocked_on: string;
          user_id: string;
        };
        Update: {
          achievement_id?: string;
          created_at?: string;
          unlocked_on?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey";
            columns: ["achievement_id"];
            isOneToOne: false;
            referencedRelation: "achievements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_achievements_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_settings: {
        Row: {
          achievement_notifications: boolean;
          celebrations: boolean;
          quick_add: number[];
          share_history: boolean;
          share_reps: boolean;
          share_today_status: boolean;
          show_achievements: boolean;
          show_on_leaderboard: boolean;
          theme: string;
          timezone: string;
          updated_at: string;
          user_id: string;
          week_starts_on: number;
        };
        ComputedFields: never;
        Insert: {
          achievement_notifications?: boolean;
          celebrations?: boolean;
          quick_add?: number[];
          share_history?: boolean;
          share_reps?: boolean;
          share_today_status?: boolean;
          show_achievements?: boolean;
          show_on_leaderboard?: boolean;
          theme?: string;
          timezone?: string;
          updated_at?: string;
          user_id: string;
          week_starts_on?: number;
        };
        Update: {
          achievement_notifications?: boolean;
          celebrations?: boolean;
          quick_add?: number[];
          share_history?: boolean;
          share_reps?: boolean;
          share_today_status?: boolean;
          show_achievements?: boolean;
          show_on_leaderboard?: boolean;
          theme?: string;
          timezone?: string;
          updated_at?: string;
          user_id?: string;
          week_starts_on?: number;
        };
        Relationships: [
          {
            foreignKeyName: "user_settings_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_invite: { Args: { p_code: string }; Returns: string };
      claim_due_reminders: {
        Args: Record<PropertyKey, never>;
        Returns: {
          auth: string;
          completed: number;
          endpoint: string;
          p256dh: string;
          reminder_date: string;
          slot: string;
          subscription_id: string;
          target: number;
        }[];
      };
      complete_onboarding: { Args: { p_timezone: string }; Returns: undefined };
      delete_account: { Args: Record<PropertyKey, never>; Returns: undefined };
      get_friend_progress: {
        Args: { p_friend: string };
        Returns: {
          completed_reps: number;
          is_completed: boolean;
          is_rest_day: boolean;
          record_date: string;
        }[];
      };
      get_invite_code: { Args: Record<PropertyKey, never>; Returns: string };
      get_leaderboard: {
        Args: Record<PropertyKey, never>;
        Returns: {
          avatar_path: string;
          background_color: string;
          completed_days: number;
          current_streak: number;
          external_avatar_url: string;
          is_me: boolean;
          is_visible: boolean;
          rank: number;
          shares_history: boolean;
          today_completed: boolean;
          today_reps: number;
          today_rest: boolean;
          today_target: number;
          total_reps: number;
          user_id: string;
          username: string;
        }[];
      };
      is_username_available: { Args: { p_username: string }; Returns: boolean };
      lookup_invite: {
        Args: { p_code: string };
        Returns: {
          already_friends: boolean;
          avatar_path: string;
          background_color: string;
          external_avatar_url: string;
          is_self: boolean;
          username: string;
        }[];
      };
      remove_friend: { Args: { p_friend: string }; Returns: undefined };
      renew_invite_code: { Args: Record<PropertyKey, never>; Returns: string };
      reset_challenge: { Args: Record<PropertyKey, never>; Returns: undefined };
      save_daily_progress: {
        Args: {
          p_age_seconds: number;
          p_base_version: number;
          p_date: string;
          p_is_rest_day: boolean;
          p_reps: number;
        };
        Returns: Json;
      };
      save_push_subscription: {
        Args: { p_auth: string; p_endpoint: string; p_p256dh: string };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
