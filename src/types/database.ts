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
      };
      engagement_notes: {
        Row: {
          id: string;
          engagement_id: string;
          content: string;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          engagement_id: string;
          content: string;
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          engagement_id?: string;
          content?: string;
          created_by?: string;
          created_at?: string;
        };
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
      };
    };
    Functions: {
      get_user_role: {
        Args: Record<string, never>;
        Returns: string;
      };
    };
  };
};
