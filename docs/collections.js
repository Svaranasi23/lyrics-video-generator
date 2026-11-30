// The collections on the home page. One Google Sheet (same template) per collection.
// To add one: copy the template Sheet, publish it to the web, add an entry here, and push this file once.
//   slug   - used in the web address (player.html?c=slug); letters, numbers and dashes
//   title  - shown on the home page; native - the name in its own script (optional)
//   names  - the name in each language: te, dev, en. The page header follows the language dropdown.
//   part   - what one song is called in the list heading (e.g. "Ashtapadi")
//   pubId  - the long id from the Publish-to-web link (after /d/e/, before /pub). Leave "" to be asked on each device.
//   gids   - the tab ids of that Sheet's four tabs (from the tab addresses, #gid=...)
window.COLLECTIONS = [
  {
    slug: "jayadeva-ashtapadi",
    title: "Jayadeva Ashtapadi",
    native: "జయదేవ అష్టపది",
    names: { te: "జయదేవ అష్టపది", dev: "जयदेव अष्टपदी", en: "Jayadeva Ashtapadi" },
    part: "Ashtapadi",
    blurb: "The 24 Ashtapadis from Jayadeva's Gita Govindam",
    pubId: "2PACX-1vQlQR-cUihBNeOPL8TshhHIN3TyCqTjd43hEY8LmzDnIb7KG3GNHMNIZrPpLm6jqrEdf_XN39HuEze6",
    gids: { songs: 1233158892, verses: 1471833179, lines: 924686161, videos: 1420763163 },
  },
  {
    slug: "traditional-songs",
    title: "Lalitha Sangeetham",
    native: "లలిత సంగీతం",
    names: { te: "లలిత సంగీతం", en: "Lalitha Sangeetham" },
    part: "",
    blurb: "Aarti, mangalam and other light classical and traditional songs",
    pubId: "2PACX-1vTfg4reBO2qx4W88TLbMnK8Ve9h08ya3hEkNJHRU1BBx1qXImEcJelCgCNnluMJxlmynYZr6GIBqJuq",
    gids: { songs: 1233158892, lines: 924686161, videos: 1420763163 },  // no Verses tab: not needed for these songs
  },
  {
    slug: "annamayya-songs",
    title: "Annamayya Songs",
    native: "అన్నమయ్య కీర్తనలు",
    names: { te: "అన్నమయ్య కీర్తనలు", en: "Annamayya Songs" },
    part: "",
    blurb: "Keertanas of Tallapaka Annamacharya",
    pubId: "2PACX-1vSw7C5nJptbrY5r9HBaXRgiGGF85BRLCbrahxCoH5_oE74wA-8L4dcXXwcfozrInZ0IhT8uutpgTjfZ",
    gids: { songs: 1233158892, verses: 1471833179, lines: 924686161, videos: 1420763163 },
  },
  {
    slug: "harathi-songs",
    title: "Harathi Songs",
    native: "హారతి పాటలు",
    names: { te: "హారతి పాటలు", en: "Harathi Songs" },
    part: "",
    blurb: "Harathi songs",
    pubId: "2PACX-1vQ7vbfj-CiVhBuqNCyqnGqrXFUXVP8Ph-_IZ7xxVV0YEj7ysGNC8Ahw1uqxklGAAz5nntgqEJsi8yZb",
    gids: { songs: 1233158892, verses: 1471833179, lines: 924686161, videos: 1420763163 },
  },
  {
    slug: "p-susheela-songs",
    title: "P Susheela - Private Songs",
    native: "పి. సుశీల ప్రైవేట్ పాటలు",
    names: { te: "పి. సుశీల ప్రైవేట్ పాటలు", en: "P Susheela - Private Songs" },
    part: "",
    blurb: "Private songs sung by P. Susheela",
    pubId: "2PACX-1vT2jKEIAVvR9EkMnPRsY5JGCk8VhfbmMx0S5GuYdLMrppYWyT3hzBYPdEcMvBi-JMFWLG-Izb1qTv47",
    gids: { songs: 1696255595, verses: 2039350772, lines: 1174008020, videos: 416369533 },
  },
  {
    slug: "s-janaki-songs",
    title: "S Janaki - Private Songs",
    native: "ఎస్. జానకి ప్రైవేట్ పాటలు",
    names: { te: "ఎస్. జానకి ప్రైవేట్ పాటలు", en: "S Janaki - Private Songs" },
    part: "",
    blurb: "Private songs sung by S. Janaki",
    pubId: "2PACX-1vTu9se5k6iK6qXdFTWULHMzj8DDPvG8ayc2pQ_DzOWxIGhy5MXyuVdHkJzvAccRZ9nu_L6XMit2-Xza",
    gids: { songs: 128475095, verses: 175792305, lines: 1446328988, videos: 1324737481 },
  },
  {
    slug: "sp-balasubrahmanyam-songs",
    title: "SP Balasubrahmanyam - Private Songs",
    native: "ఎస్.పి. బాలసుబ్రహ్మణ్యం ప్రైవేట్ పాటలు",
    names: { te: "ఎస్.పి. బాలసుబ్రహ్మణ్యం ప్రైవేట్ పాటలు", en: "SP Balasubrahmanyam - Private Songs" },
    part: "",
    blurb: "Private songs sung by S.P. Balasubrahmanyam",
    pubId: "2PACX-1vSsOpRtbr1HOkakzJqmwRC8YteRvmJBLo5E5K2yyhblNdy4TbFOZHQpB8-FwVcvDhORlLG0ixTKe3Qu",
    gids: { songs: 360075348, verses: 2047828153, lines: 1718680800, videos: 398297460 },
  },
  // Spare entry for the next collection: copy it, fill it in, and remove the two slashes at the start of each line.
  // {
  //   slug: "kirtanas",
  //   title: "Kirtanas",
  //   native: "",
  //   names: { te: "", dev: "", en: "Kirtanas" },
  //   part: "Kirtana",
  //   blurb: "",
  //   pubId: "",
  //   gids: { songs: 0, verses: 0, lines: 0, videos: 0 },
  // },
];
