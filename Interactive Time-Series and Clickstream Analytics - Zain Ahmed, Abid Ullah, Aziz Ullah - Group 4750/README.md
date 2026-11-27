<div align="center">

# Interactive Time-Series & Clickstream Analytics

**An Oracle APEX learning lab for Integration, Streams, and ML Workloads**

**Group 4750** · Zain Ahmed · Abid Ullah · Aziz Ullah

</div>

<br>

| **Project** | **Interactive Time-Series & Clickstream Analytics** |
|---|---|
| **Group** | 4750 |
| **Members** | Zain Ahmed · Abid Ullah · Aziz Ullah |
| **Built with** | Oracle APEX and Oracle SQL |
| **Presentation** | [19 slides (PowerPoint)](<Interactive_Time_Series_Oracle_APEX_Full_Presentation by Zain Ahmed-Abid Ullah-Aziz Ullah-4750.pptx>) |

## The running case

A website clickstream. Every row is one **view, click, cart action or purchase**, stored with two timestamps:

- `event_ts`: when the action happened
- `arrival_ts`: when the record reached the database

The gap between them is what makes late arrivals, watermarks and data freshness visible.

## What the project covers

- Create and query a timestamped clickstream table
- Aggregate events into minute-level time windows
- Use `LAG()` to find each user's previous event
- Explain event time, processing and arrival time, late arrivals and freshness
- Defend when batch SQL is sufficient and when streaming is needed

## Files

| File | What it is |
|---|---|
| [`Interactive_Time_Series_Oracle_APEX_Full_Presentation … .pptx`](<Interactive_Time_Series_Oracle_APEX_Full_Presentation by Zain Ahmed-Abid Ullah-Aziz Ullah-4750.pptx>) | The presentation, 19 slides |
| [`Zain_Ahmed_Application_Backup_Group_4750.sql`](Zain_Ahmed_Application_Backup_Group_4750.sql) | Oracle APEX application export: **DatabaseSQL App** (4 pages, 11 regions, 12 items, 5 processes) |
| [`Zain_Ahmed_Timeseries_Project_Database_Objects_backup_4750_group.txt`](Zain_Ahmed_Timeseries_Project_Database_Objects_backup_4750_group.txt) | Database objects and sample clickstream data |

## Database objects

| Type | Objects |
|---|---|
| **Tables** | `lesson_events`, `lesson_quiz_questions`, `lesson_quiz_attempts` |
| **Views** | `lesson_minute_counts_v`, `lesson_event_types_v`, `lesson_event_metrics_v`, `lesson_event_explorer_v` |
| **Procedures** | `lesson_add_event`, `lesson_submit_answer` |
| **Indexes** | `lesson_events_event_ts_ix`, `lesson_events_user_ts_ix` |

## The APEX application

- **Home:** an activity dashboard with event counts per minute and per event type, an event explorer that shows `event_ts` next to `arrival_ts`, and a late-event simulator for inserting delayed events
- **Knowledge Check:** quiz questions with feedback on each answer
- **Login** and the shared global page

## How to run it

1. In your Oracle APEX workspace, open **SQL Workshop → SQL Scripts**, create a script, paste the contents of the database objects file and run it. This creates the tables, views, procedures, indexes and sample events.
2. Open **App Builder → Import**, choose `Zain_Ahmed_Application_Backup_Group_4750.sql` and follow the steps to install the application.
3. Run the application and sign in with your APEX workspace account.

<br>

<div align="center">

**Group 4750** · Zain Ahmed · Abid Ullah · Aziz Ullah

</div>
