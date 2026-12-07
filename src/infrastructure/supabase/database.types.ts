export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row extends object> = {
  Row: Row;
  Insert: Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};

type Id = string;
type Timestamp = string;
type LocalDate = string;
type TimeOfDay = string;

export type Database = {
  public: {
    Tables: {
      app_settings: Table<{
        id: boolean;
        max_apps_per_owner: number | null;
        updated_at: Timestamp;
        updated_by: Id | null;
      }>;
      profiles: Table<{
        user_id: Id;
        display_name: string | null;
        locale: "en" | "fa";
        created_at: Timestamp;
        updated_at: Timestamp;
      }>;
      mini_apps: Table<{
        id: Id;
        owner_id: Id;
        name: string;
        slug: string;
        published_at: Timestamp | null;
        timezone: "Asia/Tehran";
        calendar_system: "persian";
        end_of_day_time: TimeOfDay;
        weekly_off_days: number[];
        iran_holidays_enabled: boolean;
        active_cycle_id: Id | null;
        version: number;
        created_at: Timestamp;
        updated_at: Timestamp;
        deleted_at: Timestamp | null;
      }>;
      participants: Table<{
        id: Id;
        mini_app_id: Id;
        kind: Database["public"]["Enums"]["participant_kind"];
        user_id: Id | null;
        display_name: string;
        is_active: boolean;
        order_position: number;
        created_at: Timestamp;
        removed_at: Timestamp | null;
      }>;
      custom_skip_dates: Table<{
        id: Id;
        mini_app_id: Id;
        local_date: LocalDate;
        effective_from_local_date: LocalDate;
        effective_to_local_date: LocalDate | null;
        reason: string | null;
        created_by: Id | null;
        created_at: Timestamp;
      }>;
      holiday_year_snapshots: Table<{
        id: Id;
        provider_key: string;
        jalali_year: number;
        fetched_at: Timestamp;
        payload_hash: string;
        source_url: string;
        parser_version: string;
        status: "validated" | "degraded" | "failed";
        raw_payload: Json | null;
        created_at: Timestamp;
      }>;
      holiday_items: Table<{
        id: Id;
        snapshot_id: Id;
        jalali_year: number;
        local_gregorian_date: LocalDate;
        persian_date_key: string;
        title_en: string | null;
        title_fa: string | null;
        is_holiday: boolean;
        source_item_key: string;
      }>;
      cycles: Table<{
        id: Id;
        app_id: Id;
        sequence: number;
        status: Database["public"]["Enums"]["cycle_status"];
        start_local_date: LocalDate | null;
        end_local_date: LocalDate | null;
        started_at: Timestamp | null;
        completed_at: Timestamp | null;
        abandoned_at: Timestamp | null;
        version: number;
        created_by: Id | null;
        completed_by: Id | null;
        abandoned_by: Id | null;
        created_at: Timestamp;
      }>;
      cycle_settings_versions: Table<{
        id: Id;
        app_id: Id;
        cycle_id: Id;
        version: number;
        effective_from_local_date: LocalDate;
        timezone: "Asia/Tehran";
        calendar_system: "persian";
        end_of_day_time: TimeOfDay;
        weekly_off_days: number[];
        iran_holidays_enabled: boolean;
        created_at: Timestamp;
        created_by: Id | null;
      }>;
      cycle_custom_skips: Table<{
        id: Id;
        settings_version_id: Id;
        cycle_id: Id;
        app_id: Id;
        local_date: LocalDate;
        source_skip_id: Id | null;
        reason_snapshot: string | null;
      }>;
      cycle_holiday_snapshots: Table<{
        cycle_settings_version_id: Id;
        cycle_id: Id;
        app_id: Id;
        jalali_year: number;
        snapshot_id: Id | null;
        calendar_mode: "validated_holidays" | "weekdays_and_custom_only_degraded";
      }>;
      cycle_participants: Table<{
        id: Id;
        app_id: Id;
        cycle_id: Id;
        participant_id: Id;
        display_name_snapshot: string;
        kind_snapshot: Database["public"]["Enums"]["participant_kind"];
        linked_user_id_snapshot: Id | null;
        initial_position: number;
        order_position: number | null;
        included_at: Timestamp;
        removed_at: Timestamp | null;
      }>;
      schedule_slots: Table<{
        id: Id;
        app_id: Id;
        cycle_id: Id;
        local_date: LocalDate;
        sequence: number;
        assigned_cycle_participant_id: Id | null;
        current_attempt_id: Id | null;
        slot_state: Database["public"]["Enums"]["schedule_slot_state"];
        settings_version_id: Id;
        due_at: Timestamp;
        version: number;
        created_at: Timestamp;
      }>;
      assignment_attempts: Table<{
        id: Id;
        app_id: Id;
        cycle_id: Id;
        slot_id: Id;
        cycle_participant_id: Id;
        assigned_local_date: LocalDate;
        generation: number;
        due_at: Timestamp;
        status: Database["public"]["Enums"]["assignment_attempt_status"];
        confirmation_source: Database["public"]["Enums"]["confirmation_source"] | null;
        confirmed_at: Timestamp | null;
        reason: string | null;
        is_current: boolean;
        created_at: Timestamp;
      }>;
      audit_events: Table<{
        id: Id;
        app_id: Id;
        cycle_id: Id | null;
        event_type: string;
        actor_user_id: Id | null;
        occurred_at: Timestamp;
        relevant_local_date: LocalDate | null;
        idempotency_key: string | null;
        schema_version: number;
        metadata: Json;
      }>;
      audit_event_entities: Table<{
        id: Id;
        event_id: Id;
        app_id: Id;
        cycle_id: Id | null;
        entity_type: "participant" | "cycle_participant" | "slot" | "attempt";
        entity_id: Id;
        participant_id: Id | null;
        cycle_participant_id: Id | null;
        slot_id: Id | null;
        attempt_id: Id | null;
        participant_label_snapshot: string | null;
      }>;
      invitations: Table<{
        id: Id;
        app_id: Id;
        target_email: string;
        token_hash: string;
        expires_at: Timestamp;
        consumed_at: Timestamp | null;
        sent_at: Timestamp | null;
        created_by: Id | null;
        status: "pending" | "sent" | "consumed" | "expired" | "revoked";
        created_at: Timestamp;
      }>;
    };
    Views: Record<string, never>;
    Functions: {
      create_mini_app: {
        Args: { p_name: string; p_slug: string };
        Returns: Database["public"]["Tables"]["mini_apps"]["Row"];
      };
      set_mini_app_published: {
        Args: { p_mini_app_id: string; p_published: boolean };
        Returns: Database["public"]["Tables"]["mini_apps"]["Row"];
      };
      get_public_mini_app_current_by_slug: {
        Args: { p_slug: string };
        Returns: Json;
      };
      get_public_mini_app_shell_by_slug: {
        Args: { p_slug: string };
        Returns: Json;
      };
    };
    Enums: {
      participant_kind: "registered" | "local";
      cycle_status: "draft" | "active" | "completed" | "abandoned";
      schedule_slot_state: "active" | "skipped" | "superseded";
      assignment_attempt_status:
        | "pending"
        | "confirmed"
        | "missed"
        | "transferred"
        | "voided";
      confirmation_source: "manual" | "automatic" | "transferred";
    };
    CompositeTypes: Record<string, never>;
  };
};
