// Everything people read on the site lives here. Edit this file, push, and Vercel rebuilds the pages.
export const DISCORD = 'https://discord.gg/XWV4sQSTh';
export const SITE = 'https://yxc.world';

// status: Not announced, Operational, Updating, Degraded or Offline
export const GAMES = [
  { id: 'rust', name: 'Rust', tag: 'Survival', art: 'contours', status: 'Not announced' },
  { id: 'fortnite', name: 'Fortnite', tag: 'Battle royale', art: 'storm', status: 'Not announced' },
  { id: 'apex', name: 'Apex Legends', tag: 'Battle royale', art: 'ridges', status: 'Not announced' },
  { id: 'arc-raiders', name: 'ARC Raiders', tag: 'Action', art: 'arcs', status: 'Not announced' },
  { id: 'minecraft', name: 'Minecraft', tag: 'Sandbox', art: 'blocks', status: 'Not announced' },
  { id: 'robrun', name: 'ROB RUN', tag: 'Action', art: 'corridor', status: 'Not announced' },
  { id: 'wardogs', name: 'WARDOGS', tag: 'Tactical FPS', art: 'hexes', status: 'Not announced' },
];

// Add a product like this once it is ready:
// { game: 'rust', name: 'Rust texture pack', line: 'What it does in one sentence.', price: '$10' }
export const PRODUCTS = [];

export const ACCOUNT_GAMES = [{ id: 'roblox', name: 'Roblox', tag: 'Accounts', art: 'squares' }, ...GAMES];

export const BAND = [
  ['speed', 'Game performance', 'Texture and performance tools for your favorite games.'],
  ['stack', 'Digital inventory', 'New listings as products become available.'],
  ['link', 'Community first', 'Guides, updates and support on Discord.'],
];

export const PARTNERS = [
  { id: 'resellers', name: 'Reseller program', intro: 'Sell YXCHUB products in your own shop or server.',
    facts: [['Discounted', 'Eligible software licenses'], ['Panel access', 'Planned reseller dashboard'], ['Application', 'Reviewed on Discord']],
    steps: [['Apply', 'Join Discord and ask about the reseller program.'], ['Get approved', 'We confirm eligibility and pricing before you get access.'], ['Get started', 'Panel access and license ordering open after launch.']], cta: 'Apply on Discord' },
  { id: 'referrals', name: 'Referral program', intro: 'Earn 10% of eligible completed sales in YXCHUB panel credits.',
    facts: [['10%', 'Referral credit rate'], ['Panel credits', 'How you get paid'], ['Tracked sales', 'Eligible completed orders']],
    steps: [['Get your details', 'Ask for access to the referral program on Discord.'], ['Share your link', 'Send people to the marketplace.'], ['Earn credits', 'Get 10% of eligible completed sales, under the published program terms.']], cta: 'Get a referral link' },
  { id: 'media', name: 'Media program', intro: 'Make original content for YXCHUB and share it with your audience.',
    facts: [['7 days', 'Starter license for approved creators'], ['2,000+', 'Views per qualifying video'], ['1 day', 'License reward per qualifying video']],
    steps: [['Apply as a creator', 'Streamers, YouTubers and short-form creators can apply on Discord.'], ['Start creating', 'You get a one-week starter license. Tell your viewers it was given to you.'], ['Submit your videos', 'Each video over 2,000 views can earn one more day, after review.']], cta: 'Apply as a creator' },
  { id: 'giveaways', name: 'Giveaways', intro: 'Community giveaways are announced and run on the YXCHUB Discord.', facts: [], steps: [], cta: 'Join the Discord' },
];

export const FAQ = [
  ['How can I contact support?', 'Join the official Discord server and open a ticket.'],
  ['Where can I find product instructions?', 'Open Guides or Tutorials and pick your game. Anything not published yet is marked coming soon.'],
  ['When will products and accounts be available?', 'Inventory and pricing are announced on Discord when listings are ready.'],
  ['Do you sell cheats?', 'No. Our products change textures and settings to improve performance. No aimbots, no ESP, nothing that touches anti-cheat.'],
];
