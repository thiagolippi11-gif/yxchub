// Edit names, descriptions, prices, status and guides here. Null means unpublished.
const DISCORD = "https://discord.gg/XWV4sQSTh";
const GAMES = [
  {
    "id": "rust",
    "name": "Rust",
    "count": 3,
    "tag": "SURVIVAL",
    "symbol": "R",
    "tone": "rust",
    "image": "assets/products/rust-1.webp"
  },
  {
    "id": "robrun",
    "name": "ROB RUN",
    "count": 1,
    "tag": "ACTION",
    "symbol": "RR",
    "tone": "robrun",
    "image": "assets/products/robrun-1.webp"
  },
  {
    "id": "fortnite",
    "name": "Fortnite",
    "count": 1,
    "tag": "BATTLE ROYALE",
    "symbol": "F",
    "tone": "fortnite",
    "image": "assets/products/fortnite-1.webp"
  },
  {
    "id": "wardogs",
    "name": "WARDOGS",
    "count": 1,
    "tag": "TACTICAL FPS",
    "symbol": "W",
    "tone": "wardogs",
    "image": "assets/products/wardogs-1.webp"
  },
  {
    "id": "apex",
    "name": "Apex Legends",
    "count": 1,
    "tag": "BATTLE ROYALE",
    "symbol": "A",
    "tone": "apex",
    "image": "assets/products/apex-1.webp"
  },
  {
    "id": "arc-raiders",
    "name": "ARC Raiders",
    "count": 1,
    "tag": "ACTION",
    "symbol": "ARC",
    "tone": "arc-raiders",
    "image": "assets/products/arc-raiders-1.webp"
  },
  {
    "id": "minecraft",
    "name": "Minecraft",
    "count": 3,
    "tag": "SANDBOX",
    "symbol": "M",
    "tone": "minecraft",
    "image": "assets/products/minecraft-1.webp"
  }
];
const PRODUCTS = [
  {
    "id": "product-1",
    "game": "rust",
    "name": "Disconnect External",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/rust-1.webp",
    "guide": null,
    "video": null
  },
  {
    "id": "product-2",
    "game": "rust",
    "name": "Disconnect Internal",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/rust-2.webp",
    "guide": null,
    "video": null
  },
  {
    "id": "product-3",
    "game": "rust",
    "name": "Ketamine External",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/rust-3.webp",
    "guide": null,
    "video": null
  },
  {
    "id": "product-1",
    "game": "robrun",
    "name": "Disconnect External",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/robrun-1.webp",
    "guide": null,
    "video": null
  },
  {
    "id": "product-1",
    "game": "fortnite",
    "name": "Disconnect External",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/fortnite-1.webp",
    "guide": null,
    "video": null
  },
  {
    "id": "product-1",
    "game": "wardogs",
    "name": "Disconnect External",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/wardogs-1.webp",
    "guide": null,
    "video": null
  },
  {
    "id": "product-1",
    "game": "apex",
    "name": "Disconnect External",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/apex-1.webp",
    "guide": null,
    "video": null
  },
  {
    "id": "product-1",
    "game": "arc-raiders",
    "name": "Ketamine External",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/arc-raiders-1.webp",
    "guide": null,
    "video": null
  },
  {
    "id": "product-1",
    "game": "minecraft",
    "name": "Khan Client",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/minecraft-1.webp",
    "guide": null,
    "video": null
  },
  {
    "id": "product-2",
    "game": "minecraft",
    "name": "Krypton Client",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/minecraft-2.webp",
    "guide": null,
    "video": null
  },
  {
    "id": "product-3",
    "game": "minecraft",
    "name": "Visual Client",
    "description": "Product details to be announced.",
    "price": null,
    "status": "Not announced",
    "features": [],
    "image": "assets/products/minecraft-3.webp",
    "guide": null,
    "video": null
  }
];
const ACCOUNT_GAMES = [{id:"roblox",name:"Roblox",symbol:"RB",tag:"ACCOUNTS",tone:"roblox"}, ...GAMES.map(({image,...g})=>g)];
const ACCOUNTS = []; // {id,game,name,price,description,image}
const STATUS_OPTIONS = ["Not announced","Operational","Updating","Degraded","Offline"];
const MEDIA = {starter:"7 days",reward:"1 day",views:2000};
