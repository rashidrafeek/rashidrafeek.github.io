# Rashid & Afreen: wedding invitation

A plain HTML, CSS and JavaScript page with no build step. GitHub Pages serves it at
`https://rashidrafeek.github.io/RashidWedsAfreen/` once it is on the `main` branch.

To try it locally, run `python3 -m http.server` in the repository folder and open
`http://localhost:8000/RashidWedsAfreen/`.

## Greeting a guest by name

Add `?to=` to the link: `.../RashidWedsAfreen/?to=Shameer%20and%20family` shows
"Dear Shameer and family," on the front.

## Changing details

| What | Where |
| --- | --- |
| Names, parents, date and venue wording | `index.html` |
| Countdown time, map link, phone numbers, photo, music, wishes wall | `config.js` |
| Picture shown when the link is shared | `share.jpg` (1200 × 630, has the date and venue in it) |

If the date or time changes, update `index.html` (including the `<meta>` tags at the top),
`weddingTime` in `config.js`, and `share.jpg`.

## Turning on the wishes wall

Wishes need somewhere to be stored. The free Firebase plan is enough.

1. Create a project at <https://console.firebase.google.com> and add a **Realtime Database**.
2. Paste these under the database's **Rules** tab. They let guests add and read wishes, but
   not edit or delete them:

   ```json
   {
     "rules": {
       "wishes": {
         ".read": true,
         "$id": {
           ".write": "!data.exists() && newData.exists()",
           ".validate": "newData.hasChildren(['name', 'message', 'at'])",
           "name": { ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 60" },
           "message": { ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 500" },
           "at": { ".validate": "newData.val() === now" },
           "$other": { ".validate": false }
         }
       }
     }
   }
   ```

3. Put the database address in `wishesDb` in `config.js`.

Anyone with the link can post, so check the wall now and then. You can delete a wish in the
Firebase console.

## Credits

Fonts are Cormorant Garamond, EB Garamond and Amiri Quran, under the licences in `fonts/`. The verse
translation is Saheeh International.
