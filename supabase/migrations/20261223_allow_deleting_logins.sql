-- Deleting a login failed when that person had ever saved an invoice, settlement
-- or statement. Keep the record and clear only the "who" column.
alter table public.settlement_entries
  drop constraint settlement_entries_created_by_fkey,
  drop constraint settlement_entries_updated_by_fkey,
  drop constraint settlement_entries_email_sent_by_fkey,
  add constraint settlement_entries_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null,
  add constraint settlement_entries_updated_by_fkey foreign key (updated_by) references auth.users(id) on delete set null,
  add constraint settlement_entries_email_sent_by_fkey foreign key (email_sent_by) references auth.users(id) on delete set null;
alter table public.manual_invoices
  drop constraint manual_invoices_created_by_fkey,
  drop constraint manual_invoices_updated_by_fkey,
  add constraint manual_invoices_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null,
  add constraint manual_invoices_updated_by_fkey foreign key (updated_by) references auth.users(id) on delete set null;
alter table public.statements
  drop constraint statements_created_by_fkey,
  drop constraint statements_updated_by_fkey,
  add constraint statements_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null,
  add constraint statements_updated_by_fkey foreign key (updated_by) references auth.users(id) on delete set null;
alter table public.email_templates
  drop constraint email_templates_updated_by_fkey,
  add constraint email_templates_updated_by_fkey foreign key (updated_by) references auth.users(id) on delete set null;
-- The audit trail keeps the id of a deleted login.
alter table public.audit_logs drop constraint audit_logs_user_id_fkey;
