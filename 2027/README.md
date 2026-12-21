# HackUNCP 2027

The site for **HackUNCP 2027**, UNC Pembroke's 24-hour hackathon for college students: **March 20–21, 2027**, Saturday 5 PM to Sunday 5 PM. Organized by AI@UNCP.

The design is a retro computer desktop crossed with a scrapbook: a draggable desktop over a blurred photo, manila folders of prints, and app-style windows for the team, sponsors, FAQ and posts, ending on a cream "let's connect" table of photos you can toss around. The physics runs on [matter.js](https://brm.io/matter-js/).

### Two versions, side by side

While you decide on a design, both are live:

- **`/`, the scrolling site:** sections stacked down one long page.
- **`/desktop`, the one-screen desktop:** nothing scrolls. Every section is a folder that opens as a window (on phones, full screen like an app). Links such as `/desktop#sponsors` open straight to that window, and the address follows whichever window is in front. Windows can be minimized to the taskbar and maximized (or double-click a title bar).

  It dresses up as the visitor's own computer, chosen before the page paints: **Mac look** on Macs, iPhones and iPads (three circles top-left, blue folders, Trash); **Windows look** everywhere else (─ □ ✕ top-right, manila folders, Recycle Bin, a Windows-style taskbar). To preview the other one, add `?look=windows` or `?look=mac` to the address, for example `/desktop?look=windows`. There are no Apple or Microsoft logos; the start button and icons are HackUNCP's own.

Both read the same `hackuncp.config.ts` and reuse the same section content, so an edit shows up in both. A small switch (bottom of the scrolling site, in the desktop's taskbar) jumps between them. Once you pick one, set `compare: false` in the config, or delete the other version (`app/desktop/` and `components/desk/DesktopOS.tsx` for the desktop; the section list in `app/page.tsx` for the scrolling site).

---

## Run it

Run these from this `2027/` folder. Requires Node 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. For a production build: `npm run build && npm start`.

Fonts (Fraunces, Jost, Caveat, IBM Plex Mono) come from Google Fonts through `next/font`, so the first build needs internet access.

---

## Edit content: one file

Every word, date and link lives in **`hackuncp.config.ts`**. Components never hardcode event copy.

- **Links:** `links.apply`, `links.email`, `links.sponsor`, `links.instagram`, `links.linkedin` and `links.discord` start as `null`. A null link hides its button or shows a "coming soon" state, so fill them in as they're ready and the site updates on its own.
- **Countdown:** `event.startsAt` drives "N days to go" in the hero and "T-minus" in the taskbar.
- **Desktop version icons:** `os.icons`. `opens` names the section window an icon opens.
- **Desktop icons:** `desktop` (home) and `subscribe.desktop` list each icon and where it starts, as a percentage of the section. Icons without a `mobile` spot are hidden on phones, and icons marked `wide` only show on screens 1180px and up.
- **Hacker guide:** `guide.pages` (Tracks, Prizes, Submitting, Judging, Venue, Food & help). Right now each page describes HackUNCP 2026, taken from [its Devpost page](https://hackuncp-2026.devpost.com/); rewrite them for 2027 as details are confirmed. A detail of `"TBD"` shows greyed out.
- **Schedule:** `schedule.days` holds each day's events. An item's `lastYear` shows the 2026 time in grey next to a TBD. Replace `"TBD"` with a time as the program firms up. The "add to Google Calendar" button opens Google Calendar with the whole weekend filled in, and a smaller link downloads the same event for Apple Calendar or Outlook (`schedule.calendar`). It's a plain link, so it needs no API key.
- **Photos:** the 20 HackUNCP 2026 photos are in `public/photos/2026/` (full size) and `public/photos/2026/thumbs/`. Their file names, alt text and captions are under `photos`.
- **Prizes:** the guide's Prizes page lists each prize as "To be announced" until the 2027 budget is set. When a prize is confirmed, replace its `detail`. A prize can also show a picture: `image` for a product photo in `public/prizes/` (iPad, AirPods Pro and Lenovo Tab photos are already there, cut from the 2026 award slides without the winners) or `icon` for a drawn pixel icon (`swag`, `earbuds`, `wallet`, `mouse` or `iot`).
- **Team:** `team.members`. Each person's `group` becomes a folder in the team window's sidebar. Set `photo` to a path under `public/` (for example `/team/jane.jpg`) to replace the pixel avatar.
- **Sponsors:** add each confirmed sponsor to `sponsors.list` with a logo under `public/sponsors/` and a `tier` (`title`, `gold` or `silver`). Logos show in rows, biggest tier first. While the list is empty, the window shows the seven 2026 sponsors from [the 2026 Devpost page](https://hackuncp-2026.devpost.com/) (`sponsors.past`, logos in `public/sponsors/2026/`) under a "2026 sponsors" tag, with a thank-you and a note that the 2027 sponsors will be announced soon. Once the first 2027 sponsor is in `sponsors.list`, the 2026 logos give way to the 2027 rows. A sponsor with no website gets `url: null`.
- **Posts:** `posts.items` are the "follow along" cards, and the first one shows largest. Their captions also work as ready-to-post Instagram copy.
- **Application:** `apply` holds the application form (an installer-style "HackUNCP 2027 Setup" with five steps: About you, School, Experience, The weekend, Agreements). Edit the questions in `apply.steps`. It has three states:
  - **Coming soon (now):** "Applications open soon" plus the mailing list.
  - **Built-in form:** set `apply.action` to the forms script's URL (the same one as `subscribe.action`, see [Connect the forms](#connect-the-forms)). That opens applications, and each application is saved as one row in the sheet's **Applications** tab. The applicant sees "Application received" only after the sheet confirms the save.
  - **Outside platform:** set `links.apply` and the window links there instead.

  The built-in form has its own page, `/apply/` (`app/apply/page.tsx`). Once it's open, the apply window on the scrolling site and the hero's "Apply now" button lead there. Open `/apply/?apply=preview` to try the form before it's connected. Nothing is sent in preview.
- **Waitlist (mailing list):** sign-ups go to a Google Sheet through a small Google Apps Script. Set it up with the steps in [Connect the forms](#connect-the-forms), then put the script's URL in `subscribe.action`. Until then, the form says the list isn't live yet.
- **MLH:** once HackUNCP is accepted for the 2027 season, set `mlh.member` to `true` and paste the exact badge image and link from MLH's organizer dashboard into `mlh.badge` and `mlh.href`.

Backgrounds are in `public/backgrounds/` (`home.jpg`, `sponsors.jpg`, `subscribe.jpg`); replace a file to change it. The logo is `public/brand/hackuncp-logo.png`.

### Connect the forms

Both forms save to one Google Sheet: the "Join mailing list" form (in the apply window, and on `/apply/` until applications open) and the application on `/apply/`. The script that does it is `apps-script/forms.gs`. It runs on Google's servers under the organizer account, so the site needs no server or API key. Use a Google account the organizing team will keep, since the sheet and script belong to it.

1. In that account, create a new Google Sheet, for example "HackUNCP 2027".
2. In the sheet, open **Extensions → Apps Script**. Delete the sample code, paste in all of `apps-script/forms.gs`, and save.
3. Click **Deploy → New deployment**. Next to "Select type", click the gear and choose **Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then click **Deploy**.
4. Google asks you to authorize the script. Choose the account. If it says "Google hasn't verified this app", click **Advanced**, then **Go to (project name)**. That warning is normal for a script you run yourself. The screen asks for access to your Google Sheets and Google Drive, because that is how Google groups its permissions. It also asks to send email as you, for the sign-up emails. The script itself only adds rows to this sheet, saves uploaded resumes into one Drive folder, emails `NOTIFY_EMAIL` about new sign-ups, and sends each applicant a confirmation email.
5. Copy the **Web app URL** (it ends in `/exec`) and set `subscribe.action` to it in `hackuncp.config.ts`. Publish, then sign up once on the live site to check that a row appears in a new **Waitlist** tab.
6. When it's time to open applications, set `apply.action` to the same URL and publish. Before that, you can walk through the form at `/apply/?apply=preview`; nothing is sent in preview.

**Waitlist tab:** each email is saved once, with the time it signed up; repeat sign-ups are ignored. Each new sign-up also sends an email to `hackuncp@gmail.com` with the person's email, the waitlist total and a link to the sheet. To send it somewhere else, or turn it off, change `NOTIFY_EMAIL` at the top of `forms.gs` (an empty `""` turns it off). A free Google account can send about 100 of these a day; past that the emails stop until the next day, but sign-ups are still saved. The form promises "Unsubscribe anytime", so delete a person's row when they ask to be removed. When applications open, copy the Email column into a BCC or mail merge to tell everyone.

**Applications tab:** one row per application, with the time it was submitted and a column for each question, named after its `name` in `apply.steps` (`first_name`, `school`, `mlh_code_of_conduct`…). The `resume` column holds a link to the applicant's PDF (see below). Questions with several choices, like dietary restrictions, list them in one cell. Agreement boxes show `yes` when ticked. Someone who applies twice gets two rows, so sort by email to find repeats. You can add your own columns, such as "Decision" or "Notes"; new applications leave them blank. A question added to the site later gets a new column at the right. Renaming a question's `name` starts a new column too, so change labels freely but keep names stable once applications open.

**Confirmation emails:** once an application is saved, the applicant gets an email from the script's Gmail account, signed "The HackUNCP team", saying it arrived and that you'll email about next steps. Replies come to that inbox. The wording is in `confirmApplication` and the event name and dates in `EVENT` and `EVENT_DATES` at the top of `forms.gs`. These share the same daily limit of about 100 emails as the sign-up emails; past it, applications are still saved but the emails stop until the next day. On a busy day, setting `NOTIFY_EMAIL` to `""` leaves more of the limit for applicants.

**Resumes:** the resume question takes a PDF from the applicant's computer, up to 5 MB. The script saves it in a Google Drive folder called **HackUNCP 2027 resumes**, in the same Google account, and puts a link to the file in the application's `resume` cell. The folder is created the first time someone uploads a resume. Each file is named with the applicant's email followed by their own file name. You can rename or move the folder; the script remembers it. Files that aren't PDFs, or are over 5 MB, are refused, and the applicant is asked to try again. The 5 MB limit is set in two places that must match: `MAX_UPLOAD_MB` in `components/desk/Apply.tsx` and `MAX_UPLOAD_BYTES` in `forms.gs`. A free Google account has 15 GB of storage, which is room for thousands of resumes.

Applications hold personal details (phone numbers, ages, dietary and accessibility needs, resumes), so share the sheet and the resumes folder only with organizers who need them. The resumes folder is private to the account until you share it. The MLH agreements on the form also promise to share applications with MLH as their privacy policy describes.

If you change `forms.gs` later, paste it in again, then use **Deploy → Manage deployments**, edit the existing deployment, and choose **New version**. That keeps the same URL. A **New deployment** would make a new URL. If Google asks you to authorize again (it does when the script starts using something new, like Drive), approve it the same way as in step 4.

---

## What's on the page

1. **Home** (`#home`): the desktop. Icons can be dragged and thrown; a click opens a window (photo viewer, the 2026 folder, README, past events, apply). Throw a photo into the Trash for a surprise. A "scroll down for more" button (`hero.scrollCue`) sits at the bottom of the screen until the page scrolls, and a strip of the next section shows below the desktop.
2. **About** (`#about`): "last season's highlights" (Build / Learn / Win folders), "what is HackUNCP?" with index cards linking to the 2025 and 2026 Devposts, then the **team** window (`#team`) with teams in a Finder-style sidebar.
3. **Sponsors** (`#sponsors`): one window of sponsor logos on its own desktop, with a "sponsor HackUNCP 2027" button.
4. **Schedule** (`#schedule`): the `schedule.ics` calendar window.
5. **FAQ** (`#faq`): the `hacker_guide.pdf` window (`#guide`), then a searchable `faq.txt` window.
6. **Contact** (`#contact`): a "follow along" camera-roll window (`#posts`), then "let's connect" with a table of photos and a receipt you can toss around.
7. **Apply** (`#apply`): the apply.exe window (a button to the application page once it opens, the mailing list until then) and the taskbar footer.

The application form itself is a separate page, `/apply/`: the apply.exe window on the desk, a "Back to the site" link, and the same taskbar.

### Accessibility and motion

- Every icon and photo is a real button or link, so Tab and Enter open it like a click. Windows close with Escape and hand focus back to whatever opened them.
- `prefers-reduced-motion`: photos appear already settled instead of dropping in, the background drift and the folder, card and window animations stop, and smooth scrolling is off. Dragging still works because the visitor starts it.

---

## Project layout

```
hackuncp.config.ts          ← all content
app/
  layout.tsx                fonts and metadata
  page.tsx                  the scrolling site: section order
  desktop/page.tsx          the one-screen desktop version
  apply/page.tsx            the application form's own page
  styles.css                design tokens, textures, every component style
  not-found.tsx             "page not found" error window
components/desk/
  usePhysicsBoard.ts        matter.js ⇄ DOM bridge (drag, throw, spin)
  DeskProvider.tsx          window manager + toast (opens whole sections on /desktop)
  DesktopOS.tsx             the one-screen desktop: folders, menu, taskbar, links per window
  DesktopKit.tsx            shared desktop pieces: icon actions, welcome window, Trash
  Window.tsx                retro window chrome
  PillNav.tsx               the pill nav, with scroll-spy and light/dark tones
  HomeDesktop.tsx  ScrollCue.tsx  Highlights.tsx  Team.tsx  Sponsors.tsx  Schedule.tsx  Guide.tsx  Faq.tsx
  Posts.tsx  Connect.tsx  Subscribe.tsx  Apply.tsx  MlhBadge.tsx
  DeskIcon.tsx  PixelIcons.tsx  Polaroid.tsx  useCountdown.ts
public/
  brand/  backgrounds/  photos/2026/  sponsors/2026/
apps-script/
  forms.gs                  saves waitlist sign-ups and applications to a Google Sheet (runs in Google Apps Script)
```

---

## Launch checklist

Search `hackuncp.config.ts` for `TBD`:

- [ ] Venue: building and room (FAQ)
- [x] Application: `apply.action` is set to the forms script's URL, so applications are open (set it back to `null` to close them)
- [ ] MLH agreement wording on the application, once MLH membership is confirmed
- [ ] Contact email (`links.email`) and sponsor contact or prospectus
- [ ] Instagram, LinkedIn, Discord
- [ ] Waitlist: deploy `apps-script/forms.gs` and set `subscribe.action` (see [Connect the forms](#connect-the-forms))
- [ ] MLH 2027 membership and badge
- [ ] Team names, roles and photos
- [ ] Confirmed 2027 sponsors and logos (the 2026 sponsors show until then)
- [ ] Overnight plan (FAQ)
- [ ] Schedule times (`schedule.days`)
- [ ] Hacker guide for 2027: tracks, prizes, team size and submission rules, judging, building, parking, food (`guide.pages`), plus the food FAQ answer
- [ ] HackUNCP Code of Conduct and Privacy Policy (the 2026 Devpost rules refer to both)

### Hosting

The site is a static export: `npm run build` writes the whole site to `out/`, which any static host can serve.

It's published on **GitHub Pages** at https://hackuncp.github.io/ from the repo `hackuncp/hackuncp.github.io`. `.github/workflows/deploy.yml`, at the top of the repo, builds this folder and publishes it on every push to `main`. In the repo, Settings → Pages → Source is set to **GitHub Actions**.

The address lives in `meta.url` in the config, and in `public/robots.txt` and `public/sitemap.xml`. `meta.googleVerification` keeps HackUNCP's Google Search Console check working.

The earlier 2025 and 2026 site is kept in [`../2025-2026/`](../2025-2026/). It isn't built or published.

The site can also run from a folder, like a project site at `https://example.github.io/hackuncp-2027/`. The workflow passes the folder name to the build as `NEXT_PUBLIC_BASE_PATH`, and `components/desk/asset.ts` adds it to every file path. Use `asset("/…")` for any new file from `public/` you reference in code.

To try a folder build locally: `NEXT_PUBLIC_BASE_PATH=/hackuncp-2027 npm run build`, then serve a folder that holds `out/` renamed to `hackuncp-2027`.

The desktop version (`/desktop/`) is published too, though nothing links to it while `compare` is `false`.
