Promise.all(["400", "500", "700"].map(w => document.fonts.load(w + " 20px Plex", "aقس")))
  .finally(() => import("./main.js"));
