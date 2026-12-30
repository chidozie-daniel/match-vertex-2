import type { PickStatus, SubscriptionStatus, UserRole } from "@/lib/types";

/** Minimal generated-style types matching supabase/migrations/. */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          contact: string;
          role: UserRole;
          created_at: string;
        };
        Insert: {
          id: string;
          email?: string;
          contact?: string;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          email?: string;
          contact?: string;
          role?: UserRole;
        };
        Relationships: [];
      };
      plans: {
        Row: {
          id: string;
          name: string;
          price: number;
          currency: string;
          duration_days: number;
          features: string[];
          active: boolean;
          popular: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          price: number;
          currency: string;
          duration_days: number;
          features?: string[];
          active?: boolean;
          popular?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["plans"]["Insert"]>;
        Relationships: [];
      };
      picks: {
        Row: {
          id: string;
          sport: string;
          league: string;
          home_team: string;
          away_team: string;
          kickoff_at: string;
          market: string;
          tip: string;
          odds: number;
          confidence: number;
          is_vip: boolean;
          status: PickStatus;
          published_at: string | null;
          settled_at: string | null;
          result_note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sport?: string;
          league: string;
          home_team: string;
          away_team: string;
          kickoff_at: string;
          market: string;
          tip: string;
          odds: number;
          confidence: number;
          is_vip?: boolean;
          status?: PickStatus;
          published_at?: string | null;
          settled_at?: string | null;
          result_note?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["picks"]["Insert"]>;
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan_id: string;
          status: SubscriptionStatus;
          starts_at: string | null;
          ends_at: string | null;
          payment_ref: string;
          provider: string;
          created_at: string;
          processed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan_id: string;
          status?: SubscriptionStatus;
          starts_at?: string | null;
          ends_at?: string | null;
          payment_ref: string;
          provider?: string;
          processed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["subscriptions"]["Insert"]>;
        Relationships: [];
      };
      settlement_audit: {
        Row: {
          id: string;
          pick_id: string;
          previous_status: PickStatus;
          new_status: PickStatus;
          admin_id: string | null;
          settled_at: string;
        };
        Insert: {
          id?: string;
          pick_id: string;
          previous_status: PickStatus;
          new_status: PickStatus;
          admin_id?: string | null;
          settled_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      site_content: {
        Row: { key: string; value: string | null; updated_at: string };
        Insert: { key: string; value?: string | null };
        Update: { value?: string | null };
        Relationships: [];
      };
    };
    Views: {
      published_picks: {
        Row: {
          id: string;
          sport: string;
          league: string;
          home_team: string;
          away_team: string;
          kickoff_at: string;
          market: string;
          tip: string | null;
          odds: number;
          confidence: number;
          is_vip: boolean;
          locked: boolean;
          status: PickStatus;
          published_at: string | null;
          settled_at: string | null;
          result_note: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      has_vip_access: { Args: Record<string, never>; Returns: boolean };
      mv_settle_pick: {
        Args: {
          p_pick_id: string;
          p_status: string;
          p_admin_id: string;
          p_result_note: string | null;
        };
        Returns: Database["public"]["Tables"]["picks"]["Row"];
      };
    };
  };
};
