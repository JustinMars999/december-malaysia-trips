# GitHub travel archive change log

## 2026-12-06, longer TRX visit and day-by-day timing

- Added suggested visit windows to the [Version 4 itinerary](plans/Version_4_Klang_and_Kuala_Lumpur_2026-12-06.md). Saturday reserves 15:45–20:15 for shopping, dinner and the optional rooftop park at The Exchange TRX. Sunday allows 90 minutes from Coalfields back to central KL. Monday allows time to collect bags and reach KL Sentral by 16:45 for the proposed 18:22 train.

## 2026-12-06, Friday departure and new Klang and KL itinerary

- Recorded the [Version 4 itinerary](plans/Version_4_Klang_and_Kuala_Lumpur_2026-12-06.md) for three nights at The Bed Bukit Bintang, Saturday in Klang and KL, Sunday in Selangor and KL, and Monday in Bukit Bintang before the evening ETS to Butterworth. It records the shared-ride option for the long midday Klang rail gap and the two provisional Friday trains.
- Updated the [archive index](README.md), [phone map guide](website/README.md) and [place catalogue](location%20and%20food/catalog.csv). The catalogue has three new attractions and the Klang railway station. Existing entries for 中国酒店 and 巴生壁畫街 now include the selected names Chong Kok Kopitiam and Klang Art Street. Earlier itineraries, budgets and the original 39-stop map remain archived.

## 2026-11-22, original Excel budget and document backup recovered

- Recovered the [editable budget workbook](budgets/3_Idiot_Travel_Budget_Comparison.xlsx) from the original ChatGPT Library attachment and verified its SHA-256 against the historical record. Updated the [file index](sources/original-files-and-integrity-2026-11-22.md#original-editable-budget) and [recovery status](TRIP_RECOVERY_STATUS.md).
- Restored the [original documents ZIP](plans/originals/Malaysia_December_2026_Original_Documents_Backup.zip) linked in the earlier chat. Verified all four documents inside against their individual copies and linked the ZIP from the earlier discussion.

## 2026-11-22, WhatsApp message and archive check

- Saved the owner and friend editing replies and the [WhatsApp message for the group](plans/discussions/2026-11-22-version-3-and-map.md#whatsapp-message-for-the-group). The root README links directly to the message.
- Recorded ICC Pudu as a phone-editor example in the [location catalogue](location%20and%20food/catalog.csv), bringing it to 129 records. Verified that the private snapshot and live site had the same 39 active stops at revision 0.

## 2026-11-22, friends can add places from their phones

- Added a **Friends** tab where the owner grants or withdraws permission using the email a friend uses for ChatGPT. Each allowed friend can add a place through the [shared editor](https://butterworth-kl-coast-map.marssoonhongwei.chatgpt.site/?manage=1).
- Recorded how to share the link in the [phone guide](website/README.md). The owner manages the guest list, removal and restoration. Public map visitors can see the places that friends add.

## 2026-11-22, phone editing and shared stop snapshots

- Added an owner sign-in to the shared map. **Manage stops** lets the owner add, remove and restore places on a phone. Friends use the same public link for directions, and a confirmed change is saved in the hosted database.
- Kept the [original 39 stop records](website/dist/stops.json) and seeded a separate [snapshot of the visible map](website/snapshots/current-stops.json) at revision 0. The [archive workflow](.github/workflows/archive-trip-stops.yml) checks daily, on a manual run and when its implementation changes on `main`. It records a new snapshot only when the public revision or visible list changes.
- Updated the [phone guide](website/README.md) and [future planning instructions](AGENTS.md) so a new session reads the live list first and can recover an earlier visible list from private Git history.

## 2026-11-22, Version 3 and the phone map

- Recovered both original illustrated 22-page PDFs and the original planning note from earlier chat attachments. Their SHA-256 values match the ones preserved in the archive. [Original files and fingerprints](sources/original-files-and-integrity-2026-11-22.md).
- Saved the editable Word report and matching 12-page PDF under `plans/Version_3/`, the timetable in `plans/`, the cost comparison in `budgets/`, and the original map/research links in `sources/`.
- Preserved the available user and assistant trip discussions in three chronological records under `plans/discussions/`, including why the group chose direct ETS, the Friday option and the requested phone GPS behavior.
- Published the [phone map](https://butterworth-kl-coast-map.marssoonhongwei.chatgpt.site/) for 39 Version 3 stops and saved its source under `website/`. Each visitor decides whether to share their own location with Maps. The source archive does not contain visitor coordinates.
- Preserved the 93 existing catalogue rows, annotated 25 with Version 3 decisions and added 35 entries for a total of 128. Recorded the GitHub-first planning preference in `AGENTS.md`.

## 2026-11-22, completed archive pass
- Confirmed private repository `JustinMars999/december-malaysia-trips` and its `main` branch.
- Created and refined permanent `AGENTS.md` instructions for future saves.
- Preserved the complete original wishlist from the user message, with the fact that the same list was pasted twice. Count: **66 distinct named entries**.
- Added **27 distinct guide-derived / earlier-plan entries**, including Taiping pasar food stops, two separate Green House venues, food and hotel options not in the core route. Searchable catalogue now **93 rows**, counting aliases as their own archive records.
- Saved the main revised itineraries for Version 1 (coast first) and Version 2 (city first), plus the separate Ipoh and Taiping day timetables.
- Saved full **22-page PDF text transcriptions** for both reports, including text photo credits, reference notes and map labels. Original photo-rich PDFs remain linked from ChatGPT Library.
- Saved detailed 5-day budget comparisons and the original XLSX values as text; original spreadsheet remains linked and editable in Library.
- Preserved the earlier, superseded planning summary **without overwriting it**.
- Indexed **47** researched source URLs, **10** daily route links and **17** place-search links from the report PDFs.
- Recorded original file SHA-256 fingerprints and described the binary-upload limitation honestly.
- Updated main `README.md` and location folder instructions to make the archive easy to navigate.

## Earlier setup, 2026-11-22
- Created the initial archive instructions, location and food folder, recovery notes and first README.
- Original reports had not yet been found or committed at that point. The completed archive pass above supersedes that status.
