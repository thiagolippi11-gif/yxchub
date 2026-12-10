// Product catalog — add/edit prices and durations here
// type: 'key' = delivers a license key from your key pool
// type: 'account' = delivers login credentials
// type: 'skin' = triggers Steam trade offer (requires steam-bot setup)

const PRODUCTS = {
  'rust-disconnect-external': {
    name: 'Rust Disconnect (External)',
    game: 'Rust',
    type: 'key',
    image: 'rust disconnect external.jpeg',
    plans: {
      day:   { label: '1 Day',   price: 5  },
      week:  { label: '1 Week',  price: 15 },
      month: { label: '1 Month', price: 30 },
    },
  },
  'rust-disconnect-internal': {
    name: 'Rust Disconnect (Internal)',
    game: 'Rust',
    type: 'key',
    image: 'rust disconnect internal.jpeg',
    plans: {
      day:   { label: '1 Day',   price: 7  },
      week:  { label: '1 Week',  price: 20 },
      month: { label: '1 Month', price: 40 },
    },
  },
  'rust-ketamine-external': {
    name: 'Rust Ketamine (External)',
    game: 'Rust',
    type: 'key',
    image: 'rust ketamine external.jpeg',
    plans: {
      day:   { label: '1 Day',   price: 8  },
      week:  { label: '1 Week',  price: 22 },
      month: { label: '1 Month', price: 45 },
    },
  },
  'mc-krypton-client': {
    name: 'MC Krypton Client',
    game: 'Minecraft',
    type: 'key',
    image: 'mc kypton client.jpeg',
    plans: {
      lifetime: { label: 'Lifetime', price: 20 },
      month:    { label: '1 Month',  price: 10 },
    },
  },
  'visual-client': {
    name: 'Visual Client',
    game: 'Minecraft',
    type: 'key',
    image: 'visual client.jpeg',
    plans: {
      lifetime: { label: 'Lifetime', price: 25 },
      month:    { label: '1 Month',  price: 12 },
    },
  },
  'khan-client': {
    name: 'Khan Client',
    game: 'Minecraft',
    type: 'key',
    image: 'khan client .jpeg',
    plans: {
      lifetime: { label: 'Lifetime', price: 20 },
      month:    { label: '1 Month',  price: 10 },
    },
  },
  'fortnite-disconnect-external': {
    name: 'Fortnite Disconnect (External)',
    game: 'Fortnite',
    type: 'key',
    image: 'fortnite disconnect external.jpeg',
    plans: {
      day:   { label: '1 Day',   price: 5  },
      week:  { label: '1 Week',  price: 15 },
      month: { label: '1 Month', price: 28 },
    },
  },
  'apex-disconnect-external': {
    name: 'Apex Disconnect (External)',
    game: 'Apex Legends',
    type: 'key',
    image: 'apex disconnect external.jpeg',
    plans: {
      day:   { label: '1 Day',   price: 5  },
      week:  { label: '1 Week',  price: 15 },
      month: { label: '1 Month', price: 28 },
    },
  },
  'wardogs-disconnect-external': {
    name: 'Wardogs Disconnect (External)',
    game: 'Wardogs',
    type: 'key',
    image: 'wardogs disconnect external.jpeg',
    plans: {
      day:   { label: '1 Day',   price: 5  },
      week:  { label: '1 Week',  price: 15 },
      month: { label: '1 Month', price: 28 },
    },
  },
  'robrun-disconnect-external': {
    name: 'Robrun Disconnect (External)',
    game: 'Robrun',
    type: 'key',
    image: 'robrun disconnect external.jpeg',
    plans: {
      day:   { label: '1 Day',   price: 5  },
      week:  { label: '1 Week',  price: 15 },
      month: { label: '1 Month', price: 25 },
    },
  },
  'arc-raiders-ketamine-external': {
    name: 'Arc Raiders Ketamine (External)',
    game: 'Arc Raiders',
    type: 'key',
    image: 'arc raiders ketamine external.jpeg',
    plans: {
      day:   { label: '1 Day',   price: 8  },
      week:  { label: '1 Week',  price: 22 },
      month: { label: '1 Month', price: 45 },
    },
  },
};

module.exports = { PRODUCTS };
