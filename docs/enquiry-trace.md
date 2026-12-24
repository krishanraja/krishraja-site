# The enquiry trace: what krishraja.com records, and how to count it

Status: Current
Added: 14 November 2026 (fleet integration audit). Rebuilt server-side the same day.
Checked against this code and Control Center's route: 21 December 2026. Checked against this code
again: 24 December 2026, when `npm run ask:check` began sending both profile pages' forms through
the real functions before every merge.

The North Star is confirmed paid speaking bookings (`docs/NORTH_STAR.md`). An
enquiry used to leave no trace: the form only wrote an email in the reader's own
mail app, and the email and booking links are plain links. Now each of those
moments becomes one row in a table Control Center can read.

**What still breaks the count:** nothing in Control Center sets a row to `booked`, so a paid talk
is counted only when a session records it by hand (see "How a booking is recorded"). The next
step and its owner are in `NOW.md`.

The first version wrote to the database from the browser, which put the database
address and a publishable key in the public script for most of an hour on
14 November 2026. It was removed (#37). The page now knows only `/api/enquiry`,
and the build fails if its script mentions a database, a key prefix, a JWT or a
server variable (`scripts/public-script-guard.ts`, run by `vite.config.ts`).

## Contact form delivery

The hero's longer-term engagement route opens the form on the homepage, and each profile page opens it for its own ask (`/ai-keynote-speaker` as the speaking form, which also asks for the event and date; `/executive-profile` for a leadership or advisory brief). A submission is addressed to the published mailbox in `src/content/enquiry-address.json`.

Until 10 December 2026 the mobile dock's "Get in touch", the sessions section's "Get in touch" and the "Book an immersion session" card opened this form too (as a general, an immersion and a speaking enquiry). Krish moved all three, and "Book a call with me", to the booking address on mindmake.co that day (`site.links.booking`, `https://mindmake.co/?from=mm&src=krishraja-home`), which replaced the Calendly intro call.

`GET /api/contact` reports whether this deployment can send. With a production sending-only `RESEND_API_KEY` for the verified domain, a visitor's explicit submission posts to `/api/contact`. The server sets the recipient and uses the visitor's address for replies. It acknowledges the submission after the provider returns a message ID. Retries of the same draft use the same idempotency key. A provider receipt confirms acceptance for delivery.

Without a configured sender, the button reads **Open in email**. It opens the visitor's addressed draft and tells them to press Send in their mail app. A provider error leaves the form and draft available. The separate enquiry trace below records intent and booking outcomes.

## The path

1. **The page** (`src/lib/enquiry.ts`) posts a small JSON row, same origin, to
   `/api/enquiry`. Fire and forget, production hosts only, so local builds,
   previews and `npm run mobile:check` post nothing.
2. **The endpoint** (`api/enquiry.js`, a Vercel function beside `api/live.js`)
   accepts POST from `https://www.krishraja.com` and `https://krishraja.com`
   only, validates the kind and every field, keeps `email` and `call` rows
   anonymous, and rate-limits each client IP (20 rows an hour, at most 5
   enquiries, per warm instance).
3. **It forwards** the validated row, as the same JSON, in a POST with an
   `Authorization: Bearer` header to a Control Center route. Control Center
   stores it, and a speaking enquiry joins Krish's one list once its email
   is found in the inbox. No database address or
   key lives in this project.

   **The route** is `POST /api/site/enquiry` on Control Center (control-center
   PR 807), **live since about 13:00 UTC on 14 November 2026**. It accepts this body exactly as
   sent and answers `202 { ok, id, repeat }`, `400` on shape, `401` on the bearer,
   or `503` while Control Center holds no bearer, and keeps only the bearer's
   sha256. Without a `request_id` (an optional field this site does not send),
   the same content within 10 minutes is one row, so a double click is counted
   once. Control Center set both variables below and proved the path with one
   test enquiry (event "TEST Control Center route check"): `204` with
   `x-enquiry-recorded: yes`, the row landed, and it is marked test and spam,
   so it never counts. Status then moves by Krish's presses: Clear sets
   `replied` and Purge sets `declined`. No press sets `booked`; Control Center's own
   enquiry document lists the booking question as still to come.

   The list shows an enquiry only when an email with the subject "Speaking enquiry: <event>"
   arrives within 72 hours. A leadership or longer-term enquiry has another subject, so it is
   stored and reaches the inbox, and never becomes a list item.

The endpoint reads its upstream from two server environment variables, set in
the Vercel project for Production:

| variable | holds |
|---|---|
| `ENQUIRY_FORWARD_URL` | the Control Center route that receives the row |
| `ENQUIRY_FORWARD_BEARER` | a bearer that allows only that one write |

Neither has a `VITE_` prefix, so neither can reach the script. **While either is
unset, the endpoint validates and answers `204` with `x-enquiry-recorded: no`,
and forwards nothing.** On the production deployment it instead logs
`enquiry not recorded: <variable> unset in production` and answers `503`, so a
lost variable shows in the function logs rather than silently zeroing the count. Both are set in Production as of 14 November 2026, so a
real enquiry answers `x-enquiry-recorded: yes`. A `502` means the forward was
refused or unreachable; the function logs only the status.

The row it forwards:

| kind | when | personal fields |
|---|---|---|
| `enquiry` | a form is sent: after the mail provider accepts it, or as the visitor's own draft opens | `name` (the email address if no name was given), `event` and `event_when` as typed, and `message`, which is the whole email body, reply address included. On the other forms `event` is the subject line |
| `email` | a `mailto:` link to the published address is opened | none |
| `call` | a link to the booking address is opened: `https://mindmake.co/?from=mm&src=krishraja-home`, behind "Book a call with me", "Book an immersion session" and both "Get in touch" buttons (Calendly until 10 December 2026) | none |

Every row also carries `placement` (the section id the link sat in, or for a form `ask-form`,
`ongoing` or `leadership`), `landing` (the path the visitor arrived on, e.g. `/lessons`) and
`referrer_host` (the external host only, never a full URL).

`email` and `call` are intents. Someone can open the mail app and never send, so
they are a ceiling, not a count of enquiries. An `enquiry` row is the stronger
signal: the email went, or the reader's own draft opened and they may still not press Send.

**Since 10 December 2026 the homepage's main asks are `call` rows, not `enquiry`
rows.** "Book an immersion session" (placement `build`), the sessions section's
"Get in touch" (`lightning-lessons`) and the dock's "Get in touch" (`dock`) used to
write `enquiry` rows with a name and an event when the form was sent (`ask-form`,
`immersion`, `general`). They now write an anonymous `call` row on the click, and
the conversation happens on mindmake.co, which this table does not see. So
`call_opens` before and after that date are not like for like, homepage `enquiry`
rows now come only from the longer-term engagement route, and a booking that
starts on mindmake.co is counted only when a session adds or marks a `booked` row for it
("How a booking is recorded", below).
The plain `https://mindmake.co` link ("See the advisory practice") is not counted,
before or since: the trace matches the booking address with its query
(`traceKind` in `src/lib/enquiry.ts`, tested in `src/lib/__tests__/enquiry.test.ts`).

## Where rows end up, and how to count

The rows land in `public.site_enquiries` in the fleet Supabase (Mindmaker OS),
written by Control Center. What follows describes that table.

### How a booking is recorded, and how to count

`status` starts `new` and can be `replied`, `booked`, `declined` or `spam`. Krish's
presses set `replied` and `declined`. For a booking, Krish tells a Control Center
session which talk was confirmed, and that session sets `booked` and `booked_at` with
the service role. A booking that arrived another way can be added as an `enquiry` row
with the service role.

Read with the service role:

```sql
-- the North Star number: confirmed paid speaking bookings
select count(*) from public.site_enquiries where status = 'booked';

-- the funnel, by ISO week
select date_trunc('week', created_at) as week,
       count(*) filter (where kind = 'enquiry') as enquiries,
       count(*) filter (where kind = 'call')    as call_opens,
       count(*) filter (where kind = 'email')   as email_opens,
       count(*) filter (where status = 'booked') as booked
from public.site_enquiries
where status <> 'spam'
group by 1 order by 1 desc;
```

The count is a fresh baseline from 14 November 2026, when the forward was switched on, not a history:
no enquiry before then was recorded.

Three rows are self-tests from the day the table was made (one policy test, two
production clicks), all marked `spam` with a note saying so.

### The table

```sql
create table public.site_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  site text not null default 'krishraja.com' check (site = 'krishraja.com'),
  kind text not null check (kind in ('enquiry', 'email', 'call')),
  placement text check (char_length(placement) <= 40),
  name text check (char_length(name) <= 120),
  event text check (char_length(event) <= 200),
  event_when text check (char_length(event_when) <= 200),
  message text check (char_length(message) <= 4000),
  landing text check (char_length(landing) <= 120),
  referrer_host text check (char_length(referrer_host) <= 200),
  status text not null default 'new' check (status in ('new', 'replied', 'booked', 'declined', 'spam')),
  booked_at timestamptz,
  note text,
  constraint enquiry_has_who check (kind <> 'enquiry' or (name is not null and event is not null)),
  constraint intents_are_anonymous check (kind = 'enquiry' or (name is null and event is null and event_when is null and message is null))
);
alter table public.site_enquiries enable row level security;
revoke all on public.site_enquiries from anon, authenticated;
```

The browser insert policy the table was made with was dropped on 14 November 2026
(Control Center migration `20261114140500_close_anon_site_enquiries_insert.sql`): only
Control Center's server route writes here now, and it keeps its own side of each row in
`site_enquiry_state`.
