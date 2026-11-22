# Instructions for ChatGPT and Codex: Malaysia trip archive

Repository: https://github.com/JustinMars999/december-malaysia-trips
Purpose: Keep the complete history of our December 2026 Malaysia holiday, **including every place and food discussed, even if never used**.

## Starting a future planning session

For this Malaysia holiday, use this GitHub repository as the starting point every time, from any device. Open the root README and this instruction file, then read the latest dated itinerary and discussion, the budget, and the earlier documents relevant to the requested change. Start with Version 3 until a newer itinerary is recorded. The published phone map is linked in the README. Keep the planning history, reports, budgets and chat archive in this private repository. Only the travel map is public by the user's choice.

Before planning around a stop, read the [current visible map stops](https://butterworth-kl-coast-map.marssoonhongwei.chatgpt.site/api/stops). The owner and invited friends may have added places from their phones since the last report. The owner can also remove or restore places. If the live service is unavailable, use the [latest successful private snapshot](website/snapshots/current-stops.json), state its revision and that it may lag, and keep the [original 39-stop Version 3 list](website/dist/stops.json) as historical evidence. An empty live list is a valid decision. Keep older reports, catalogue entries and the seed when a stop leaves the map.

## What to do whenever the user says "save this" or "save today's trip discussion"
1. Read `README.md`, `AGENTS.md`, `location and food/catalog.csv`, the relevant plans and `CHANGELOG.md`.
2. Identify new places, dishes, restaurants, attractions, hotels, routes, dates, budget assumptions and user preferences. Save them to a relevant folder.
3. Add every *new* place or food to `location and food/catalog.csv`. Include city, category, original name, planned/considering/unused status, notes and a source. If already present, update the status/notes, not another duplicate. Preserve meaningful aliases.
4. Keep original wishlists unchanged as historical records. Preserve unused and rejected ideas; **never delete them just because a route changes**. Distinguish `planned`, `considering`, `researched-unused`, `unverified`, and `superseded`.
5. Keep Version 1, Version 2 and older itinerary revisions in `plans/` and `plans/archive/`. Create a dated new version when a route changes. Never silently overwrite or relabel an old plan as the latest.
6. Write short, clear day-by-day plans, with times marked MYT. Keep the independent Ipoh and Taiping days visible, and **preserve Taiping pasar breakfast and local food**.
7. Save budgets in `budgets/` with group size, hotel-room count, car assumptions, currency, 10% buffer and whether a figure is an estimate or confirmed cost. Personal Gundam shopping is separate.
8. Save links to original reports, research references and map searches in `sources/`; distinguish verified place pins from Google Maps search links. Never invent an address, link, live price or service hour.
9. If source files are attached, preserve their text, references and a source link. When a PDF/XLSX/ZIP binary cannot be uploaded through the current GitHub connector, **explicitly report that** and keep original Library links and/or a downloadable backup. Do not claim text transcripts are identical to binary files.
10. Update `CHANGELOG.md` with date, files changed and reason. Verify every requested GitHub file by fetching it from the default branch after committing. A blob without a commit is **not** saved.

## Folder guide
- `plans/`: revised itineraries and day-by-day tables
- `plans/archive/`: older/abandoned planning texts and previous decisions
- `plans/transcripts/`: text extracted from user-supplied PDFs
- `location and food/`: complete wishlist, location catalog and researched/unused choices
- `budgets/`: editable budget links, comparisons and snapshots
- `sources/`: original file links, source references, map searches and integrity notes
- `website/snapshots/current-stops.json`: latest archived public list with its cloud revision. Read its Git history for earlier snapshots. The owner and friends the owner allows can add places through **Manage stops**.

## What to say after saving
Give the new GitHub file/commit links, a short count of what changed, and any unresolved source or file limitations. Never claim to have recovered the exact earlier 43-record / 78-record dataset unless those original records are actually available.
