# Rashid & Afreen: wedding invitation

A plain HTML, CSS and JavaScript page with no build step. GitHub Pages serves it at
`https://rashidrafeek.github.io/RashidWedsAfreen/` once the repository is public and GitHub Pages is
enabled on the `main` branch.

To try it locally, run `python3 -m http.server` in the repository folder and open
`http://localhost:8000/RashidWedsAfreen/`.

## Pre-launch checklist

- Make `rashidrafeek/rashidrafeek.github.io` public and enable **GitHub Pages** from the `main` branch
  so guests and link previews (WhatsApp, etc.) can reach the page and `share.jpg`.
- Replace `mapsUrl` in `config.js` with the venue's exact Google Maps shared pin.
- Set `eventTimeLabel` (and optionally `weddingEndTime` and `weddingTime`) once the lunch timing is
  finalized. Until `eventTimeLabel` or `weddingEndTime` is set, **Add to calendar** creates an
  all-day event so no placeholder time is booked.
- Add family phone numbers to `contacts` (and an optional `landmark`) in `config.js`.
- Case-variant links such as `/rashidwedsafreen/` are redirected to `/RashidWedsAfreen/` by the root
  `404.html` file while keeping query strings and hashes intact.

## Greeting a guest by name

Add `?to=` to the link: `.../RashidWedsAfreen/?to=Shameer%20and%20family` shows
"Dear Shameer and family," both on the entrance plaque and inside the invitation wording.

## Changing details

| What | Where |
| --- | --- |
| Names, parents, date and venue wording | `index.html` |
| Countdown time, display time label, calendar end time, map link, landmark, phone numbers, photo & focal point, music, wishes wall, WhatsApp wishes | `config.js` |
| Picture shown when the link is shared | `share.jpg` (1200 × 630, has the date and venue in it) |

### Optional `config.js` fields

| Key | Purpose |
| --- | --- |
| `eventTimeLabel` | Display timing shown under the date (e.g. `'12:00 PM – 3:00 PM IST'`). Enables a timed calendar event. |
| `weddingEndTime` | Optional ISO-8601 end time for calendar exports (defaults to 3 hours after `weddingTime` when `eventTimeLabel` is set). |
| `landmark` | Optional nearby landmark displayed under the venue address and included when copying the address. |
| `photoPosition` | CSS `object-position` focal point for the arched couple photo (defaults to `'50% 20%'` so faces clear the peak). |
| `whatsappWishes` | Digits-only international WhatsApp number (e.g. `'919876543210'`) to show a zero-backend "Send wishes on WhatsApp" button. |

If the date changes, update `index.html` (including the `<meta>` tags at the top),
`weddingTime` (and `weddingEndTime` if used) in `config.js`, and `share.jpg`.

## Turning on the wishes wall

For a zero-backend alternative with no spam moderation needed, set `whatsappWishes` in `config.js`.

If you prefer a public wishes wall on the page, the free Firebase plan is enough:

1. Create a project at <https://console.firebase.google.com> and add a **Realtime Database**.
2. Paste these under the database's **Rules** tab. They let guests add and read wishes, reject
   empty or whitespace-only entries, and block edits or deletions:

   ```json
   {
     "rules": {
       "wishes": {
         ".read": true,
         "$id": {
           ".write": "!data.exists() && newData.exists()",
           ".validate": "newData.hasChildren(['name', 'message', 'at'])",
           "name": { ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 60 && newData.val().matches(/.*\\S.*/)" },
           "message": { ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 500 && newData.val().matches(/.*\\S.*/)" },
           "at": { ".validate": "newData.val() === now" },
           "$other": { ".validate": false }
         }
       }
     }
   }
   ```

3. Consider enabling **Firebase App Check** to protect the database from automated spam.
4. Put the database address in `wishesDb` in `config.js`.

Anyone with the link can post, so check the wall now and then. You can delete a wish in the
Firebase console.

## Credits

Fonts are Cormorant Garamond, EB Garamond and Amiri Quran, under the licences in `fonts/`. The verse
translation is Saheeh International.
