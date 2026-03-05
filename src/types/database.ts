export type UserRole = "admin" | "team_member";

export type EngagementStage =
  | "interest"
  | "consultation"
  | "design"
  | "build"
  | "publication"
  | "integration";

export type TransactionCategory =
  | "invoice"
  | "material"
  | "labor"
  | "subcontractor";

export type CaseStudyStatus = "draft" | "published";

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          auth_id: string;
          email: string;
          full_name: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          auth_id: string;
          email: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          auth_id?: string;
          email?: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      engagements: {
        Row: {
          id: string;
          client_name: string;
          project_type: string | null;
          stage: EngagementStage;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_name: string;
          project_type?: string | null;
          stage?: EngagementStage;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_name?: string;
          project_type?: string | null;
          stage?: EngagementStage;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "engagements_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      contacts: {
        Row: {
          id: string;
          engagement_id: string;
          name: string;
          email: string | null;
          phone: string | null;
          address: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          engagement_id: string;
          name: string;
          email?: string | null;
          phone?: string | null;
          address?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          engagement_id?: string;
          name?: string;
          email?: string | null;
          phone?: string | null;
          address?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contacts_engagement_id_fkey";
            columns: ["engagement_id"];
            isOneToOne: false;
            referencedRelation: "engagements";
            referencedColumns: ["id"];
          },
        ];
      };
      engagement_notes: {
        Row: {
          id: string;
          engagement_id: string;
          content: string;
          type: string;
          metadata: Record<string, unknown> | null;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          engagement_id: string;
          content: string;
          type?: string;
          metadata?: Record<string, unknown> | null;
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          engagement_id?: string;
          content?: string;
          type?: string;
          metadata?: Record<string, unknown> | null;
          created_by?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "engagement_notes_engagement_id_fkey";
            columns: ["engagement_id"];
            isOneToOne: false;
            referencedRelation: "engagements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "engagement_notes_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      engagement_images: {
        Row: {
          id: string;
          engagement_id: string;
          storage_path: string;
          filename: string;
          tags: string[];
          uploaded_by: string;
          taken_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          engagement_id: string;
          storage_path: string;
          filename: string;
          tags?: string[];
          uploaded_by: string;
          taken_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          engagement_id?: string;
          storage_path?: string;
          filename?: string;
          tags?: string[];
          uploaded_by?: string;
          taken_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "engagement_images_engagement_id_fkey";
            columns: ["engagement_id"];
            isOneToOne: false;
            referencedRelation: "engagements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "engagement_images_uploaded_by_fkey";
            columns: ["uploaded_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      transactions: {
        Row: {
          id: string;
          engagement_id: string;
          description: string;
          amount: number;
          category: TransactionCategory;
          transaction_date: string;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          engagement_id: string;
          description: string;
          amount: number;
          category: TransactionCategory;
          transaction_date: string;
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          engagement_id?: string;
          description?: string;
          amount?: number;
          category?: TransactionCategory;
          transaction_date?: string;
          created_by?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "transactions_engagement_id_fkey";
            columns: ["engagement_id"];
            isOneToOne: false;
            referencedRelation: "engagements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "transactions_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      case_studies: {
        Row: {
          id: string;
          engagement_id: string;
          title: string;
          slug: string | null;
          content: { version: number; blocks: unknown[] };
          status: CaseStudyStatus;
          published_at: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          engagement_id: string;
          title: string;
          slug?: string | null;
          content?: { version: number; blocks: unknown[] };
          status?: CaseStudyStatus;
          published_at?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          engagement_id?: string;
          title?: string;
          slug?: string | null;
          content?: { version: number; blocks: unknown[] };
          status?: CaseStudyStatus;
          published_at?: string | null;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "case_studies_engagement_id_fkey";
            columns: ["engagement_id"];
            isOneToOne: false;
            referencedRelation: "engagements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "case_studies_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_user_role: {
        Args: Record<string, never>;
        Returns: string;
      };
      get_engagement_financials: {
        Args: { p_engagement_id: string };
        Returns: {
          engagement_id: string;
          total_revenue: number;
          total_costs: number;
          margin: number;
          margin_pct: number | null;
          transaction_count: number;
        }[];
      };
      get_portfolio_financials: {
        Args: Record<string, never>;
        Returns: {
          engagement_id: string;
          client_name: string;
          project_type: string | null;
          total_revenue: number;
          total_costs: number;
          margin: number;
          margin_pct: number | null;
          transaction_count: number;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
