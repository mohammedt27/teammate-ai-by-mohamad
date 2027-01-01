-- TEAMMATE AI — product flow additions (withdraw application, leave-project safety).
-- Safe to re-run.

-- Applicants can withdraw their own pending applications.
drop policy if exists "Applicants withdraw pending applications" on public.project_applications;
create policy "Applicants withdraw pending applications"
  on public.project_applications for delete to authenticated
  using (applicant_id = auth.uid() and status = 'pending');
