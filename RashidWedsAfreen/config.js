// Optional parts of the invitation. Anything left empty stays hidden.
// Names, parents, date and venue wording are in index.html.
const CONFIG = {
  // What the countdown counts to. Noon is a stand-in until the lunch time is fixed.
  weddingTime: '2027-07-26T12:00:00+05:30',

  // The "Get directions" link. Replace with the venue's exact Google Maps share link.
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Khadeeja+Castle+Pokkarathara+Edappal+Malappuram',

  // People guests can call, e.g. { name: 'Rafeek', phone: '+91 98765 43210' }
  contacts: [],

  // Couple photo in portrait shape, e.g. 'photo.jpg'
  photo: '',

  // Background music, e.g. 'music.mp3'. Starts when the invitation is opened.
  music: '',

  // Firebase Realtime Database address for the wishes wall (setup in README.md),
  // e.g. 'https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app'
  wishesDb: '',
};
