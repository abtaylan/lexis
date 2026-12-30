-- 192: çoklu aktif program (YDS + YÖKDİL) — study_roadmap_weeks'e program kimliği
alter table study_roadmap_weeks add column if not exists program_key text not null default 'yds-2027-1';
alter table study_roadmap_weeks add column if not exists program_name text;
alter table study_roadmap_weeks add column if not exists program_color text;
alter table study_roadmap_weeks drop constraint if exists study_roadmap_weeks_user_week_unique;
alter table study_roadmap_weeks add constraint study_roadmap_weeks_user_program_week_unique unique (user_id, program_key, week_number);
update study_roadmap_weeks set program_name='2027-YDS/1', program_color='#378ADD' where program_name is null;
