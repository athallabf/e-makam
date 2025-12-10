export type ApplicationStatus =
  | 'pending_verification'
  | 'revision_needed'
  | 'verified'
  | 'allocated'
  | 'rejected'
  | 'completed';

export type Application = {
  id: string;
  user_id: string;
  deceased_name: string;
  date_of_death: string;
  nik_deceased: string | null;
  heir_name: string;
  heir_nik: string;
  heir_relation: string;
  status: ApplicationStatus;
  revision_notes: string | null;
  doc_ktp_deceased: string | null;
  doc_ktp_heir: string | null;
  doc_death_cert: string | null;
  doc_rtrw: string | null;
  grave_id: number | null;
  created_at: string;
  updated_at: string;
  profiles?: {
    full_name: string;
    email: string;
  };
};
