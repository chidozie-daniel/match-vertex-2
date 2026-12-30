import type { Database } from "./src/lib/supabase/types";
type GRel = { foreignKeyName: string; columns: string[]; isOneToOne?: boolean; referencedRelation: string; referencedColumns: string[] };
type GTable = { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: GRel[] };
type GView = GTable | { Row: Record<string, unknown>; Relationships: GRel[] };
type GFunc = { Args: Record<string, unknown> | never; Returns: unknown };
type GSchema = { Tables: Record<string, GTable>; Views: Record<string, GView>; Functions: Record<string, GFunc> };
type O = Omit<Database, "__InternalSupabase">["public"] extends GSchema ? true : false;
const x: O = false;
void x;
