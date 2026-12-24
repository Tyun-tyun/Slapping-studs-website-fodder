/* ============================================================
   data.js — all site content.

   This is the file a board member can safely edit. Every list
   below is a collection the admin console can also manage from
   the browser. Editing here changes the content everyone sees
   on first load; editing in the browser only changes that
   person's copy (see README, "How content is stored").

   Every record needs a unique "id". Nothing else is required.
   ============================================================ */

window.Studs = window.Studs || {};

window.Studs.seed = {

  /* Gold strip under the hero. Keep to four — it is a grid. */
  stats:[
    {id:"s1",k:"Season 25/26 · 5th div. north",v:"Champions",n:"Striking Stallions"},
    {id:"s2",k:"Season 25/26 · 6th div. north",v:"2nd place",n:"Slapping Studs 1"},
    {id:"s3",k:"On the ice since",v:"1982",n:"44 seasons"},
    {id:"s4",k:"Members",v:"50+",n:"4 squads · 25% international"}
  ],

  /* status: "published" is public, "draft" is admin-only and
     shows in the feed with a DRAFT pill.

     excerpt = the teaser under the tile on the home page and in
     the feed. body = the article itself, shown on post.html; a
     blank line starts a new paragraph. Each post's picture is
     uploaded into images["news:<id>"] from the site itself.

     The bodies below are scaffolding: they restate the excerpt and
     nothing more, because the club's own wording is the only
     source we have. The board overwrites them in the console. */
  news:[
    {id:"n1",title:"End of season '25–'26",date:"22 April 2026",tag:"Season report",author:"Charlotte van Mourik",
     excerpt:"All Studs teams have shown hard work and dedication. Team 1 second in the North 6th Division, Team 2 sixth, and the Striking Stallions champions of the 5th Division North.",body:"All Studs teams have shown hard work and dedication this season.\n\nSlapping Studs 1 finished second in the North 6th Division and Slapping Studs 2 finished sixth. The Striking Stallions took the 5th Division North.\n\nFull write-up to follow from the board.",
     status:"published"},
    {id:"n2",title:"Champions of the North, 5th Division",date:"24 March 2026",tag:"Result",author:"Charlotte van Mourik",
     excerpt:"Congratulations to the Striking Stallions. The battle isn't over yet — the 5th division championship game follows in Leiden.",body:"Congratulations to the Striking Stallions, champions of the 5th Division North.\n\nThe battle is not over yet: the 5th division championship game follows in Leiden.\n\nMatch report to follow.",
     status:"published"},
    {id:"n3",title:"Night tournament sign-up is open",date:"02 March 2026",tag:"Event",author:"Off-Ice Committee",
     excerpt:"Hockey and a party, straight through the night at IJsbaan Twente. Teams of six, mixed levels, rookies encouraged.",body:"Sign-up for the night tournament is open.\n\nHockey and a party, straight through the night at IJsbaan Twente. Teams of six, mixed levels, and rookies are encouraged to enter.\n\nTimes, entry details and the sign-up form to be added here.",
     status:"published"},
    {id:"n4",title:"Two free introduction practices",date:"11 October 2025",tag:"Join us",author:"Board",
     excerpt:"Skates, stick and full gear provided. You need nothing but a pair of gloves and the willingness to fall over in front of strangers.",body:"Two free introduction practices run each year.\n\nSkates, stick and full gear are provided. You need nothing but a pair of gloves and the willingness to fall over in front of strangers.\n\nDates and how to sign up: see the join page.",
     status:"published"},
    {id:"n5",title:"Board handover 2026–27",date:"01 May 2026",tag:"Club",author:"Board",
     excerpt:"Draft announcement of next season's board. Not published yet — visible to admins only, with a DRAFT pill on the feed.",body:"Draft announcement of next season's board.\n\nNot published yet - visible to admins only, and shown in the feed with a DRAFT pill.",
     status:"draft"}
  ],

  /* kind: "home" | "away" | "" (no badge)
     team: the squad that plays it (games only) - the member area
     asks that squad for its availability; everyone else may RSVP. */
  events:[
    {id:"e1",dd:"12",mm:"Apr",title:"Championship final · 5th div.",meta:"09:00 · Leiden",kind:"away",team:"Stallions"},
    {id:"e2",dd:"18",mm:"Apr",title:"Studs 2 vs. Enschede Lions",meta:"21:15 · IJsbaan Twente",kind:"home",team:"Studs 2"},
    {id:"e3",dd:"26",mm:"Apr",title:"Night tournament",meta:"20:00 → 04:00 · IJsbaan Twente",kind:""},
    {id:"e4",dd:"09",mm:"May",title:"End-of-season BBQ",meta:"17:00 · Sportcentrum UT",kind:""},
    {id:"e5",dd:"24",mm:"Aug",title:"Kick-In · Studs stand",meta:"All day · Campus UT",kind:""}
  ],

  /* Housekeeping that never earns a news post: gear, votes, lost
     kit, carpools. "when" is a ready-made display string like the
     rest of this file's meta fields (not computed from a real
     clock) - the board updates it when the item stops being new,
     the same way it edits a news post's date. Newest first; the
     board reorders by moving entries, there's no separate sort. */
  announcements:[
    {id:"a1",tag:"Gear",text:"Order training jerseys by Friday — sign-up sheet is in the clubhouse.",when:"2 days ago"},
    {id:"a2",tag:"Vote",text:"Captain vote for next season closes Sunday night.",when:"3 days ago"},
    {id:"a3",tag:"Logistics",text:"Carpool to the Leiden final — two seats still needed.",when:"5 days ago"},
    {id:"a4",tag:"Housekeeping",text:"Return locker room keys to the equipment room after practice.",when:"6 days ago"}
  ],

  /* REAL ROSTER, taken from slappingstuds.nl/players (names,
     numbers, positions and squad are the club's own published
     data). "#0" means no number assigned yet — rendered as "—".
     Scoring figures are NOT public and are not stored here;
     the scoring table generates illustrative numbers and says so.
     pos:  Goaltender | Defence | Forward
     team: Studs 1 | Studs 2 | Stallions | Cadets            */
  players:[
    /* --- goaltenders --- */
    {id:"pl01",no:"31",name:"Sean Lokerse",pos:"Goaltender",team:"Studs 2"},
    {id:"pl02",no:"44",name:"Sylvio van Ditzhuyzen",pos:"Goaltender",team:"Stallions"},
    {id:"pl03",no:"45",name:"Branislav Javor",pos:"Goaltender",team:"Studs 1"},
    {id:"pl04",no:"48",name:"Tiemen English",pos:"Goaltender",team:"Studs 1"},

    /* --- defence --- */
    {id:"pl05",no:"2", name:"Kira Khalil",pos:"Defence",team:"Studs 2"},
    {id:"pl06",no:"7", name:"Eva Bramer",pos:"Defence",team:"Studs 1"},
    {id:"pl07",no:"10",name:"Bas Pellen",pos:"Defence",team:"Stallions"},
    {id:"pl08",no:"12",name:"Elmer Lastdrager",pos:"Defence",team:"Cadets"},
    {id:"pl09",no:"18",name:"Paul Harms",pos:"Defence",team:"Studs 2"},
    {id:"pl10",no:"19",name:"Samuel Pozdech",pos:"Defence",team:"Studs 1"},
    {id:"pl11",no:"50",name:"Casper Lastdrager",pos:"Defence",team:"Stallions"},
    {id:"pl12",no:"66",name:"Benthe Evers",pos:"Defence",team:"Studs 1"},
    {id:"pl13",no:"83",name:"Joël Harms",pos:"Defence",team:"Stallions"},
    {id:"pl14",no:"88",name:"Mark Tool",pos:"Defence",team:"Studs 2"},
    {id:"pl15",no:"96",name:"Ino Lambers",pos:"Defence",team:"Cadets"},
    {id:"pl16",no:"97",name:"Emil Gravier",pos:"Defence",team:"Studs 1"},
    {id:"pl17",no:"0", name:"Bas Bloemendal",pos:"Defence",team:"Cadets"},
    {id:"pl18",no:"0", name:"Maud van Oost",pos:"Defence",team:"Studs 2"},
    {id:"pl19",no:"0", name:"Sef Theunissen",pos:"Defence",team:"Studs 2"},
    {id:"pl20",no:"0", name:"Lieke de Rooij",pos:"Defence",team:"Studs 2"},
    {id:"pl21",no:"0", name:"Roos Heij",pos:"Defence",team:"Studs 2"},
    {id:"pl22",no:"0", name:"Meike Gellweiler",pos:"Defence",team:"Cadets"},
    {id:"pl23",no:"0", name:"Elisabeth van der Paardt",pos:"Defence",team:"Studs 2"},
    {id:"pl24",no:"0", name:"Krištof Husár",pos:"Defence",team:"Stallions"},
    {id:"pl25",no:"0", name:"Matthijs Deunk",pos:"Defence",team:"Studs 2"},
    {id:"pl26",no:"0", name:"Thomas Ryder-Hansen",pos:"Defence",team:"Studs 2"},
    {id:"pl27",no:"0", name:"Mees Visser",pos:"Defence",team:"Cadets"},
    {id:"pl28",no:"0", name:"Janine Bosma",pos:"Defence",team:"Cadets"},
    {id:"pl29",no:"0", name:"Puck Heijstek",pos:"Defence",team:"Cadets"},
    {id:"pl30",no:"0", name:"Linda Borkhuis",pos:"Defence",team:"Cadets"},
    {id:"pl31",no:"0", name:"Fenna van der Werff",pos:"Defence",team:"Studs 2"},
    {id:"pl32",no:"0", name:"Meike Blaauw",pos:"Defence",team:"Cadets"},
    {id:"pl33",no:"0", name:"Tomáš Bartošovič",pos:"Defence",team:"Stallions"},

    /* --- forwards --- */
    {id:"pl34",no:"5", name:"Zsombor Zoltan Ivanyi",pos:"Forward",team:"Cadets"},
    {id:"pl35",no:"8", name:"Luca Patty",pos:"Forward",team:"Studs 1"},
    {id:"pl36",no:"17",name:"Roxy Fokker",pos:"Forward",team:"Stallions"},
    {id:"pl37",no:"21",name:"Kenzy Sanjaya",pos:"Forward",team:"Studs 2"},
    {id:"pl38",no:"22",name:"Kim Zwart",pos:"Forward",team:"Stallions"},
    {id:"pl39",no:"24",name:"David den Boer",pos:"Forward",team:"Cadets"},
    {id:"pl40",no:"24",name:"Kylar de Boer",pos:"Forward",team:"Studs 2"},
    {id:"pl41",no:"26",name:"Iris Kouwenberg",pos:"Forward",team:"Studs 1"},
    {id:"pl42",no:"27",name:"Iris van Veldhuizen",pos:"Forward",team:"Studs 2"},
    {id:"pl43",no:"33",name:"Ruben Bralts",pos:"Forward",team:"Stallions"},
    {id:"pl44",no:"36",name:"Frank Lammers",pos:"Forward",team:"Stallions"},
    {id:"pl45",no:"40",name:"Matthias Kruit",pos:"Forward",team:"Stallions"},
    {id:"pl46",no:"44",name:"Daniel Simon",pos:"Forward",team:"Studs 1"},
    {id:"pl47",no:"46",name:"Danny van der Goot",pos:"Forward",team:"Stallions"},
    {id:"pl48",no:"52",name:"Roman Tyunkin",pos:"Forward",team:"Stallions"},
    {id:"pl49",no:"58",name:"Roselieke Kuiken",pos:"Forward",team:"Studs 2"},
    {id:"pl50",no:"61",name:"Vito Böke",pos:"Forward",team:"Stallions"},
    {id:"pl51",no:"68",name:"Charlotte van Mourik",pos:"Forward",team:"Studs 1"},
    {id:"pl52",no:"71",name:"Sean Berkenpas",pos:"Forward",team:"Studs 1"},
    {id:"pl53",no:"75",name:"Andries-Jan van der Werff",pos:"Forward",team:"Studs 2"},
    {id:"pl54",no:"77",name:"Wieland Nobel",pos:"Forward",team:"Studs 2"},
    {id:"pl55",no:"93",name:"Are Jilesen",pos:"Forward",team:"Studs 1"},
    {id:"pl56",no:"94",name:"Anthony Mammoliti",pos:"Forward",team:"Stallions"},
    {id:"pl57",no:"95",name:"Alexandru Condu",pos:"Forward",team:"Studs 1"},
    {id:"pl58",no:"99",name:"Daan Westerhof",pos:"Forward",team:"Stallions"},
    {id:"pl59",no:"0", name:"Caitlin Snijders",pos:"Forward",team:"Cadets"}
  ],

  /* Coaching staff and mascot — shown under the roster. */
  staff:[
    {id:"sf1",name:"Tony Tran-Chau",role:"Coach"},
    {id:"sf2",name:"Slappy the Stud",role:"Mascot"}
  ],

  /* outcome: "w" | "l" | "" (not played yet) */
  games:[
    {id:"g1",date:"12.04.26",team:"Stallions",fixture:"Championship final · 5th div.",venue:"Leiden",result:"09:00",outcome:""},
    {id:"g2",date:"22.03.26",team:"Stallions",fixture:"Slapping Studs — Gijs Groningen 4",venue:"IJsbaan Twente",result:"4–3 W",outcome:"w"},
    {id:"g3",date:"15.03.26",team:"Studs 1",fixture:"Enschede Lions — Slapping Studs 1",venue:"IJsbaan Twente",result:"2–5 L",outcome:"l"},
    {id:"g4",date:"08.03.26",team:"Studs 2",fixture:"Slapping Studs 2 — HELA Amsterdam",venue:"IJsbaan Twente",result:"6–2 W",outcome:"w"},
    {id:"g5",date:"01.03.26",team:"Stallions",fixture:"Leiden Blues — Slapping Studs",venue:"De Vliet, Leiden",result:"1–4 W",outcome:"w"},
    {id:"g6",date:"22.02.26",team:"Studs 1",fixture:"Slapping Studs 1 — Slapping Studs 2",venue:"IJsbaan Twente",result:"5–3 W",outcome:"w"}
  ],

  /* Past results come from js/live-games.js (tools/sync-games.js). */
  pastgames:[],


  /* Game sheets: the club publishes them per game; js/live-games.js fills the list on every page
     and game.html loads one js/sheets/<game>.js for its rows (tools/sync-games.js). Nothing is invented here. */
  gamesheets:[],
  sheetgoals:[],
  sheetpens:[],
  sheetlineup:[],

  /* Division tables: none. The leagues keep them, the club does not publish
     them, and the old draft rows (invented numbers) are gone. The page
     competitions.html shows each squad's own record from the game sheets. */
  standings:[],

  /* The week's ice, rendered on training.html (gold strip + tickets).

     Training is on Monday 20:30 - 22:30, Wednesday 21:30 - 23:00 and
     Friday 21:15 - 22:15 (1st, 3rd and 5th Friday of the month),
     for all groups.
       g1/t1 = first slot (group label, time), g2/t2 = second slot
       (leave empty when there is only one),
       len   = the line under the day,
       rule  = which weeks of the month the day runs, e.g. "1,3,5";
               empty = every week. The next dates are worked out
               from it, so nobody types them. */
  sessions:[
    {id:"ts1",day:"Monday",len:"2 hours",
     g1:"All groups",t1:"20:30 - 22:30",g2:"",t2:"",rule:""},
    {id:"ts2",day:"Wednesday",len:"1.5 hours",
     g1:"All groups",t1:"21:30 - 23:00",g2:"",t2:"",rule:""},
    {id:"ts3",day:"Friday",len:"1 hour · 1st, 3rd & 5th Friday of the month",
     g1:"All groups",t1:"21:15 - 22:15",g2:"",t2:"",rule:"1,3,5"}
  ],

  /* What to bring and what the club lends, one list. "Yes ..." in
     loan = the club lends it (ticked box); anything else = you bring
     it (empty box). */
  kit:[
    {id:"kt1",item:"Skates",loan:"Yes - sizes 37 to 48"},
    {id:"kt2",item:"Helmet with cage",loan:"Yes"},
    {id:"kt3",item:"Gloves",loan:"Yes"},
    {id:"kt4",item:"Shoulder, elbow and shin pads",loan:"Yes"},
    {id:"kt5",item:"Stick",loan:"Yes"},
    {id:"kt6",item:"Neck guard",loan:"Yes"},
    {id:"kt7",item:"Sports clothes",loan:""},
    {id:"kt8",item:"Towel and soap",loan:""},
    {id:"kt9",item:"Bottle of water",loan:""}
  ],

  /* body: a blank line starts a new paragraph; the first one is set large as
     the one-line answer. gold: the one competition that is the title. */
  comps:[
    {id:"c1",title:"Fifth division North",gold:true,body:"The Striking Stallions won it in 2025–26: the first divisional title in the club's history.\n\nThe deciding game was 3–1 down, and the Stallions came back to win it 4–3."},
    {id:"c2",title:"Sixth division North",body:"Studs 1 and Studs 2 play here, in the same division.\n\nIn 2025–26 Studs 1 finished second and Studs 2 sixth.\n\nBeing in one division means the two squads also play each other."},
    {id:"c3",title:"NSK",body:"The Dutch student championship, played over two days at the end of the season.\n\nA different student team hosts it each year, and everybody competes for the massive trophy. For the Studs it is the yearly highlight: against other student teams the levels are closer than in the league.\n\nThe latest result in the archive is fourth place for Studs 1 in Tilburg, 2022–23."},
    {id:"c4",title:"Night tournament",body:"Our own tournament at IJsbaan Twente: hockey and a party, played through the night.\n\nIt is the one competition the club hosts itself.\n\nThe 2026 edition was on 26 April, ice from 20:00 until 04:00. Its 312 photos are in the member albums."}
  ],

  /* vis: "public" | "member" | "coach"  — who may open it
     cat: "games" | "tournaments" | "promo" | "coach" — dropdown filter
     cover / photos are filled by uploading through the site;
     both hold data URLs, never file paths.                   */
  albums:[
    {id:"al1",title:"Stallions — championship night",meta:"22 March 2026 · 148 photos",vis:"member",cat:"games",cover:"",photos:[]},
    {id:"al2",title:"Night tournament '26",meta:"26 April 2026 · 312 photos",vis:"member",cat:"tournaments",cover:"",photos:[]},
    {id:"al3",title:"NSK weekend",meta:"Two days · 204 photos",vis:"member",cat:"tournaments",cover:"",photos:[]},
    {id:"al4",title:"Kick-In promo",meta:"August 2025 · 61 photos",vis:"public",cat:"promo",cover:"",photos:[]},
    {id:"al5",title:"Coach film — powerplay drills",meta:"Internal · 24 clips",vis:"coach",cat:"coach",cover:"",photos:[]},
    {id:"al6",title:"Studs 2 vs. Enschede Lions",meta:"18 April 2026 · 96 photos",vis:"member",cat:"games",cover:"",photos:[]}
  ],

  /* Real board, from slappingstuds.nl/contact: the 45th (Lustrum) Board,
     appointed 13 October 2026. Update after each AGM. */
  board:[
    {id:"b1",pid:"pl09",name:"Paul Harms",role:"Chairman · Voorzitter",email:"voorzitter@slappingstuds.nl",why:"Write to the chairman about the club as a whole: where it is heading, partnerships with the university and the rink, complaints, or anything that does not fit another role."},
    {id:"b2",pid:"pl29",name:"Puck Heijstek",role:"Secretary · Secretaris",email:"secretaris@slappingstuds.nl",why:"Write to the secretary about joining and membership: signing up, leaving the club, official letters and papers, and who to ask when you are not sure."},
    {id:"b3",pid:"pl10",name:"Samuel Pozdech",role:"Treasurer · Penningmeester",email:"penningmeester@slappingstuds.nl",why:"Write to the treasurer about money: membership fees, payments and invoices, reimbursements, and sponsorship contributions."},
    {id:"b4",pid:"pl26",name:"Thomas Ryder-Hansen",role:"Game coordinator · Wedstrijdsecretaris",email:"wedstrijdsecretaris@slappingstuds.nl",why:"Write to the game coordinator about games and fixtures: match schedules, referees, tournaments, travel, and missing a game."},
    {id:"b5",pid:"pl48",name:"Roman Tyunkin",role:"General board member · Algemeen bestuurslid",email:"bestuur@slappingstuds.nl",why:"Write to the board member at large about anything for the whole board: general questions, ideas and help with club events."}
  ],

  /* The scrolling timeline on history.html. renderTimeline() in
     js/views.js turns each row into a moment — photo + big year +
     one line of copy. The photo uploads into images["timeline:<id>"].
       yr    the punched year / label (kept short — it is set huge)
       lb    the headline for the moment
       body  one or two sentences, no more
       cap   the small caption line under it (place — date)

     PARTLY PLACEHOLDER — 1982, 2026 and "Today" are real. The
     1990s / 2000s / 2018 moments are invented structure and must
     be replaced from the club archive before launch. */
  timeline:[
    {id:"t1",yr:"1982",lb:"Founded",cap:"Enschede · February 1982",
     body:"A handful of University of Twente students — Reinout Koelemij, Bert and Andre ten Vergert, Steven Gerdingh and Ché Hsin Falkenström — start The Slapping Studs, first as part of the first-division club Enschede Lions."},
    {id:"t2",yr:"1990s",lb:"A home rink",cap:"IJsbaan Twente · Colosseum 90",
     body:"IJsbaan Twente becomes the permanent home rink. The season settles into its lasting shape: on the ice October, off it April."},
    {id:"t3",yr:"2000s",lb:"English on the ice",cap:"Enschede · mid-2000s",
     body:"International students pass a quarter of the membership. Training, game sheets and eventually this website switch to English."},
    {id:"t4",yr:"2018",lb:"Two squads",cap:"5th & 6th Division North",
     body:"Numbers outgrow one team. Studs 1 and Studs 2 enter competition separately and the ice is split into groups by level."},
    {id:"t5",yr:"2026",lb:"First title",cap:"5th Division North · March 2026",
     body:"The Striking Stallions come from 3–1 down to win the decider 4–3 — the first divisional title in the club's history."},
    {id:"t6",yr:"Today",lb:"Four squads",cap:"Studs 1 · Studs 2 · Stallions · Cadets",
     body:"50+ members, one coach, and an Off-Ice Committee that keeps the calendar full when the rink is closed."}
  ],

  /* The history chapters. history.html builds one chapter per row
     (photo beside or above the text) plus the chapter rail, and
     re-renders whenever the admin edits this collection.
       yr      the year or date set large, also the rail label
       nav     the rail's short name
       kicker  a plain date line kept for the admin list only (not shown)
       h       "\n" becomes a line break in the heading (max two lines)
       lead    an optional larger opening line, set before the body
       body    a blank line starts a new paragraph
       quote   an optional pull quote
       cap     the caption: say what the photo SHOWS, never pass a
               found picture off as the club's own
       img     default picture (assets/...); an upload into
               images["chapter:<id>:0"] replaces it
       credit  photographer / licence, printed on the photo's corner
       creditUrl  link for the credit (licence or source page)
       shots   "0" = no photo, "1" = one photo
       media   "side" (beside the text) or "wide" (full width above)
       (the whole text of c6-c10 is DUMMY and their pictures are stand-ins, re-used from other chapters,
        so the layout can be judged; replace both before launch)
       gold    true for the one chapter that is the title

     PARTLY PLACEHOLDER — the founding and the title are built from
     the club's own pages. The five-year chapters run 1982, 1987 ... 2022; those
     with no text of their own (1987, 1997, 2007, 2012, 2017) are marked
     placeholders. 1992, 2002 and "Every April" are
     plausible structure only and must be checked against the
     archive before launch. The 1982/1985/1964 photos are archive
     pictures of Dutch hockey and of the campus, not of the club. */
  /* bump this number whenever the chapters below are rewritten: a browser that
     saved the old chapters (an edit in the console) swaps them for these once,
     see S.load in js/core.js */
  chaptersRev:9,
  /* bump when the training times in sessions[] change: a browser that
     saved the old times takes these once, then they are the editor's again */
  sessionsRev:5,
  /* Each chapter is read as up to three pages that follow one another in the same place
     (history.html): lead, then body, then quote. A chapter without a lead or a quote has
     fewer pages. Facts come from the club's own history pages (essays by Timo Benthem for
     1982-2007); 2007 onwards has no written history, so those chapters are short. The
     pictures are still stand-ins. Check names and dates against the archive before launch. */
  chapters:[
    {id:"c1",
     yr:"1982",
     nav:"The foundation",
     kicker:"February 1982",
     h:"Some students,\nlooking for action",
     lead:"In February 1982 five students in Enschede started an ice hockey club of their own.",
     body:"They were Reinout Koelemij, Bert and Andre ten Vergert, Steven Gerdingh and Ché Hsin Falkenström. Bert coached; Ché taught the basics on the ice.\n\nFor the first seasons the students played as part of the Enschede Lions, in the recreational league of the NIJB, against Heerenveen, Leeuwarden, Groningen and Assen. Friendlies filled the rest of the calendar: the Icehawks from Eindhoven, the Saints from Nijmegen, and Rheine, across the German border.",
     quote:"We're an association first and a team second. The results are what happens along the way.",
     stat:"5",
     statL:"founders, February 1982",
     log:"1982|Five students found the club, inside the Enschede Lions.\n1982|First league: Heerenveen, Leeuwarden, Groningen, Assen.\n1982|Friendlies against Eindhoven, Nijmegen and Rheine.",
     cap:"Ice hockey on an Amsterdam canal, January 1982. The winter the club was founded, the Netherlands played on frozen canals.",
     img:"assets/nog-veel-mensen-op-het-ijs-ijshockey.webp",
     credit:"Photo: Hans van Dijk / Anefo, CC0",
     creditUrl:"https://commons.wikimedia.org/wiki/File:Nog_veel_mensen_op_het_ijs._IJshockey_op_Amsterdamse_grachten,_Bestanddeelnr_931-9165.jpg",
     shots:"1",
     media:"side"},
    {id:"c6",
     yr:"1987",
     nav:"Own league",
     kicker:"1987–1991",
     h:"A league\nof their own",
     lead:"Five years in, the student clubs got what they had been missing: a championship and a league of their own.",
     body:"The NSK, the Dutch student championship, and the NSHL, the student league, both began in 1987. The Studs helped set up the league, together with Hooking from Eindhoven.\n\nAt home a new generation took over the ice: free skating, dry-land training through the summer, and the Bertus Workel night tournament, whose sponsor put the club in yellow shirts. Membership hovered between 19 and 26.",
     quote:"1992: ten years old, and the NSK came to Enschede.",
     stat:"19–26",
     statL:"members",
     log:"1987|The NSK and the NSHL begin; the league is set up with Hooking, Eindhoven.\n1987|The Bertus Workel night tournament, and yellow shirts from its sponsor.\n1992|Ten years old. The NSK is played in Enschede.",
     cap:"Stand-in picture: a match on the Leidseplein in Amsterdam, December 1985.",
     img:"assets/ijshockeywedstrijd-op-het-leidseplein-te-amsterdam-tussen.webp",
     credit:"Photo: Bart Molendijk / Anefo, CC0",
     creditUrl:"https://commons.wikimedia.org/wiki/File:IJshockeywedstrijd_op_het_Leidseplein_te_Amsterdam_tussen_leden_van_college_van_,_Bestanddeelnr_933-5129.jpg",
     shots:"1",
     media:"side"},
    {id:"c2",
     yr:"1992",
     nav:"Open doors",
     kicker:"1992–1996",
     h:"Open doors,\nmore skaters",
     lead:"When the university let students join sports associations, the club grew to about thirty members.",
     body:"More players brought more ambition. Training weekends took the squad to the rinks in Assen and Leeuwarden, and tournaments took it further, to the Czech Republic.\n\nThe first generation did not disappear either: in 1997 the club's first team of old-timers took the ice.",
     quote:"Assen, Leeuwarden, and then the Czech Republic.",
     stat:"30",
     statL:"members, give or take",
     log:"1992|Students may join the university's sports associations; about thirty members.\n1992|Training weekends in Assen and Leeuwarden.\n1992|Tournaments in the Czech Republic.\n1997|The first old-timers' team plays.",
     cap:"Stand-in picture: a match on the Leidseplein in Amsterdam, December 1985.",
     img:"assets/ijshockeywedstrijd-op-het-leidseplein-te-amsterdam-tussen.webp",
     credit:"Photo: Bart Molendijk / Anefo, CC0",
     creditUrl:"https://commons.wikimedia.org/wiki/File:IJshockeywedstrijd_op_het_Leidseplein_te_Amsterdam_tussen_leden_van_college_van_,_Bestanddeelnr_933-5129.jpg",
     shots:"1",
     media:"side"},
    {id:"c7",
     yr:"1997",
     nav:"New faces",
     kicker:"1997–2001",
     h:"A coach,\nand new faces",
     lead:"Marko Strijland took over as coach, and the first players from abroad joined the squad.",
     body:"The results followed. From 1998 to 2001 the Studs reached the final of the student championship four years running, and in 1999 they won it.\n\nThe summers had a destination too: training camps in Náchod, in the Czech Republic.",
     quote:"NSK champions, 1999.",
     stat:"4",
     statL:"NSK finals in a row, 1998–2001",
     log:"1997|Marko Strijland becomes coach; the first foreign players join.\n1998|The first of four NSK finals in a row.\n1999|NSK champions.\n2001|The fourth final. Camps in Náchod, Czech Republic.",
     cap:"Stand-in picture: the campus of the Technische Hogeschool Twente in 1964.",
     img:"assets/technische-hogeschool-twente-en-de-campus-interieur.webp",
     credit:"Photo: Joop van Bilsen / Anefo, CC0",
     creditUrl:"https://commons.wikimedia.org/wiki/File:Technische_Hogeschool_Twente_en_de_campus_(interieur),_Bestanddeelnr_916-7797.jpg",
     shots:"1",
     media:"side"},
    {id:"c3",
     yr:"2002",
     nav:"Fifty members",
     kicker:"2002–2006",
     h:"Fifty members,\nnot enough ice",
     lead:"About fifty members, a record, and not enough ice to go round.",
     body:"For the first time the club had to say no: with ice time short, new members were put on hold. The University of Twente stepped in with subsidies, and training moved from the Ton Menken hall to a new rink shared with other clubs.\n\nThe Enschede Lions came back to life in the same years, and in 2007 the Studs celebrated their fifth lustrum: twenty-five years.",
     quote:"Recruitment was paused: there was no ice for more.",
     stat:"50",
     statL:"members, a record",
     log:"2002|About fifty members; recruitment paused for lack of ice.\n2002|Subsidies from the University of Twente.\n2002|From the Ton Menken hall to a new, shared rink.\n2007|The fifth lustrum: twenty-five years.",
     cap:"The campus of the Technische Hogeschool Twente in 1964. The school became the University of Twente in 1986.",
     img:"assets/technische-hogeschool-twente-en-de-campus-interieur.webp",
     credit:"Photo: Joop van Bilsen / Anefo, CC0",
     creditUrl:"https://commons.wikimedia.org/wiki/File:Technische_Hogeschool_Twente_en_de_campus_(interieur),_Bestanddeelnr_916-7797.jpg",
     shots:"1",
     media:"side"},
    {id:"c8",
     yr:"2007",
     nav:"A second team",
     kicker:"2007–2011",
     h:"A second team,\nand those we miss",
     lead:"In 2010 the squad outgrew a single roster, and the club entered a second team.",
     body:"Timo Benthem played centre forward for the Studs from 1986 to 2010, longer than anyone, and was made an honorary member in 2007. He wrote down the club's first twenty-five years, the history this page is built on. He died on 18 May 2025.\n\nThe club also remembers Arie Aantjes, who died on 7 April 2007, and Mark Poeteray, who died on 8 May 2008.",
     quote:"Timo Benthem, 1966–2025. Centre forward.",
     stat:"2",
     statL:"teams, from 2010",
     log:"2007|Timo Benthem becomes an honorary member.\n2007|Arie Aantjes dies, 7 April.\n2008|Mark Poeteray dies, 8 May.\n2010|A second team enters competition.",
     cap:"Inside IJsbaan Twente with the roof lifted off: the 400-metre oval and, in its middle, the 30 by 60 metre rink. A model drawn for this page from the map.",
     img:"assets/ijsbaan-twente-inside.webp",
     credit:"Map data © OpenStreetMap contributors",
     creditUrl:"https://www.openstreetmap.org/copyright",
     shots:"1",
     media:"side"},
    {id:"c9",
     yr:"2012",
     nav:"Unwritten",
     kicker:"2012–2016",
     h:"The years\nnobody wrote down",
     lead:"Timo's history stops in 2007. From there on, the club's story lives in memory and in team photos.",
     body:"There is no written record of these seasons yet, and this chapter is the place for one. If you played in these years and have photographs, match reports or stories, the board would like to hear from you.",
     quote:"",
     stat:"19",
     statL:"seasons still to be written",
     log:"2007|The written history stops.\n2026|This chapter waits for photographs and stories.",
     cap:"Stand-in picture: ice hockey on an Amsterdam canal, January 1982.",
     img:"assets/nog-veel-mensen-op-het-ijs-ijshockey.webp",
     credit:"Photo: Hans van Dijk / Anefo, CC0",
     creditUrl:"https://commons.wikimedia.org/wiki/File:Nog_veel_mensen_op_het_ijs._IJshockey_op_Amsterdamse_grachten,_Bestanddeelnr_931-9165.jpg",
     shots:"1",
     media:"side"},
    {id:"c10",
     yr:"2017",
     nav:"Forty players",
     kicker:"2017–2021",
     h:"Forty players,\none coach",
     lead:"In 2018 the club counted about forty players, one coach and two goalkeepers.",
     body:"Tony Tran-Chau had been coaching the Studs since 1994, and Elmer Lastdrager had been playing since 2005. The first team finished last in the student league that season: most of its players had just graduated, the oldest problem a student club has.\n\nThe second team played in the 5th division, known inside the club as the beer competition.",
     quote:"The 5th division: the beer competition.",
     stat:"40",
     statL:"players, one coach, two goalkeepers",
     log:"2018|About forty players, one coach, two goalkeepers.\n2018|The first team finishes last in the student league.\n2018|The second team plays in the 5th division.",
     cap:"Stand-in picture: the squad, season 2025–26.",
     img:"assets/photos/hero-squad-2026.jpg",
     shots:"1",
     media:"side"},
    {id:"c4",
     yr:"2022",
     nav:"The title",
     kicker:"March 2026",
     gold:true,
     h:"Down 3–1\nafter two periods",
     lead:"The first divisional title in the club's history, won in the last twenty minutes of the last game.",
     body:"The Striking Stallions went into the last period of the deciding game 3–1 down and won it 4–3, taking the 5th division North in 2025/26. Studs 1 finished second and Studs 2 sixth.\n\nThe club now has about 59 players in four squads, Studs 1, Studs 2, the Stallions and the Cadets, and trains on Monday, Wednesday and Friday at IJsbaan Twente.",
     quote:"Four squads, one rink, 59 players.",
     stat:"4–3",
     statL:"the decider, 2025/26",
     log:"2026|The Striking Stallions win the 5th division North.\n2026|Studs 1 second, Studs 2 sixth.\n2026|About 59 players in four squads.",
     cap:"IJsbaan Twente in Enschede, the club's home rink, with its car parks, ponds and woods. A model drawn for this page from the map.",
     img:"assets/ijsbaan-twente-model.webp",
     credit:"Map data © OpenStreetMap contributors",
     creditUrl:"https://www.openstreetmap.org/copyright",
     shots:"1",
     media:"side"},
    {id:"c5",
     yr:"Today",
     nav:"Traditions",
     kicker:"Off-ice",
     h:"What happens\nwhen the rink shuts",
     lead:"The ice goes out in April and the club does not.",
     body:"Night tournaments, the yearly sailing trip, camps in the Czech Republic, ski days in Bottrop, and inline and soap hockey fill the months without ice.\n\nThe club has a mascot, too: Slappy.",
     quote:"The hockey is the excuse; the group is the point.",
     stat:"",
     statL:"",
     log:"",
     cap:"",
     shots:"0",
     media:"side"}
  ],

  /* "when" is read as "<number> / <priority>": the number leads
     the row and the priority sits under the name, so keep the
     slash. Each item's photograph lives in images["gear:<id>"]. */
  gear:[
    {id:"ge1",when:"01 / buy first",title:"Skates",body:"The one thing you shouldn't borrow for long. Fit matters more than price; go a full size below your shoe."},
    {id:"ge2",when:"02 / buy first",title:"Helmet + cage",body:"Full cage or visor. Non-negotiable at every level of Dutch competition."},
    {id:"ge3",when:"03 / buy second",title:"Gloves",body:"Protect the hands and let you actually feel the stick. Cheap ones are stiff and you'll hate them."},
    {id:"ge4",when:"04 / buy second",title:"Shoulder & elbow",body:"Boards are hard and so is ice. Shoulder pads, elbow pads, shin guards, hockey pants."},
    {id:"ge5",when:"05 / borrow",title:"Stick",body:"Left or right, flex and curve — borrow until you know what you like. Sticks break."},
    {id:"ge6",when:"06 / rink",title:"Neck guard",body:"Required for students in Dutch competition. Cheap, and worth it."}
  ],

  rules:[
    {id:"r1",n:"01",title:"Offside",body:"The puck crosses the blue line into the attacking zone before you do. Not the other way round."},
    {id:"r2",n:"02",title:"Icing",body:"Shooting the puck from your own half all the way past the opponent's goal line without anyone touching it. Play restarts in your own zone — you gained nothing."},
    {id:"r3",n:"03",title:"Penalties",body:"Two minutes in the box for tripping, hooking, slashing, high sticking. Your team plays a man short and it usually costs a goal."},
    {id:"r4",n:"04",title:"No body checking",body:"In the lower Dutch divisions the game is non-checking. Position and stick work, not shoulders."},
    {id:"r5",n:"05",title:"Changing on the fly",body:"Substitutions happen while play continues. Come off short, come off tired, don't wait for a whistle."},
    {id:"r6",n:"06",title:"Faceoffs",body:"Every stoppage restarts with a faceoff at one of nine dots. Where the dot is depends on what stopped play."}
  ],

  steps:[
    {id:"st1",n:"Step 1",title:"Sign up for an intro practice",body:"Two free introduction practices run each year, usually early in the season. Skates, stick, helmet and full protective gear are provided at the rink — bring nothing but sports clothes."},
    {id:"st2",n:"Step 2",title:"Come to a regular training",body:"Liked it? Join a normal training hour any time during the season. The board puts you in the group that fits your level."},
    {id:"st3",n:"Step 3",title:"Get your Campus Card",body:"We're subsidised by the university, so all members need a UT Campus Card. Not a UT or Saxion student? Still possible — the card costs more."},
    {id:"st4",n:"Step 4",title:"Get your own gear",body:"Once you're staying, you'll want your own skates and protection. We'll tell you what to buy first, what to buy second, and what to borrow for another season."}
  ],

  /* The season archive is counted from pastgames + games in views.js. */
  archive:[],


  /* ---------------- member area (account.html) -----------------
     SAMPLE DATA for the three demo accounts in js/auth.js (u1 the
     member, u2 the coach, u3 the admin). Everything here is made up
     to show the screens and must come from the club's own records
     on the real site: the travel signups, the member points and the
     replies. "who" is an account id; "ev" is an id in events[].
     Dates are ISO (YYYY-MM-DD) because the screens compute with
     them; the demo "today" is set in js/account.js. */

  /* One row per account: what the member set on their profile.
     avatar = traits for js/avatar.js; empty keys fall back to the
     generated face. photo: "yes" | "no". */
  profiles:[
    {id:"u1",shirt:"M",emergency:"",photo:"yes",avatar:{}},
    {id:"u2",shirt:"L",emergency:"Marieke Bakker (partner)",photo:"yes",avatar:{}},
    {id:"u3",shirt:"S",emergency:"",photo:"no",avatar:{}}
  ],

  /* Training replies. status: "in" | "out". No row = no reply yet. */
  rsvps:[
    {id:"rv2",who:"u1",date:"2026-04-13",status:"in"},
    {id:"rv3",who:"u3",date:"2026-04-08",status:"out"}
  ],

  /* Game and club-event replies. status: "yes" | "no" | "maybe". */
  avail:[
    {id:"av1",who:"u1",ev:"e3",status:"yes"},
    {id:"av2",who:"u3",ev:"e2",status:"maybe"}
  ],

  /* Who is travelling to an away game. One row per person per game.
     name is shown to everyone; who is the account id when the person
     has one. going: "yes" | "no". how: "van" (the club van, nine
     places including the driver) or "car" (their own car). drive:
     "yes" when they can drive the van or a car. */
  travel:[
    {id:"tr0",ev:"e1",who:"u2",name:"Joris Bakker",going:"yes",how:"van",drive:"yes"},
    {id:"tr1",ev:"e1",who:"",name:"Luca Patty",going:"yes",how:"van",drive:"no"},
    {id:"tr2",ev:"e1",who:"",name:"Eva Bramer",going:"yes",how:"van",drive:"yes"},
    {id:"tr3",ev:"e1",who:"",name:"Daniel Simon",going:"yes",how:"van",drive:"no"},
    {id:"tr4",ev:"e1",who:"",name:"Iris Kouwenberg",going:"yes",how:"van",drive:"no"},
    {id:"tr5",ev:"e1",who:"",name:"Branislav Javor",going:"yes",how:"van",drive:"no"},
    {id:"tr6",ev:"e1",who:"",name:"Kim Zwart",going:"yes",how:"car",drive:"yes"},
    {id:"tr7",ev:"e1",who:"",name:"Charlotte van Mourik",going:"yes",how:"car",drive:"yes"}
  ],

  /* Member points: one row per account. value runs from 0 up to the
     maximum in pointsrule. Only the board and coaches change them. */
  points:[
    {id:"pt1",who:"u1",value:"3"},
    {id:"pt2",who:"u2",value:"6"},
    {id:"pt3",who:"u3",value:"8"},
    {id:"pt4",who:"u4",value:"5"}
  ],

  /* One row. need = points a member should have; max = the top of the
     scale. Both are changed in the admin console. */
  pointsrule:[
    {id:"pr1",need:"4",max:"10"}
  ],

  /* Overrides for inline-edited text blocks, keyed by data-ed. */
  copy:{},

  /* Uploaded images, keyed by slot name (hero, news:n1, player:pl01…).
     Values are data URLs written by the in-browser uploader. */
  images:{}
};
