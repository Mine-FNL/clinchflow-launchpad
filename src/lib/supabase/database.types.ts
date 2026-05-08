// Hand-typed shim that mirrors supabase/migrations/20260508000001_initial_schema.sql.
// Run `npm run db:types` after linking a Supabase project to replace this with generated types.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type OrgRole = "owner" | "admin" | "member";
type ContactStatus =
  | "new"
  | "contacted"
  | "replied"
  | "qualified"
  | "converted"
  | "unsubscribed"
  | "bounced";
type CampaignStatus = "draft" | "active" | "paused" | "archived";
type CampaignChannel = "email" | "linkedin" | "sms" | "manual";
type MessageDirection = "outbound" | "inbound";
type MessageStatus =
  | "queued"
  | "sent"
  | "delivered"
  | "opened"
  | "clicked"
  | "replied"
  | "bounced"
  | "failed";
type OnboardingStepKind =
  | "welcome_email"
  | "checklist_item"
  | "task"
  | "call_to_action"
  | "survey";
type OnboardingProgressState = "pending" | "in_progress" | "completed" | "skipped";

type Timestamped = { created_at: string; updated_at: string };

interface OrganizationRow extends Timestamped {
  id: string;
  name: string;
  slug: string;
}

interface OrganizationMemberRow {
  organization_id: string;
  user_id: string;
  role: OrgRole;
  created_at: string;
}

interface AppRow extends Timestamped {
  id: string;
  organization_id: string;
  name: string;
  slug: string;
  description: string | null;
  website_url: string | null;
  brand_color: string | null;
  is_active: boolean;
}

interface ContactRow extends Timestamped {
  id: string;
  organization_id: string;
  app_id: string | null;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  title: string | null;
  linkedin_url: string | null;
  phone: string | null;
  status: ContactStatus;
  source: string | null;
  tags: string[];
  metadata: Json;
}

interface CampaignRow extends Timestamped {
  id: string;
  organization_id: string;
  app_id: string;
  name: string;
  description: string | null;
  channel: CampaignChannel;
  status: CampaignStatus;
  created_by: string | null;
}

interface CampaignStepRow extends Timestamped {
  id: string;
  campaign_id: string;
  step_order: number;
  delay_hours: number;
  subject: string | null;
  body: string;
}

interface CampaignEnrollmentRow {
  id: string;
  campaign_id: string;
  contact_id: string;
  current_step: number;
  enrolled_at: string;
  completed_at: string | null;
  unsubscribed_at: string | null;
}

interface MessageRow {
  id: string;
  organization_id: string;
  contact_id: string;
  campaign_id: string | null;
  campaign_step_id: string | null;
  direction: MessageDirection;
  channel: CampaignChannel;
  status: MessageStatus;
  subject: string | null;
  body: string | null;
  external_id: string | null;
  sent_at: string | null;
  delivered_at: string | null;
  opened_at: string | null;
  replied_at: string | null;
  created_at: string;
}

interface OnboardingFlowRow extends Timestamped {
  id: string;
  organization_id: string;
  app_id: string;
  name: string;
  description: string | null;
  is_published: boolean;
}

interface OnboardingStepRow extends Timestamped {
  id: string;
  flow_id: string;
  step_order: number;
  kind: OnboardingStepKind;
  title: string;
  body: string | null;
  cta_label: string | null;
  cta_url: string | null;
}

interface OnboardingProgressRow extends Timestamped {
  id: string;
  contact_id: string;
  flow_id: string;
  step_id: string;
  state: OnboardingProgressState;
  completed_at: string | null;
}

type TableShape<Row> = {
  Row: Row;
  Insert: Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      organizations: TableShape<OrganizationRow>;
      organization_members: TableShape<OrganizationMemberRow>;
      apps: TableShape<AppRow>;
      contacts: TableShape<ContactRow>;
      campaigns: TableShape<CampaignRow>;
      campaign_steps: TableShape<CampaignStepRow>;
      campaign_enrollments: TableShape<CampaignEnrollmentRow>;
      messages: TableShape<MessageRow>;
      onboarding_flows: TableShape<OnboardingFlowRow>;
      onboarding_steps: TableShape<OnboardingStepRow>;
      onboarding_progress: TableShape<OnboardingProgressRow>;
    };
    Views: Record<string, never>;
    Functions: {
      is_org_member: { Args: { org: string }; Returns: boolean };
      is_org_admin: { Args: { org: string }; Returns: boolean };
    };
    Enums: {
      org_role: OrgRole;
      contact_status: ContactStatus;
      campaign_status: CampaignStatus;
      campaign_channel: CampaignChannel;
      message_direction: MessageDirection;
      message_status: MessageStatus;
      onboarding_step_kind: OnboardingStepKind;
      onboarding_progress_state: OnboardingProgressState;
    };
    CompositeTypes: Record<string, never>;
  };
};
