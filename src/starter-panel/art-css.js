// ── Styles of the drawn parts of the panel: the house and its rooms, the cabinet, the box, the day and night colours ──
export const STARTER_ART_CSS = `
  .page { --wood:#b9773a; --woodhi:#d29453; --woodlo:#8f5626; --brass:#d9a93a; --words:#1d2330; --paper:#fffaf0; --fiche:#fffdf7; --fsub:#49505e; --tray:#ead9bf; --wallp:#cfe0ee; --stripe:rgb(255 255 255/.38);
    --soil:#5a4030; --soil2:#624535; --slab:#c98a4c; --out:#40597c; --bezel:#fff; --rt:#1c1e21; --rs:#474d56; --pat:rgb(255 255 255/.32); --ln:rgb(120 70 20/.13); --pick:#1d4fa8; --pickbg:#dde8fd; --lawn1:#6bb548; --lawn2:#5aa53a; }
  :host([ph-night]) .page { --wood:#6a4629; --woodhi:#835a36; --woodlo:#4a2f1b; --brass:#b48a35; --words:#f2f5fc; --paper:#22315f; --fiche:#22315f; --fsub:#ccd6ee; --tray:#18203f; --wallp:#1d2c5c; --stripe:rgb(255 255 255/.03);
    --soil:#3a2a22; --soil2:#463329; --slab:#a06c3a; --out:#3a5080; --bezel:#5a6f9e; --rt:#fff; --rs:#e3e9f5; --pat:rgb(255 255 255/.045); --ln:rgb(0 0 0/.2); --pick:#8fbcff; --pickbg:#243a66; --lawn1:#4b7f32; --lawn2:#3f7329; }
  main.full { padding:0; max-width:none; gap:0; }
  .txt { all:unset; cursor:pointer; font-weight:700; text-decoration:underline; text-underline-offset:3px; }
  .txt:focus-visible, .tabl:focus-visible, .see:focus-visible, .more:focus-visible, .rest:focus-visible { outline:3px solid var(--sa); outline-offset:3px; }

  /* Wallpapers */
  .w-attic { background:repeating-linear-gradient(90deg, var(--ln) 0 2px, transparent 2px 64px), #f3dfc3; } :host([ph-night]) .w-attic { background-color:#5a4335; }
  .w-upstairs, .w-mint, .w-aqua { background:radial-gradient(var(--pat) 3px, transparent 3.5px) 0 0/34px 34px, #d9e6f7; } :host([ph-night]) .w-upstairs { background-color:#32457a; }
  .w-mint { background-color:#dcefe0; } :host([ph-night]) .w-mint { background-color:#274a45; }
  .w-aqua { background-color:#d8eef3; } :host([ph-night]) .w-aqua { background-color:#234a5c; }
  .w-living, .w-peach, .w-lilac, .w-sage, .w-warm, .w-plum, .w-cool { background:repeating-linear-gradient(90deg, var(--pat) 0 22px, transparent 22px 44px), #f6e6d8; } :host([ph-night]) .w-living { background-color:#573a4c; }
  .w-peach { background-color:#fbe3d0; } :host([ph-night]) .w-peach { background-color:#573f38; }
  .w-lilac { background-color:#e6defa; } :host([ph-night]) .w-lilac { background-color:#3a2f66; }
  .w-sage { background-color:#e4ecd9; } :host([ph-night]) .w-sage { background-color:#384a3c; }
  .w-warm { background-color:#f6e9d2; } :host([ph-night]) .w-warm { background-color:#54422f; }
  .w-plum { background-color:#e9d5e2; } :host([ph-night]) .w-plum { background-color:#33203f; }
  .w-cool { background-color:#dfe7ee; } :host([ph-night]) .w-cool { background-color:#2c3950; }
  .w-kitchen { background:linear-gradient(var(--pat) 2px, transparent 2px) 0 0/46px 46px, linear-gradient(90deg, var(--pat) 2px, transparent 2px) 0 0/46px 46px, #dcefe6; } :host([ph-night]) .w-kitchen { background-color:#23514c; }
  .w-workshop { background:repeating-linear-gradient(rgb(34 56 107/.06) 0 9px, transparent 9px 30px), #f4efe4; } :host([ph-night]) .w-workshop { background-color:#344063; }
  .w-cellar { background:linear-gradient(rgb(0 0 0/.08) 2px, transparent 2px) 0 0/60px 28px, #d5d8de; } :host([ph-night]) .w-cellar { background-color:#38415a; }
  .w-out { background:linear-gradient(#8ecbfb, #d2ecff); } :host([ph-night]) .w-out { background:linear-gradient(#0d1a42, #2a3d78); }

  /* A room: its furniture along the floor, its name, what was found, its projects as tablets */
  .cell { position:relative; overflow:hidden; box-sizing:border-box; padding:18px 22px; color:var(--rt); min-width:0; }
  .cell .in { position:relative; z-index:1; }
  .art { position:absolute; inset:0; display:block; pointer-events:none; }
  .art .fl { position:absolute; left:0; right:0; bottom:0; } :host([ph-night]) .art .fl { filter:brightness(.9); }
  .art .crop { position:absolute; bottom:0; overflow:hidden; display:block; }
  .art .above { box-shadow:0 -60px #ece3d6, 0 -120px #ece3d6, 0 -180px #ece3d6, 0 -240px #ece3d6; } :host([ph-night]) .art .above { box-shadow:0 -60px #374165, 0 -120px #374165, 0 -180px #374165, 0 -240px #374165; }
  .art img { position:absolute; bottom:0; display:block; max-width:none; height:auto; aspect-ratio:1092/310; }
  .rn { display:flex; align-items:baseline; gap:10px; flex-wrap:wrap; margin:0; font-size:20px; font-weight:700; line-height:1.2; } .rn small { font-size:14px; font-weight:500; color:var(--rs); }
  .found { display:flex; flex-wrap:wrap; gap:6px; margin-top:9px; max-height:58px; overflow:hidden; }
  .found span { display:inline-flex; align-items:center; gap:5px; max-width:100%; box-sizing:border-box; padding:6px 10px; border-radius:13px; font-size:13px; font-weight:500; line-height:1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:var(--words); background:var(--paper); box-shadow:0 1px 2px rgb(10 20 50/.2); }
  .found i { flex:none; width:7px; height:7px; border-radius:50%; background:#0891b2; }
  .tabls { display:flex; gap:16px; margin-top:16px; }
  .tabl { all:unset; box-sizing:border-box; position:relative; display:block; flex:0 1 150px; min-width:0; padding:6px; border-radius:14px; background:var(--bezel); box-shadow:0 12px 20px -9px rgb(10 20 50/.5), 0 0 0 1px rgb(10 20 50/.1); }
  .cell.wide .tabl { flex-basis:230px; } button.tabl { cursor:pointer; }
  .cell .tabl.plus { flex:0 0 auto; min-width:52px; display:grid; place-items:center; font-size:16px; font-weight:700; color:var(--words); background:var(--paper); }
  .tabl .f { display:block; overflow:hidden; aspect-ratio:1/.196; border-radius:9px; background:var(--card-background-color, #fff); }
  .tabl.lg { width:100%; } .tabl.lg .f { aspect-ratio:260/168; }
  .tabl .thumb { display:block; width:100%; height:auto; }
  .noshot { display:flex; align-items:center; gap:6px; height:100%; padding:0 6px; color:var(--primary-text-color); font-size:12px; overflow:hidden; } .noshot b { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:500; }
  .mk { position:absolute; right:-7px; top:-8px; width:26px; height:26px; border-radius:50%; display:grid; place-items:center; color:#fff; background:#1d4fa8; box-shadow:0 0 0 2px #fff, 0 3px 6px rgb(0 0 0/.3); } .mk.ok { background:#2f8a4c; } .mk.off { background:#fff; color:#1d4fa8; }
  .pin { position:absolute; z-index:1; left:27%; bottom:24%; width:18px; height:18px; box-sizing:border-box; border-radius:50%; background:#0891b2; border:3px solid #fff; }
  /* Transform and opacity only: twenty halos pulse without painting the page again */
  .pin::after { content:''; position:absolute; inset:-12px; border-radius:50%; background:rgb(25 192 222/.4); z-index:-1; animation:st-pin 2.4s ease-in-out infinite; }
  .cell.wide .pin { left:66%; }
  @keyframes st-pin { 0%, 100% { transform:scale(.66); opacity:1; } 50% { transform:scale(1); opacity:.35; } }
  .plate { position:absolute; z-index:2; right:16px; top:18px; padding:7px 14px; border-radius:15px; font-size:13px; font-weight:700; line-height:1; white-space:nowrap; color:#fff; background:var(--out); box-shadow:0 0 0 2px var(--bezel); }

  /* The house in its landscape */
  .home { overflow:hidden; }
  .home .sky { position:relative; display:flex; align-items:center; justify-content:center; min-height:124px; padding:18px 24px 8px; box-sizing:border-box; text-align:center; color:#14243c; } .home.night .sky { color:#fff; }
  .home .hi h2 { margin:0; font-size:32px; line-height:1.2; font-weight:700; } .home .hi p { margin:6px 0 0; font-size:15px; }
  .home .counts-line { display:flex; flex-wrap:wrap; justify-content:center; gap:4px 18px; } .home .counts-line b { font-size:20px; }
  .see { all:unset; cursor:pointer; position:absolute; right:28px; top:14px; display:flex; flex-direction:column; align-items:center; z-index:3; }
  .bub { display:block; margin-top:4px; max-width:210px; padding:8px 14px; border-radius:16px; font-size:13px; line-height:1.3; text-align:center; color:var(--primary-text-color); background:var(--card-background-color, #fff); box-shadow:0 6px 14px -4px rgb(10 20 50/.35); } .bub b { display:block; font-size:15px; color:var(--pick); }
  .house { position:relative; width:100%; } .house .walls { position:absolute; inset:0; width:100%; height:100%; }
  .house .cell { position:absolute; }
  .more { all:unset; cursor:pointer; box-sizing:border-box; position:absolute; z-index:2; display:flex; align-items:center; gap:10px; height:48px; margin-top:-18px; padding:0 20px; border-radius:10px; font-size:15px; color:var(--words); background:var(--paper); box-shadow:0 6px 14px -4px rgb(10 20 50/.45); }
  .more svg, .rest svg { flex:none; } .more b { white-space:nowrap; } .more span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .grass { height:18px; background:repeating-linear-gradient(90deg, var(--lawn1) 0 18px, var(--lawn2) 18px 36px); }
  .yard { position:relative; } .yard .land { position:absolute; left:0; bottom:0; width:100%; height:230px; }
  .zones { position:relative; display:flex; max-width:1440px; margin:0 auto; } .zones .cell { flex:1 1 0; min-height:440px; padding:26px 32px; background:none; }
  .seam { position:absolute; left:50%; bottom:0; width:150px; height:240px; margin-left:-75px; pointer-events:none; }
  .soil { padding:0 24px 100px; color:#fff; background:radial-gradient(ellipse 26px 15px at 40px 60px, var(--soil2) 98%, transparent) 0 0/260px 230px, radial-gradient(ellipse 16px 10px at 150px 170px, var(--soil2) 98%, transparent) 0 0/260px 230px, var(--soil); }
  .dig { max-width:1120px; margin:0 auto; } .dig h2 { margin:0; padding-top:34px; font-size:26px; font-weight:700; } .dig p { margin:4px 0 18px; font-size:15px; color:#efe3d8; }
  .base { border:solid var(--out); border-width:0 14px 14px; } .level { display:flex; } .level + .level { border-top:16px solid var(--slab); } .level .cell { flex:1 1 0; min-height:392px; } .level .cell + .cell { border-left:14px solid var(--out); }

  /* The filing cabinet */
  .wood { padding:20px 18px 26px; border-radius:6px; display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:13px; background:repeating-linear-gradient(91deg, rgb(60 25 0/.07) 0 1px, transparent 1px 9px, rgb(255 230 190/.05) 9px 11px, transparent 11px 23px), linear-gradient(var(--woodhi), var(--wood)); }
  .drw { position:relative; border-radius:5px; background:#2b1809; box-shadow:inset 0 0 0 1px rgb(0 0 0/.4), inset 0 10px 14px rgb(0 0 0/.6); }
  .drw button { all:unset; box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; position:relative; width:100%; height:100%; padding:9px 9px 0; border-radius:5px; transition:transform .25s ease; background:repeating-linear-gradient(91deg, rgb(60 25 0/.07) 0 1px, transparent 1px 9px), linear-gradient(var(--woodhi), var(--wood) 70%, var(--woodlo)); box-shadow:inset 0 0 0 1px rgb(255 225 180/.28), 0 2px 3px rgb(0 0 0/.4); }
  .drw button:focus-visible { outline:3px solid var(--sa); outline-offset:2px; }
  .drw .pc { display:grid; place-items:center; height:72px; overflow:hidden; position:relative; border-radius:4px 4px 0 0; box-shadow:0 0 0 3px var(--brass); } .drw .pc img { position:absolute; top:0; height:72px; width:934px; max-width:none; }
  .drw .lb { flex:1; display:flex; align-items:center; justify-content:space-between; gap:6px; min-height:44px; box-sizing:border-box; padding:4px 10px; font-size:15px; line-height:1.2; font-weight:700; overflow-wrap:anywhere; color:var(--words); background:var(--paper); border-radius:0 0 4px 4px; box-shadow:0 0 0 3px var(--brass); } .drw small { font-size:15px; font-weight:400; }
  .drw .pull { align-self:center; width:52px; height:15px; margin:11px 0 9px; border-radius:4px 4px 26px 26px; background:linear-gradient(#ffe08a, var(--brass) 45%, #9a701a); box-shadow:0 3px 3px rgb(20 10 0/.45); }
  .drw .ins { position:absolute; inset:5px 12px auto; height:40px; display:flex; gap:2px; } .drw .ins i { flex:1; border-radius:4px 4px 0 0; background:linear-gradient(var(--c) 7px, #fff8ea 7px); }
  .drw.open { z-index:2; } .drw.open button { transform:translateY(19px) scale(1.035); box-shadow:0 14px 20px rgb(0 0 0/.5); } .drw.open .lb { color:#fff; background:#1d4fa8; }
  .desk { padding:20px 20px 0; border-radius:12px 12px 0 0; background:repeating-linear-gradient(90deg, var(--stripe) 0 26px, transparent 26px 52px), var(--wallp); } .desk.flat { padding-bottom:20px; border-radius:12px; }
  .desk .wood { margin-top:24px; padding-bottom:34px; border-radius:6px 6px 0 0; box-shadow:0 0 0 1px var(--woodlo), 0 -9px 0 -1px var(--woodhi); }
  .desk .seg, .desk .search { background:var(--card-background-color, #fff); } .desk .fp { background:var(--card-background-color, #fff); } .desk .fp[aria-pressed="true"] { color:var(--pick); background:var(--pickbg); }
  .tray { padding:0 20px 24px; border:solid var(--wood); border-width:0 14px 16px; border-radius:0 0 12px 12px; color:var(--words); background:var(--tray); box-shadow:inset 0 16px 18px -10px rgb(20 10 0/.35); }
  .tray { container-type:inline-size; } .files { display:grid; grid-template-columns:minmax(0, 1fr); gap:0 16px; } .files section { min-width:0; display:flex; flex-direction:column; } .files .fiches { flex:1; }
  @container (min-width: 500px) { .files { grid-template-columns:repeat(2, minmax(0, 1fr)); } .files .n2, .files .n3 { grid-column:span 2; } }
  @container (min-width: 740px) { .files { grid-template-columns:repeat(3, minmax(0, 1fr)); } .files .n3 { grid-column:span 3; } }
  .tray .note-line { margin:20px 0 0; font-size:14px; color:var(--fsub); }
  .gh { display:flex; align-items:center; gap:14px; flex-wrap:wrap; padding:24px 0 14px; min-height:40px; } .gh h2 { flex:1; margin:0; font-size:25px; font-weight:700; line-height:1.2; } .gh .n { font-size:14px; }
  .chk { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:7px; min-height:40px; padding:4px 14px 4px 10px; border-radius:20px; font-size:14px; font-weight:500; color:var(--pick); box-shadow:inset 0 0 0 1.5px currentColor; }
  .chk[aria-checked="true"], .chk[aria-checked="mixed"] { background:var(--pickbg); } .chk:focus-visible { outline:3px solid var(--sa); outline-offset:2px; }
  .fiches { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 220px), 1fr)); gap:20px 16px; }
  .fi { position:relative; display:flex; flex-direction:column; min-width:0; } .fi.hiddenp { opacity:.6; }
  .fi .tb { align-self:flex-start; display:flex; align-items:center; gap:7px; height:32px; max-width:100%; box-sizing:border-box; padding:0 14px 0 12px; border-radius:9px 9px 0 0; font-size:13px; font-weight:700; white-space:nowrap; background:color-mix(in srgb, var(--c) 34%, var(--card-background-color, #fff)); --mdc-icon-size:19px; }
  .fi .pp { flex:1; display:flex; flex-direction:column; gap:9px; padding:12px; border-radius:0 10px 10px 10px; background:var(--fiche); box-shadow:0 5px 12px -3px rgb(20 10 0/.4); } .fi.on .pp { box-shadow:0 0 0 3px #2563eb, 0 8px 16px -3px rgb(20 10 0/.45); }
  .fi .pv { height:178px; overflow:hidden; border-radius:6px; background:var(--primary-background-color, #e9ecef); } .fi .pv .thumb { display:block; width:100%; }
  .fi h3 { display:flex; align-items:center; gap:8px; margin:0; font-size:18px; font-weight:700; line-height:1.25; } .fi .tagline { margin:0; font-size:14px; color:var(--fsub); }
  .fi .why { display:flex; flex-wrap:wrap; gap:6px; } .fi .chip { white-space:normal; } .fi .chip.trunc { display:block; max-width:100%; box-sizing:border-box; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .chip.ok.flat { border:none; color:color-mix(in srgb, var(--success-color, #2f8a4c), var(--words) 45%); background:color-mix(in srgb, var(--success-color, #2f8a4c) 16%, transparent); }
  .ft { display:flex; align-items:center; gap:2px; margin-top:auto; } .ft .grow { flex:1; } .ft .rb { color:var(--fsub); }

  /* By room */
  .floors { border-radius:12px; overflow:hidden; border:solid var(--out); border-width:0 12px; box-shadow:var(--ha-card-box-shadow); }
  .floor { scroll-margin-top:110px; min-height:420px; padding:24px 26px 120px; border-top:16px solid var(--slab); } .floor .in { display:flex; gap:22px; align-items:flex-start; }
  .floor .who { flex:0 0 220px; min-width:0; } .floor .who .rn { font-size:25px; } .floor .who p { margin:4px 0 0; color:var(--rs); } .floor .tail { display:flex; flex-direction:column; align-items:flex-start; gap:8px; margin:14px 0; } .floor .chk { background:var(--card-background-color, #fff); }
  .bigs { flex:1; min-width:0; display:grid; grid-template-columns:repeat(auto-fill, minmax(190px, 1fr)); gap:22px; }
  .big { min-width:0; } .nb { display:inline-block; max-width:100%; box-sizing:border-box; margin-top:8px; padding:5px 11px; border-radius:12px; font-size:14px; font-weight:700; line-height:1.2; color:var(--words); background:var(--paper); }
  .big .act { display:inline-flex; vertical-align:middle; margin:6px 0 0 4px; border-radius:18px; color:var(--words); background:var(--paper); } .big .act .rb { width:32px; height:32px; color:inherit; } .big .act .btn { min-height:32px; color:inherit; }
  .rest { all:unset; cursor:pointer; box-sizing:border-box; display:flex; align-items:center; gap:12px; width:100%; padding:16px 26px; font-size:15px; font-weight:500; color:#fff; background:var(--soil); }

  /* The box, the installation */
  .pack { display:flex; flex-direction:column; align-items:center; gap:12px; text-align:center; } .pack .h2 { align-self:stretch; margin:0; text-align:start; } .pack .big-n { margin:0; font-size:19px; font-weight:700; } .pack > .sub { margin:-8px 0 0; } .pack .note { margin:0; text-align:start; } .pack .list { align-self:stretch; }
  .boxart { width:190px; max-width:100%; height:auto; overflow:visible; }
  .job { overflow:hidden; padding:0; } .job .up { position:relative; height:128px; overflow:hidden; color:var(--rt); background:linear-gradient(#8fcbfb, #d8efff); } :host([ph-night]) .job .up { background:linear-gradient(#14224a, #2a3d78); }
  .job .rk-fly { position:absolute; left:18px; bottom:14px; } .job .pct { position:absolute; right:16px; top:14px; text-align:end; font-size:14px; } .job .pct b { display:block; font-size:26px; } .job .grass { height:10px; } .job .rows { padding:12px 16px 14px; } .job .h2 { margin:0 0 4px; }

  /* What's new */
  .post { position:relative; height:90px; overflow:hidden; background:linear-gradient(#8fcbfb, #d8efff); } :host([ph-night]) .post { background:linear-gradient(#14224a, #2a3d78); } .post > img { position:absolute; right:-60px; top:0; width:1168px; height:90px; max-width:none; }
  .post .ti { position:absolute; left:16px; top:18px; display:flex; align-items:center; gap:12px; padding:6px 16px 6px 6px; border-radius:28px; color:var(--primary-text-color); background:color-mix(in srgb, var(--card-background-color, #fff) 82%, transparent); } .post h2 { margin:0; font-size:20px; font-weight:700; line-height:1.2; } .post p { margin:0; font-size:13px; }
  .just { overflow:hidden; padding:0; } .just > .grass { height:10px; } .just .bar { padding:14px 18px 0; } .just .news { padding:16px 18px 18px; }
  .quiet { position:relative; aspect-ratio:1092/310; min-height:230px; width:100%; overflow:hidden; background:linear-gradient(#8fcbfb, #d8efff); } :host([ph-night]) .quiet { background:linear-gradient(#14224a, #2a3d78); }
  .quiet > img { position:absolute; right:0; bottom:0; height:100%; width:auto; aspect-ratio:1092/310; max-width:none; } .qt { position:absolute; left:28px; top:26px; max-width:36%; color:#10213d; } :host([ph-night]) .qt { color:#fff; }
  .qt h2 { margin:0; font-size:30px; font-weight:700; line-height:1.15; } .qt p { margin:8px 0 14px; font-size:15px; line-height:1.4; } .qt .chip { background:var(--card-background-color, #fff); }
  .qh { margin:0; font-size:16px; font-weight:600; color:var(--secondary-text-color); } .parcel .show.low { height:150px; }
  .last { list-style:none; margin:0; padding:0; } .last li { display:flex; gap:10px 14px; align-items:center; padding:12px 0; } .last li + li { border-top:1px solid var(--divider-color, #e1e4e8); } .last .grow { flex:1; min-width:0; } .last .grow .sub { display:block; margin-top:4px; } .last li > .sub { white-space:nowrap; } .last .ok-line { margin:0; flex:none; }
  .news { display:grid; grid-template-columns:repeat(auto-fill, minmax(290px, 1fr)); gap:16px; }
  .parcel { min-width:0; border-radius:12px; overflow:hidden; background:var(--secondary-background-color); } .parcel .show { height:200px; overflow:hidden; padding:16px 16px 0; box-sizing:border-box; background:color-mix(in srgb, var(--c) 22%, var(--card-background-color, #fff)); } .parcel .show .thumb { display:block; width:100%; border-radius:10px 10px 0 0; box-shadow:0 6px 16px rgb(10 20 50/.25); }
  .parcel .body { padding:14px 16px; } .parcel .top { display:flex; gap:12px; align-items:center; flex-wrap:wrap; } .parcel h3, .upd h3 { margin:0; font-size:18px; font-weight:700; } .parcel p { margin:8px 0; font-size:14px; } .parcel .chip { white-space:normal; }
  .day { display:flex; align-items:baseline; gap:12px; margin:10px 0 0; font-size:20px; font-weight:700; } .day small { font-size:14px; font-weight:400; color:var(--secondary-text-color); }
  .upd { display:flex; gap:18px; align-items:flex-start; } .upd .tabl { flex:none; width:230px; } .upd .tabl .f { aspect-ratio:218/112; } .upd .grow { flex:1; min-width:0; } .upd .line { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }

  /* The dashboard on its wall tablet */
  .dbar { padding:18px 32px; display:flex; align-items:center; gap:12px 16px; flex-wrap:wrap; } .dbar .grow { flex:1; }
  .hang { position:relative; overflow:hidden; padding:34px 24px 110px; color:var(--rt); border-top:12px solid var(--slab); min-height:560px; }
  .pad { position:relative; z-index:1; max-width:1010px; margin:0 auto; padding:16px; box-sizing:border-box; border-radius:28px; background:#22324a; box-shadow:0 30px 50px -20px rgb(10 20 50/.6), 0 0 0 2px rgb(255 255 255/.12); } :host([ph-night]) .pad { background:#0c1220; }
  .screen { border-radius:16px; overflow:hidden; color:var(--primary-text-color); background:var(--primary-background-color, #e9ecef); }
  .views { display:flex; align-items:center; gap:4px; padding:0 14px; overflow-x:auto; scrollbar-width:none; background:var(--card-background-color, #fff); border-bottom:1px solid var(--divider-color, #dfe3e8); } .views b { margin-inline-end:14px; font-size:18px; }
  .vt { all:unset; cursor:pointer; display:flex; align-items:center; gap:7px; height:54px; padding:0 12px; white-space:nowrap; font-size:14px; font-weight:500; --mdc-icon-size:20px; } .vt[aria-pressed="true"] { color:var(--pick); box-shadow:inset 0 -3px 0 var(--pick); } .vt:focus-visible { outline:2px solid var(--sa); outline-offset:-3px; }
  .kept { display:flex; align-items:center; justify-content:flex-end; gap:8px; flex-wrap:wrap; padding:10px 18px 0; }
  .masonry { columns:3 240px; column-gap:16px; padding:14px 18px 6px; } .masonry figure { break-inside:avoid; margin:0 0 16px; }
  .said { position:relative; z-index:1; width:fit-content; margin:20px auto 0; padding:9px 18px; border-radius:18px; font-size:14px; font-weight:500; text-align:center; color:var(--words); background:var(--paper); box-shadow:0 4px 10px -4px rgb(10 20 50/.45); }

  /* Settings: the house, the rooms */
  .hint { margin:-6px 0 14px; font-size:14px; color:var(--secondary-text-color); }
  .houses { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:14px; }
  .hs { position:relative; display:block; cursor:pointer; border-radius:14px; overflow:hidden; background:var(--secondary-background-color); box-shadow:0 0 0 1px var(--divider-color, #dfe3e8); font-size:14px; font-weight:500; } .hs input { position:absolute; opacity:0; } .hs:has(input:checked) { box-shadow:0 0 0 3px #2563eb; font-weight:700; } .hs:has(input:focus-visible) { outline:3px solid var(--sa); outline-offset:4px; }
  .hs .cap { display:flex; align-items:center; justify-content:space-between; gap:6px; min-height:44px; box-sizing:border-box; padding:8px 12px; line-height:1.2; } .hs .cap svg { display:none; flex:none; color:var(--pick); } .hs:has(input:checked) .cap svg { display:block; }
  .mini-house { display:block; position:relative; aspect-ratio:1.22; overflow:hidden; } .mini-house > span { position:absolute; left:0; right:0; bottom:0; } .mini-house .walls { position:absolute; inset:0; width:100%; height:100%; } .mini-house .mini-room { position:absolute; }
  .mini-room { display:block; position:relative; overflow:hidden; } .thumb-room { flex:none; width:124px; height:70px; border-radius:8px; overflow:hidden; } .thumb-room .mini-room { width:100%; height:100%; }
  .rz { margin:16px 0 6px; font-size:15px; font-weight:700; display:flex; flex-wrap:wrap; gap:2px 10px; align-items:baseline; } .rz small { font-size:13px; font-weight:400; color:var(--secondary-text-color); }
  .rit { margin-bottom:6px; border-radius:12px; background:var(--secondary-background-color); } .rit .picks { margin:0; padding-top:4px; } .rrow { display:flex; align-items:center; gap:12px; padding:8px 10px; } .rrow .grow { flex:1; min-width:0; } .rrow b { display:block; font-size:15px; font-weight:600; overflow-wrap:anywhere; } .rrow .thumb-room { width:96px; height:54px; } .rrow .chip { margin-inline-start:8px; }
  .rrow.off .thumb-room { filter:grayscale(1); opacity:.55; } .rrow.off b { color:var(--secondary-text-color); } .grip { display:grid; place-items:center; width:28px; height:44px; margin-inline:-6px -4px; color:var(--secondary-text-color); cursor:grab; touch-action:none; } .ud { display:flex; } .rrow .rb[disabled] { opacity:.3; }
  .lnk { all:unset; cursor:pointer; font-size:13px; color:var(--secondary-text-color); text-decoration:underline; text-underline-offset:3px; } .lnk:focus-visible { outline:2px solid var(--sa); outline-offset:3px; border-radius:4px; } .rit.drag { position:relative; z-index:3; background:var(--card-background-color, #fff); box-shadow:0 0 0 2px var(--sa), 0 10px 24px rgb(10 20 50/.3); } .rit.drag .grip { cursor:grabbing; }
  .picks { margin-bottom:12px; padding:14px; border-radius:12px; background:var(--secondary-background-color); } .picks p { margin:0 0 10px; font-weight:500; } .picks > div { display:grid; grid-template-columns:repeat(auto-fill, minmax(112px, 1fr)); gap:8px; }
  .pk { all:unset; box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; gap:6px; padding:5px; border-radius:12px; font-size:13px; font-weight:500; line-height:1.2; text-align:center; } .pk[aria-checked="true"] { box-shadow:0 0 0 2.5px #2563eb; background:var(--pickbg); } .pk:focus-visible { outline:3px solid var(--sa); }
  .pk .mini-room, .pk .auto { height:auto; aspect-ratio:120/68; border-radius:8px; } .pk .auto { display:grid; place-items:center; color:var(--sa); background:var(--card-background-color, #fff); }

  @media (max-width: 820px) {
    .wood { grid-template-columns:repeat(2, minmax(0, 1fr)); padding:16px 14px 24px; } .floor .in { flex-direction:column; } .floor .who { flex-basis:auto; } .bigs { width:100%; }
    .home .sky { flex-direction:column; gap:14px; } .see { position:static; flex-direction:row; gap:12px; } .bub { margin:0; text-align:start; }
    .upd { flex-wrap:wrap; } .upd .grow { flex-basis:100%; } .houses { grid-template-columns:repeat(2, minmax(0, 1fr)); } .cell { padding:16px; } .plate { top:14px; right:12px; }
  }
  @media (max-width: 600px) {
    .rrow { flex-wrap:wrap; gap:8px 10px; } .rrow .grow { flex:1 0 calc(100% - 140px); } .rrow .thumb-room { width:80px; height:46px; } .rrow .seg { flex:1 0 100%; box-sizing:border-box; } .rrow .seg button { flex:1 1 0; min-width:0; padding:8px 6px; text-align:center; overflow-wrap:anywhere; } .rrow .rb { width:36px; height:36px; } .rrow .ud { margin-inline-start:auto; }
    .quiet { aspect-ratio:auto; height:350px; } .quiet > img { height:210px; right:-90px; } .qt { left:20px; right:20px; top:18px; max-width:none; } .qt h2 { font-size:26px; } .last li { flex-wrap:wrap; } .last .grow { flex-basis:45%; } .last .btn { margin-inline-start:50px; }
    .desk { padding:14px 12px 0; } .tray { padding:0 10px 18px; border-width:0 8px 10px; } .soil { padding:0 12px 120px; } .base { border-width:0 8px 8px; } .floors { border-width:0 6px; } .floor { padding:18px 16px 130px; }
    .home .hi h2 { font-size:25px; } .zones .cell { padding:52px 16px 20px; min-height:420px; } .more { padding:0 12px; font-size:14px; } .hang { padding:20px 8px 28px; } .pad { padding:8px; border-radius:18px; } .dbar { padding:14px 12px; } .masonry { padding:12px 10px 2px; } .tabls { gap:12px; }
  }
  @media (prefers-reduced-motion: reduce) { .pin::after { animation:none; transform:scale(.8); } .drw button { transition:none; } }
`;
