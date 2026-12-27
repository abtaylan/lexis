-- Essay dersleri 4 adim yerine bolumlere ayrildi.
alter table essay_progress drop constraint if exists essay_progress_step_check;
alter table essay_progress add constraint essay_progress_step_check check (step between 1 and 60);
