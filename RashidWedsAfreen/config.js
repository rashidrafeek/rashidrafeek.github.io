// Optional parts of the invitation. Anything left empty stays hidden.
// Names, parents, date and venue wording are in index.html.
const CONFIG = {
  // What the countdown counts to. Noon is a stand-in until the lunch time is fixed.
  weddingTime: '2027-07-26T12:00:00+05:30',

  // Optional display label shown under the date, e.g. '12:00 PM – 3:00 PM IST'.
  // When set, "Add to calendar" creates a timed event instead of an all-day event.
  eventTimeLabel: '',

  // Optional ISO-8601 end time for the calendar event, e.g. '2027-07-26T15:00:00+05:30'.
  // Defaults to 3 hours after weddingTime when eventTimeLabel is set.
  weddingEndTime: '',

  // The "Get directions" link. Replace with the venue's exact Google Maps share link.
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Khadeeja+Castle+Pokkarathara+Edappal+Malappuram',

  // Optional nearby landmark shown under the venue address.
  landmark: '',

  // People guests can call, e.g. { name: 'Rafeek', phone: '+91 98765 43210' }
  contacts: [],

  // Couple photo in portrait shape, e.g. 'photo.jpg'
  photo: '',

  // Focal point for the arched couple photo so faces stay clear of the scalloped peak.
  photoPosition: '50% 20%',

  // Background music, e.g. 'music.mp3'. Starts when the invitation is opened.
  music: '',

  // Firebase Realtime Database address for the wishes wall (setup in README.md),
  // e.g. 'https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app'
  wishesDb: '',

  // Optional digits-only international WhatsApp number for a zero-backend wishes button,
  // e.g. '919876543210'
  whatsappWishes: '',
};
