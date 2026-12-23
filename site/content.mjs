// Everything people read on the site lives here. Edit this file, push, and Vercel rebuilds the pages.
export const DISCORD = 'https://discord.gg/XWV4sQSTh';
export const SITE = 'https://yxc.world';

// state is shown as written. Add a price and a buy link here once a pack is ready.
export const PACKS = [
  {
    id: 'game-settings',
    name: 'Game settings pack',
    state: 'In progress',
    line: 'A finished settings profile for each shooter, sorted by the hardware you own.',
    covers: ['Graphics settings for each game', 'Texture settings matched to your video memory', 'A frame cap for your monitor'],
    forWho: 'You play one or two games a lot and want them right without testing every slider.',
  },
  {
    id: 'windows-tune-up',
    name: 'Windows tune-up',
    state: 'In progress',
    line: 'The Windows settings that affect games, set in one pass with a way to undo each one.',
    covers: ['Refresh rate, power and Game Mode', 'Startup and background apps', 'Overlay and capture settings'],
    forWho: 'Every game feels worse than it should, not just one.',
  },
  {
    id: 'low-end-preset',
    name: 'Low-end preset',
    state: 'In progress',
    line: 'Stripped-back textures, shadows and effects for laptops and older graphics cards.',
    covers: ['The lowest settings that still let you spot players', 'Upscaling choices that stay readable', 'Tips for laptops with 4 GB of video memory or less'],
    forWho: 'You are fighting to hold 60 FPS.',
  },
];

const src = {
  epic: ['Epic Games support', 'https://www.epicgames.com/help/c-34254770/c-Pt_PerformanceIssues/a20197720?lang=en-US'],
  ea: ['EA Help', 'https://help.ea.com/en/articles/apex-legends/best-settings-pc'],
  arc: ['ProSettings', 'https://prosettings.net/guides/arc-raiders-settings/'],
  rust: ['Tradeit Rust guide', 'https://tradeit.gg/blog/rust-graphics-settings/'],
  blur: ['Blur Busters', 'https://www.blurbusters.com/gsync/gsync101-input-lag-tests-and-settings/14/'],
  ms: ['Microsoft support', 'https://support.microsoft.com/topic/3f006843-2c7e-4ed0-9a5e-f9389e535952'],
  hone: ['Hone', 'https://hone.gg/blog/increase-fps-in-minecraft/'],
};

export const GUIDES = [
  {
    slug: 'find-your-bottleneck', kind: 'PC setup', title: 'Find what is holding you back', short: 'Find your bottleneck',
    win: 'Know whether to blame the processor or the graphics card before you change anything.',
    lead: 'Lowering graphics settings only helps if the graphics card is the slow part. This test takes five minutes and tells you which settings are worth touching.',
    sections: [
      { h: 'Run the test', steps: [
        ['Turn on an FPS counter', 'Most games have one in their video settings. Your graphics driver has an overlay that also shows GPU usage.'],
        ['Turn off V-Sync and any frame cap', 'A cap hides the answer. You can put it back afterwards.'],
        ['Play somewhere busy and write down your FPS', 'Use a fight or a crowded area, not the menu or an empty field.'],
        ['Drop the resolution a long way and play the same spot', 'Going from 1440p to 720p is ideal. It will look bad, and that is fine for a minute.'],
        ['Compare the two numbers', 'A big jump means the graphics card was the limit. Hardly any change means it was the processor.'],
      ] },
      { h: 'If the graphics card is the limit', p: 'Turn on DLSS, FSR or XeSS, then lower shadows, volumetric lighting and effects. Resolution is your strongest lever.' },
      { h: 'If the processor is the limit', p: 'Lower view distance, object detail and crowd or physics settings. Close browsers and launchers. Lowering texture quality or resolution will do very little here.' },
    ],
    next: ['tools#bottleneck', 'Use the bottleneck finder'],
  },
  {
    slug: 'windows-settings', kind: 'PC setup', title: 'Windows settings worth changing', short: 'Windows settings',
    win: 'Check your refresh rate first. Plenty of fast monitors are still running at 60 Hz.',
    lead: 'You do not need a hundred tweaks. These are the ones that do something, and at the end, the ones to leave alone.',
    sections: [
      { h: 'Change these', steps: [
        ['Set your monitor to its full refresh rate', 'Settings, System, Display, Advanced display. Choose the highest number listed.'],
        ['Turn on Game Mode', 'Settings, Gaming, Game Mode. It is on by default, so this is mostly a check.'],
        ['Turn on optimizations for windowed games', 'Settings, System, Display, Graphics. On Windows 11 this helps DirectX 10 and 11 games that run in a window or borderless.'],
        ['Set power mode to Best performance', 'Settings, System, Power. On a laptop, plug in first. Most of them slow down on battery.'],
        ['Cut your startup apps', 'Open Task Manager, then Startup apps. Turn off launchers and updaters you do not need the moment you log in.'],
        ['Update your graphics driver', 'Get it from NVIDIA, AMD or Intel directly, not from a driver updater program.'],
        ['Check your memory speed', 'Task Manager, Performance, Memory. If the speed is well below what is printed on the box, turn on XMP or EXPO in your BIOS.'],
      ] },
      { h: 'Leave these alone', p: 'Keep your antivirus, Windows Update, Secure Boot and memory integrity on. Turning them off can win a few frames on some PCs, but it leaves the machine open, and some games now refuse to start without them.' },
    ],
    sources: [src.ms],
  },
  {
    slug: 'frame-caps-and-sync', kind: 'PC setup', title: 'Frame caps, sync and input lag', short: 'Frame caps and sync',
    win: 'With G-SYNC or FreeSync, cap at least 3 FPS below your refresh rate.',
    lead: 'A steady 141 FPS feels better than a rate that swings between 110 and 190. The right cap depends on whether your monitor can vary its refresh rate.',
    sections: [
      { h: 'If your monitor has G-SYNC or FreeSync', steps: [
        ['Turn it on in the monitor menu and the driver', 'Many monitors ship with it off, so check both places.'],
        ['Cap your FPS at least 3 below your refresh rate', 'That is 141 on a 144 Hz screen and 237 on a 240 Hz screen. It keeps you inside the range where the monitor can follow the game.'],
        ['Turn V-Sync on in the driver and off in the game', 'Together with the cap, this cleans up the last bits of tearing without the usual delay.'],
        ['Turn on NVIDIA Reflex or AMD Anti-Lag if the game has it', 'Both cut the wait between your mouse moving and the frame showing it.'],
      ] },
      { h: 'If it does not', p: 'Leave V-Sync off for shooters and accept a little tearing. Set a cap your PC can hold in a fight, so the frame rate stops jumping around.' },
    ],
    sources: [src.blur], next: ['tools#cap', 'Work out your cap'],
  },
  {
    slug: 'settings-that-cost-the-most', kind: 'PC setup', title: 'The graphics settings that cost the most', short: 'Settings that cost the most',
    win: 'Lower shadows and lighting before you touch textures.',
    lead: 'Every game names its sliders differently, but the expensive ones are nearly always the same. Work down this list and stop when the game feels right.',
    sections: [
      { h: 'Lower them in this order', table: [
        ['Ray tracing and dynamic lighting', 'Off', 'Usually the most expensive option in the menu.'],
        ['Shadows', 'Low or medium', 'Costly in fights, when you have the least room to spare.'],
        ['Volumetric fog and lighting', 'Off or low', 'Heavy, and it hides players.'],
        ['Ambient occlusion', 'Off', 'Soft contact shadows you will not miss mid-match.'],
        ['Effects', 'Low or medium', 'Explosions and smoke cause the worst dips.'],
        ['View distance', 'Medium', 'Mostly costs processor time. Lower it if the processor is your limit.'],
        ['Textures', 'As high as fits', 'Nearly free until you run out of video memory, then it stutters.'],
      ] },
      { h: 'How to tell textures are too high', p: 'Average FPS looks fine but the game hitches when you turn or enter a new area. Drop textures one step and restart the game.' },
    ],
  },
  {
    slug: 'fortnite', kind: 'Games', title: 'Fortnite FPS settings', short: 'Fortnite',
    win: 'Switch the rendering mode to Performance.',
    lead: 'Fortnite has a mode built for exactly this. Turn it on first, because it changes more than every other slider combined.',
    sections: [
      { h: 'Do this first', steps: [
        ['Set Rendering Mode to Performance', 'Settings, Video, Display. Apply it and restart the game.'],
        ['Remove the high resolution textures', 'Epic Games Launcher, Library, the three dots next to Fortnite, then Options. Untick High Resolution Textures. It frees over 14 GB.'],
        ['Turn on Show FPS', 'It sits in the video settings, so you can see what each change does.'],
      ] },
      { h: 'Settings to copy', table: [
        ['Rendering mode', 'Performance', 'Trades looks for lower processor, graphics and memory load.'],
        ['3D resolution', '100%', 'Lower it only if the graphics card is your limit.'],
        ['View distance', 'Medium', 'Players show at the same range either way. This changes scenery.'],
        ['Textures', 'Low or medium', 'Go by your video memory.'],
        ['Meshes', 'Low', 'Simpler builds are easier to read.'],
        ['V-Sync', 'Off', 'It adds delay.'],
        ['Motion blur', 'Off', 'Blur hides targets.'],
        ['Frame rate limit', 'Your refresh rate', 'Go 3 lower if you use G-SYNC or FreeSync.'],
      ] },
    ],
    sources: [src.epic],
  },
  {
    slug: 'apex-legends', kind: 'Games', title: 'Apex Legends FPS settings', short: 'Apex Legends',
    win: 'Turn off volumetric lighting and ambient occlusion, and drop the shadows.',
    lead: 'EA recommends running Apex close to its lowest settings if frame rate is what you want. Here is what to change and why.',
    sections: [
      { h: 'Settings to copy', table: [
        ['Display mode', 'Full screen', 'Use windowed if you rely on a second monitor.'],
        ['V-Sync', 'Disabled', 'Turn it on only if tearing bothers you.'],
        ['NVIDIA Reflex', 'Enabled', 'NVIDIA cards only.'],
        ['Anti-aliasing', 'None', 'Sharper, with more jagged edges.'],
        ['Texture streaming budget', 'Low or medium', 'Raise it if you have video memory to spare.'],
        ['Texture filtering', 'Bilinear', 'The lightest option.'],
        ['Ambient occlusion', 'Disabled', 'A heavy effect for very little.'],
        ['Sun shadows', 'Low', 'Set both coverage and detail.'],
        ['Spot shadows', 'Low, dynamic off', 'These hit hardest indoors.'],
        ['Volumetric lighting', 'Disabled', 'Clears up bright areas too.'],
        ['Model detail', 'Low', ''],
        ['Effects detail', 'Low', 'Fewer dips in big fights.'],
        ['Ragdolls', 'Low', ''],
      ] },
      { h: 'Field of view', p: 'EA suggests 90 to 110. Wider shows more but makes distant players smaller and costs some frames, so step down toward 90 if you are short.' },
    ],
    sources: [src.ea],
  },
  {
    slug: 'rust', kind: 'Games', title: 'Rust FPS settings', short: 'Rust',
    win: 'Start with shadows, then draw distance. Big bases punish the processor.',
    lead: 'Rust leans on the processor, especially on full servers and near large bases. That is why lowering resolution sometimes does nothing.',
    sections: [
      { h: 'Do this first', steps: [
        ['Show your frame rate', 'Press F1 and type perf 1. Type perf 0 to hide it again.'],
        ['Test near a large base', 'An empty beach tells you nothing useful.'],
        ['Lower your resolution briefly', 'If the number barely moves, the processor is your limit. Lower draw distance and object quality before anything else.'],
      ] },
      { h: 'Settings to copy', table: [
        ['Shadow quality', 'Low', 'The most expensive group in the game.'],
        ['Max shadow lights', '1', 'Matters at night and inside bases.'],
        ['Draw distance', '1500', 'Raise it if you have processor time to spare.'],
        ['Object quality', '100', 'Helps around big builds.'],
        ['Water quality and reflections', '0', ''],
        ['Tree quality', '100', ''],
        ['Grass quality', '0', ''],
        ['DLSS', 'Quality', 'RTX cards only.'],
        ['Motion blur and depth of field', 'Off', 'A clearer picture for free.'],
        ['V-Sync', 'Off', ''],
      ] },
    ],
    sources: [src.rust],
  },
  {
    slug: 'arc-raiders', kind: 'Games', title: 'ARC Raiders FPS settings', short: 'ARC Raiders',
    win: 'Set RTX Global Illumination to Static.',
    lead: 'ARC Raiders runs well for how it looks, so you can keep more switched on than usual. Two settings do most of the damage.',
    sections: [
      { h: 'Settings to copy', table: [
        ['RTX Global Illumination', 'Static', 'The dynamic options use ray tracing and cost a lot.'],
        ['Effects', 'Medium', 'The other expensive one, mostly in fights.'],
        ['Shadows', 'Medium', 'Higher gives you nothing useful in a match.'],
        ['Post processing', 'Medium', 'Low looks rough. High costs frames.'],
        ['Global illumination resolution', 'Medium', ''],
        ['View distance', 'High', 'Costs almost nothing until Epic.'],
        ['Textures', 'High', 'Lower it on cards with little video memory.'],
        ['Foliage', 'Low', 'Barely changes FPS, but makes players easier to see.'],
        ['Motion blur', 'Off', ''],
        ['V-Sync', 'Off', ''],
        ['Reflex or Anti-Lag', 'On', 'Pick the one that matches your card.'],
      ] },
      { h: 'Still short on frames?', p: 'Turn on DLSS if you have an RTX card, or FSR if you do not. Leave frame generation off in fights. It adds frames you can see but makes aiming feel later.' },
    ],
    sources: [src.arc],
  },
  {
    slug: 'minecraft', kind: 'Games', title: 'Minecraft Java FPS settings', short: 'Minecraft',
    win: 'Install Sodium and drop your render distance.',
    lead: 'Java Edition is limited by the processor on most PCs. How much world you load matters far more than how it is drawn.',
    sections: [
      { h: 'Do this first', steps: [
        ['Install Sodium', 'It is a free performance mod that rebuilds how the game draws chunks. Get it from Modrinth and run it with Fabric.'],
        ['Lower render distance', 'Going from 16 chunks to 8 cuts the world you load from 1,089 chunks to 289.'],
        ['Lower simulation distance', 'This is how far mobs, crops and redstone keep running. 5 to 8 is plenty.'],
        ['Do not hand it all your memory', '4 GB suits a normal game. Far too much causes stutter when Java cleans up.'],
      ] },
      { h: 'Settings to copy', table: [
        ['Render distance', '8 chunks', 'Raise it slowly once the game is smooth.'],
        ['Simulation distance', '5 chunks', ''],
        ['Graphics', 'Fast', ''],
        ['Smooth lighting', 'Off', ''],
        ['Clouds', 'Off', ''],
        ['Particles', 'Decreased', ''],
        ['Entity shadows', 'Off', ''],
        ['V-Sync', 'Off', ''],
      ] },
      { h: 'Before you join a server', p: 'Check its rules on mods. Sodium only changes performance and is widely accepted, but each server sets its own list.' },
    ],
    sources: [src.hone],
  },
];

export const PARTNERS = [
  {
    id: 'creators', name: 'Creators', line: 'Make videos or stream, and get paid in access.',
    terms: [['7 days', 'free access when you are approved'], ['1 day', 'added for each video that passes 2,000 views']],
    how: 'Open to streamers, YouTubers and short-form creators. Apply on Discord with a link to your channel. Tell your viewers when a video is part of the program.',
    cta: 'Apply as a creator',
  },
  {
    id: 'referrals', name: 'Referrals', line: 'Send a friend and earn when they buy.',
    terms: [['10%', 'of each completed sale, paid as YXCHUB credit']],
    how: 'Ask for your link on Discord. Credit is added once an order is complete.',
    cta: 'Get a referral link',
  },
  {
    id: 'resellers', name: 'Resellers', line: 'Sell our packs in your own shop or server.',
    terms: [['Lower prices', 'on packs you are approved to sell']],
    how: 'Tell us on Discord where you sell and what you sell now. We confirm prices before you commit to anything.',
    cta: 'Ask about reselling',
  },
  {
    id: 'giveaways', name: 'Giveaways', line: 'We run these on Discord.',
    terms: [],
    how: 'Join the server and turn on announcements to catch the next one.',
    cta: 'Join the Discord',
  },
];

export const FAQ = [
  ['Can I buy anything yet?', 'No. The first packs are still being built. The guides and tools are free and ready now.'],
  ['Will this get me banned?', 'The guides only use settings the game and Windows already give you. Rules on mods and config edits differ between games, so check them before you change files yourself.'],
  ['How many more frames will I get?', 'It depends on your PC and what is holding it back. Some people double their frame rate and some gain almost nothing. The bottleneck finder tells you which side you are likely on.'],
  ['Do you support laptops?', 'Yes. Plug in, set power mode to Best performance, and check the game is using your main graphics card and not the built-in one.'],
  ['Something got worse after a change. What now?', 'Put that one setting back and test again. If you changed several at once, use the reset button in the game’s video menu and start over, one at a time.'],
];
