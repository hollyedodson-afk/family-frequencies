// Native shared-Studio templates; FF owns this material, not an editor fork.
// Source palette: brand/tokens.css. Logos and poster are copied verbatim by the preparer.
// Historic sample facts are deliberately labelled on the canvas as well as the template card.
(function () {
  const NAVY = '#1A2B40', CREAM = '#FAF0E0', GOLD = '#F0B840', ROSE = '#E88070';
  const FONT = 'Barlow Condensed';
  const base = { originX: 'left', originY: 'top' };
  const rect = (name, x, y, width, height, fill, radius = 0) => ({
    type: 'Rect', hagName: name, ...base, left: x, top: y, width, height,
    fill, rx: radius, ry: radius, strokeWidth: 0, hagLocked: true,
  });
  const text = (name, value, x, y, width, fontSize, options = {}) => ({
    type: 'Textbox', hagName: name, ...base, left: x, top: y, width,
    text: value, fontFamily: FONT, fontSize, fontWeight: 600,
    fill: CREAM, lineHeight: 1.05, textAlign: 'left', ...options,
  });
  const image = (name, src, naturalWidth, naturalHeight, x, y, width, height) => {
    const scale = Math.min(width / naturalWidth, height / naturalHeight);
    return { type: 'Image', hagName: name, ...base, src,
      width: naturalWidth, height: naturalHeight, scaleX: scale, scaleY: scale,
      left: x + (width - naturalWidth * scale) / 2,
      top: y + (height - naturalHeight * scale) / 2 };
  };
  const logo = (y) => image('FF logo', 'assets/wordmarks/ff-lockup-white.svg', 508.49591064453125, 186, 72, y, 300, 110);
  const poster = (y, height) => [
    rect('Poster shadow', 76, y + 12, 952, height, GOLD, 12),
    rect('Poster frame', 64, y, 952, height, CREAM, 12),
    image('Original Daylight Disco artwork', 'assets/event-art/daylight-disco-reference.png', 2048, 1478, 88, y + 24, 904, height - 48),
  ];
  const note = 'Historic draft example · 4 July 2026. Change every event fact and the artwork before using for another event. Entry wording is editable; never assume walk-in for ticketed events.';


  // ---- Daylight Disco post designs (rebuilt from the Claude Design HTML) ----
  // Event palette from those posts. Sky blue, orange and black are not in brand/tokens.css.
  const SKY = '#00B2F5', ORANGE = '#F07800', INK = '#111111', WHITE = '#FFFFFF', SAND = '#B89A5E';
  const wash = (a) => `rgba(255,255,255,${a})`;
  // CSS to Fabric text: pass the CSS box top, CSS line-height ratio and letter-spacing (1/1000 em).
  // Fabric puts the first line's cap top 0.17em below the box top whatever the line height, so shift to match CSS.
  const css = (name, value, x, y, width, fs, weight, fill, o = {}) => {
    const { lh = 1.2, ls = 0, ...rest } = o;
    return text(name, value, x, y + fs * (lh / 2 - 0.47), width, fs, { fontWeight: weight, fill, lineHeight: lh / 1.13, charSpacing: ls, ...rest });
  };
  const mid = (name, value, y, fs, weight, fill, o = {}, pad = 60) =>
    css(name, value, pad, y, 1080 - 2 * pad, fs, weight, fill, { textAlign: 'center', ...o });
  // Single line centred on a y (cap-height centre): for labels inside pills, stamps and strips.
  const at = (name, value, x, width, cy, fs, weight, fill, o = {}) => {
    const { ls = 0, ...rest } = o;
    return text(name, value, x, cy - 0.52 * fs, width, fs, { fontWeight: weight, fill, lineHeight: 1.06, charSpacing: ls, ...rest });
  };
  const word = (value, target, fill) => {
    const lines = value.split('\n');
    for (let l = 0; l < lines.length; l++) {
      const i = lines[l].indexOf(target);
      if (i >= 0) return { [l]: Object.fromEntries([...target].map((_, k) => [i + k, { fill }])) };
    }
    return {};
  };
  const box = (name, x, y, w, h, fill, o = {}) => {
    const { r = 0, stroke = null, sw = 0, opacity = 1 } = o;
    return { type: 'Rect', hagName: name, ...base, left: x + sw / 2, top: y + sw / 2, width: w - sw, height: h - sw,
      fill, rx: r, ry: r, stroke, strokeWidth: sw, opacity, hagLocked: true };
  };
  const disc = (name, x, y, d, fill, o = {}) => {
    const { stroke = null, sw = 0, opacity = 1 } = o;
    return { type: 'Circle', hagName: name, ...base, left: x + sw / 2, top: y + sw / 2, radius: (d - sw) / 2,
      fill, stroke, strokeWidth: sw, opacity, hagLocked: true };
  };
  // Hard-offset shadowed card, drawn as two shapes (no blur), as in the Claude Design exports.
  const shadowed = (name, x, y, w, h, fill, shadow, d, o = {}) => [
    box(`${name} shadow`, x + d, y + d, w, h, shadow, { r: o.r }),
    box(name, x, y, w, h, fill, o),
  ];
  const pic = (name, src, nw, nh, x, y, w, h, o = {}) => ({ ...image(name, src, nw, nh, x, y, w, h), ...o });
  const toWhite = { filters: [{ type: 'Brightness', brightness: 1 }] };
  const star = (colour, x, y, w, o = {}) => pic('Star', `assets/graphics/star-${colour}.png`, 325, 401, x, y, w, (w * 401) / 325, o);
  const music = (n, x, y, w, o = {}) => pic('Music note', `assets/graphics/note-${n}.png`, 325, 401, x, y, w, (w * 401) / 325, o);
  // Checkered strip along the bottom edge: black rule, white row, coloured squares on every other cell.
  const checker = (y, colour, rule, sq) => {
    const out = [box('Checker rule', 0, y, 1080, rule, INK), box('Checker row', 0, y + rule, 1080, sq, WHITE)];
    for (let x = 0; x < 1080; x += 2 * sq) out.push(box('Checker square', x, y + rule, sq, sq, colour));
    return out;
  };
  const feedChecker = (colour) => checker(1281, colour, 9, 60);
  const storyChecker = (colour) => checker(1805, colour, 15, 100);
  // Family Frequencies sun-and-wave mark plus wordmark (drawn, as in the Claude Design footers).
  const mark = (x, y, s, dot, wave) => {
    const k = s / 48, P = (v) => +(v * k).toFixed(2);
    return [
      disc('FF mark sun', x + P(17.5), y + P(7), P(13), dot),
      { type: 'Path', hagName: 'FF mark wave', ...base, left: x + P(3), top: y + P(27), fill: null, stroke: wave, strokeWidth: P(4),
        strokeLineCap: 'round', strokeLineJoin: 'round', hagLocked: true,
        path: [['M', P(3), P(33)], ['C', P(7), P(25), P(12), P(25), P(16), P(33)], ['C', P(20), P(41), P(28), P(41), P(32), P(33)], ['C', P(36), P(25), P(41), P(25), P(45), P(33)]] },
    ];
  };
  const wordmark = (x, y, fs, top, bottom, lh) => [
    css('FF wordmark', 'FAMILY', x, y, 300, fs, 600, top, { lh, ls: 40, hagLocked: true }),
    css('FF wordmark', 'FREQUENCIES', x, y + fs * lh, 300, fs, 800, bottom, { lh, ls: 20, hagLocked: true }),
  ];
  const draft = (x, y, width, fill, align = 'center', fs = 27) =>
    css('Draft notice', 'DRAFT · ARCHIVE EXAMPLE · 4 JULY 2026', x, y, width, fs, 700, fill, { textAlign: align, ls: 20 });
  const draftStack = (x, y, width, fill, fs = 27, align = 'right') =>
    css('Draft notice', 'DRAFT · ARCHIVE EXAMPLE\n4 JULY 2026', x, y, width, fs, 700, fill, { textAlign: align, lh: 1.2 });
  // Round stamp with the time. The spinning "FREE · WALK IN · ALL AGES" ring text is not built (Fabric has no text on a path).
  const stamp = (x, y, d, fill, rim, bw, s, ink = WHITE) => {
    const fs1 = 16 * s, fs2 = 8 * s, top = y + d / 2 - 0.41 * (fs1 + fs2);
    return [
      disc('Stamp', x, y, d, fill, { stroke: rim, sw: bw }),
      at('Stamp time', '12–5', x, d, top + 0.46 * fs1, fs1, 900, ink, { textAlign: 'center' }),
      at('Stamp am/pm', 'PM', x, d, top + 0.82 * fs1 + 0.46 * fs2, fs2, 800, ink, { textAlign: 'center', ls: 100 }),
    ];
  };
  const thanks = () => [
    box('Sponsor strip', 0, 1680, 1080, 125, WHITE),
    box('Sponsor strip rule', 0, 1680, 1080, 10, INK),
    at('Sponsor line', 'THANKS TO', 190.1, 230, 1747.5, 32.5, 800, 'rgba(0,0,0,0.4)', { ls: 140 }),
    pic('Sponsor logo (Petite Eats)', 'assets/sponsors/sponsor-petite-eats.png', 661, 314, 413.7, 1715, 136.8, 65, { opacity: 0.75 }),
    pic('Sponsor logo (Good Buzz)', 'assets/sponsors/sponsor-good-buzz.png', 519, 405, 600.5, 1715, 83.3, 65, { opacity: 0.75 }),
    pic('Sponsor logo (Huffer)', 'assets/sponsors/sponsor-huffer.png', 685, 285, 733.8, 1715, 156.2, 65, { opacity: 0.75 }),
  ];
  const caution = 'Historic draft example · 4 July 2026. Change every event fact before using for another event; entry wording is an editable layer, so never assume walk-in for ticketed events.';
  const sponsorNote = 'Historic draft example · 4 July 2026. The sponsor logos belong to Daylight Disco only: replace them (and the thanks line) for any other event.';
  const feedDecor = (kind) => ({
    sky: [star('orange', 48, 42, 90), music(2, 54, 1126, 60, toWhite), star('orange', 960, 1112.6, 66, { opacity: 0.8 })],
    orange: [star('blue', 48, 42, 84), music(1, 966, 1126, 60), star('blue', 60, 1112.6, 66, { opacity: 0.8 })],
    white: [star('orange', 948, 42, 84), star('blue', 54, 1111.2, 72), music(1, 972, 1133.4, 54, { opacity: 0.75 })],
  }[kind]);
  const storyDecor = (kind, stamped) => (kind === 'sky'
    ? [...(stamped ? [] : [star('orange', 60, 60, 120)]), star('orange', 60, 1616.6, 100, { opacity: 0.85 }), music(1, 40, 600, 80, toWhite), music(2, 960, 700, 80, toWhite)]
    : [star('blue', 60, 60, 110), music(1, 940, 1651.3, 80), star('blue', 70, 1629, 90, { opacity: 0.8 })]);

  const T = (id, title, group, format, slideObjects, background, noteText = caution) =>
    ({ id, title, group, format, note: noteText, slides: [{ background, objects: slideObjects }] });
  const FEED = 'Family Frequencies · feed posts', STORIES = 'Family Frequencies · Stories';
  const ANNOUNCE = 'Family Frequencies · event announcements';
  const SPONSORS = 'Family Frequencies · sponsors', CAROUSEL = 'Family Frequencies · what to expect carousel';

  const art4 = (y, h) => pic('Front Pack Daddy’s artwork', 'assets/event-art/front-pack-daddys-web.png', 1800, 1273, 0, y, 1080, h);
  const date4 = (x, y, width, fs, fill) => css('Event date and time', 'SAT 4 JULY · 12–5PM', x, y, width, fs, 800, fill, { ls: 60 });

  const more = [
    // 04 Announcement (illustrated)
    T('ff-announcement-art-4x5', 'Announcement · illustrated · feed draft', ANNOUNCE, '4x5', [
      css('Presented by', 'FAMILY FREQUENCIES PRESENTS', 60, 45, 960, 27, 800, ORANGE, { ls: 180 }),
      css('Event title', 'DAYLIGHT DISCO', 60, 84, 960, 108, 900, SKY, { lh: 0.9, ls: -20 }),
      art4(279.1, 763.5),
      box('Details band', 0, 1179, 1080, 102, ORANGE),
      date4(54, 1206, 600, 39, WHITE),
      css('Entry and ticketing', 'ENTRY: ADD DETAILS', 476, 1206, 550, 39, 800, WHITE, { ls: 60, textAlign: 'right' }),
      ...feedChecker(SKY),
      draftStack(690, 45, 336, ORANGE),
    ], WHITE),
    // 05 What to expect
    T('ff-what-to-expect-feed-4x5', 'What to expect · feed draft', FEED, '4x5', [
      css('Eyebrow', 'ON THE DAY', 84, 313.3, 912, 33, 800, wash(0.8), { ls: 180 }),
      css('Headline', 'FUN FOR MUM & DAD —\nAND THE KIDS', 84, 376.3, 912, 96, 800, WHITE, { lh: 0.9, ls: -15, styles: word('FUN FOR MUM & DAD —\nAND THE KIDS', 'KIDS', SKY) }),
      ...[['Jazz house', 84, 597, 235.1], ['Kids boogie songs', 340.1, 597, 333.4], ['Face painting', 694.5, 597, 267.8], ['Toys', 84, 708, 142.1], ['Good times', 247.1, 708, 234.9]].flatMap(([label, x, y, w], i) => {
        const fill = i === 2 ? SKY : i === 4 ? WHITE : wash(0.15), stroke = i === 2 ? SKY : i === 4 ? WHITE : wash(0.45);
        return [box(`Feature ${i + 1} pill`, x, y, w, 90, fill, { r: 45, stroke, sw: 4.5 }),
          at(`Feature ${i + 1}`, label, x, w, y + 45, 39, 700, i === 4 ? ORANGE : WHITE, { textAlign: 'center' })];
      }),
      css('Supporting line', 'Front-pack daddies on the decks, babies in shades, a proper boogie before nap time.', 84, 846, 527, 39, 500, wash(0.85), { lh: 1.4 }),
      ...feedChecker(SKY), ...feedDecor('orange'),
      draft(190, 1226, 700, INK),
    ], ORANGE),
    // 06 Reminder
    T('ff-reminder-feed-4x5', 'Reminder · feed draft', FEED, '4x5', [
      ...stamp(855.6, 74.2, 135.5, ORANGE, INK, 6, 3),
      mid('Eyebrow', 'THIS SATURDAY', 307.6, 33, 800, wash(0.85), { ls: 220 }),
      mid('Event title', 'DAYLIGHT\nDISCO', 376.6, 192, 900, WHITE, { lh: 0.82, ls: -25 }),
      box('Rule', 480, 733.4, 120, 6, WHITE, { opacity: 0.4 }),
      mid('Event date and time', 'SAT 4 JULY · 12–5PM', 781.4, 48, 800, WHITE, { lh: 1.25, ls: 40 }),
      mid('Venue', 'HIDE THIRST & HUNGER', 841.4, 48, 800, WHITE, { lh: 1.25, ls: 40 }),
      mid('Entry and ticketing', 'ENTRY: ADD TICKET OR ENTRY DETAILS', 931.4, 36, 700, wash(0.75), { ls: 100 }),
      ...feedChecker(ORANGE), ...feedDecor('sky'),
      draft(190, 1226, 700, INK),
    ], SKY),
    // 07 Good to know
    T('ff-good-to-know-feed-4x5', 'Good to know · feed draft', FEED, '4x5', [
      css('Eyebrow', 'GOOD TO KNOW', 84, 321.3, 912, 33, 800, ORANGE, { ls: 180 }),
      css('Headline', 'THE LOWDOWN', 84, 378.3, 912, 126, 900, SKY, { lh: 0.9, ls: -20 }),
      ...[['Entry and ticketing', 'Entry: add ticket or entry details'], ['Detail 2', 'All ages — bring the whole crew'], ['Detail 3', 'Buggies & prams all good'],
        ['Detail 4', 'Daytime — 12–5pm'], ['Detail 5', 'Food & drinks sorted at Hide']].flatMap(([name, value], i) => {
        const y = 527.7 + 81 * i, k = 2.25;
        return [
          { type: 'Path', hagName: 'Tick', ...base, left: 84 + 4 * k, top: y + 6 * k, fill: null, stroke: ORANGE, strokeWidth: 3 * k,
            strokeLineCap: 'round', strokeLineJoin: 'round', hagLocked: true,
            path: [['M', 84 + 20 * k, y + 6 * k], ['L', 84 + 9 * k, y + 17 * k], ['L', 84 + 4 * k, y + 12 * k]] },
          css(name, value, 168, y, 800, 45, 600, '#1A2B40'),
        ];
      }),
      at('Sponsor line', 'SUPPORTED BY', 363.4, 230, 1222.5, 27, 800, SAND, { ls: 160 }),
      pic('Sponsor logo (Petite Eats)', 'assets/sponsors/petite-eats-logo.png', 456, 180, 587.3, 1197, 129.2, 51),
      ...feedChecker(SKY), ...feedDecor('white'),
      draft(84, 56, 800, ORANGE, 'left'),
    ], WHITE, sponsorNote),
    // 08 Meet the DJs
    T('ff-meet-the-djs-feed-4x5', 'Meet the DJs · feed draft', FEED, '4x5', [
      mid('Eyebrow', 'ON THE DECKS', 299.9, 33, 800, wash(0.85), { ls: 200 }),
      mid('DJ name', "FRONT PACK\nDADDY'S", 368.9, 138, 900, WHITE, { lh: 0.86, ls: -20 }),
      box('Rule', 480, 654.1, 120, 6, ORANGE),
      css('Supporting line', "Your DJs for the day. Jazz house mixed with kids' tunes — a proper boogie before nap time.", 258.4, 708.1, 565, 45, 500, wash(0.95), { lh: 1.4, textAlign: 'center' }),
      mid('Tagline', 'BABIES IN SHADES ENCOURAGED', 939.1, 36, 800, ORANGE, { ls: 80 }),
      ...feedChecker(ORANGE), ...feedDecor('sky'),
      draft(190, 1226, 700, INK),
    ], SKY),
    // 09 That's a wrap
    T('ff-thats-a-wrap-feed-4x5', 'That’s a wrap · feed draft', FEED, '4x5', [
      mid('Eyebrow', 'AFTER THE PARTY', 247.9, 33, 800, wash(0.85), { ls: 200 }),
      mid('Headline', "THAT'S\nA WRAP", 316.9, 162, 900, WHITE, { lh: 0.84, ls: -25 }),
      box('Rule', 480, 637.1, 120, 6, SKY),
      css('Supporting line', "That one's a wrap — thanks for dancing. The next one lands here soon.", 258.4, 691.1, 565, 45, 500, wash(0.95), { lh: 1.4, textAlign: 'center' }),
      box('Pill', 369.2, 928.1, 341.5, 105, WHITE, { r: 52.5 }),
      at('Pill label', 'PHOTOS COMING', 369.2, 341.5, 985, 33, 800, ORANGE, { ls: 100, textAlign: 'center' }),
      ...feedChecker(SKY), ...feedDecor('orange'),
      draft(190, 1226, 700, INK),
    ], ORANGE),
    // 10 Tag a parent
    T('ff-tag-a-parent-feed-4x5', 'Tag a parent · feed draft', FEED, '4x5', [
      star('blue', 54, 48, 102), star('blue', 942, 1061.8, 78),
      mid('Eyebrow', 'SPREAD THE WORD', 393.1, 33, 800, wash(0.85), { ls: 200 }),
      mid('Headline', 'TAG A PARENT WHO NEEDS A DANCE', 480.1, 126, 900, WHITE, { lh: 0.88, ls: -20 }, 84),
      ...shadowed('Handle box', 301.5, 749.9, 477, 138, WHITE, SKY, 12, { r: 36, stroke: INK, sw: 6 }),
      mid('Handle prompt', '@ ____________', 788.9, 51, 800, SKY, { ls: 40 }),
      ...feedChecker(SKY), ...feedDecor('orange'),
      draft(190, 1226, 700, INK),
    ], ORANGE),
  ];

  const more2 = [
    // Story 2 Announcement (illustrated)
    T('ff-announcement-art-9x16', 'Announcement · illustrated · Story draft', ANNOUNCE, '9x16', [
      css('Presented by', 'FAMILY FREQUENCIES PRESENTS', 80, 65, 920, 40, 800, ORANGE, { ls: 160 }),
      css('Event title', 'DAYLIGHT\nDISCO', 80, 125, 920, 170, 900, SKY, { lh: 0.86, ls: -20 }),
      art4(542.4, 763.4),
      box('Details band', 0, 1494.1, 1080, 315.9, ORANGE),
      css('Event date and time', 'SAT 4 JULY · 12–5PM', 80, 1539.1, 920, 60, 800, WHITE, { lh: 1.3, ls: 40 }),
      css('Venue', 'HIDE, MT MAUNGANUI', 80, 1617.1, 920, 60, 800, WHITE, { lh: 1.3, ls: 40 }),
      css('Entry and ticketing', 'ADD ENTRY DETAILS · LINK IN BIO', 80, 1705, 920, 50, 700, wash(0.85), { ls: 60 }),
      ...checker(1810, SKY, 10, 100),
      draftStack(700, 135, 300, ORANGE, 30),
    ], WHITE),
    // Countdown (one template: change the number)
    T('ff-countdown-9x16', 'Countdown · Story draft', STORIES, '9x16', [
      disc('Stamp', 773.6, 101.5, 180.7, ORANGE, { stroke: INK, sw: 7.5 }),
      at('Stamp label', 'FF', 773.6, 180.7, 192, 55, 900, WHITE, { textAlign: 'center' }),
      mid('Eyebrow', 'NOT LONG NOW', 291.3, 55, 800, wash(0.85), { ls: 200 }),
      mid('Countdown number', '3', 386.3, 600, 900, WHITE, { lh: 0.78, ls: -30 }),
      mid('Countdown label', 'SLEEPS TO GO', 884.3, 90, 800, ORANGE, { ls: 60 }),
      box('Rule', 465, 1064.3, 150, 7.5, WHITE, { opacity: 0.4 }),
      mid('Event title', 'DAYLIGHT\nDISCO', 1141.8, 150, 900, WHITE, { lh: 0.84, ls: -20 }),
      mid('Event date and time', 'SAT 4 JULY · 12–5PM', 1443.7, 60, 800, wash(0.9), { ls: 40 }),
      ...storyChecker(ORANGE), ...storyDecor('sky', true),
      draft(90, 1580, 900, INK, 'center', 38),
    ], SKY),
    // Tomorrow (night before)
    T('ff-countdown-tomorrow-9x16', 'Tomorrow · Story draft', STORIES, '9x16', [
      ...stamp(753, 110.8, 192, '#1A2B40', '#1A2B40', 7.5, 5),
      mid('Eyebrow', 'DAYLIGHT DISCO', 512.6, 50, 800, wash(0.8), { ls: 220 }),
      mid('Countdown label', 'TOMORROW', 597.6, 220, 900, WHITE, { lh: 0.82, ls: -20 }, 110),
      box('Rule', 465, 843, 150, 7.5, WHITE, { opacity: 0.5 }),
      mid('Event date', 'SAT 4 JULY', 915.5, 60, 800, WHITE, { lh: 1.4, ls: 50 }),
      mid('Event time', '12–5PM', 999.5, 60, 800, WHITE, { lh: 1.4, ls: 50 }),
      mid('Venue', 'HIDE, MT MAUNGANUI', 1083.5, 60, 800, WHITE, { lh: 1.4, ls: 50 }),
      ...thanks(), ...storyChecker(SKY), ...storyDecor('orange'),
      draft(90, 1580, 900, INK, 'center', 38),
    ], ORANGE, sponsorNote),
    // Event day
    T('ff-event-day-9x16', 'Event day · Story draft', STORIES, '9x16', [
      star('blue', 70, 70, 130),
      ...stamp(753, 110.8, 192, ORANGE, INK, 7.5, 5),
      mid('Eyebrow', 'TODAY', 249.7, 50, 800, wash(0.85), { ls: 220 }),
      mid('Headline', "WE'RE\nON!", 359.7, 270, 900, WHITE, { lh: 0.82, ls: -25 }),
      box('Rule', 465, 852.3, 150, 7.5, WHITE, { opacity: 0.4 }),
      mid('Event title', 'DAYLIGHT DISCO', 909.8, 65, 800, WHITE, { lh: 1.35, ls: 50 }),
      mid('Event time and venue', '12–5PM · HIDE', 997.55, 65, 800, WHITE, { lh: 1.35, ls: 50 }),
      box('Doors pill', 225.2, 1145.3, 629.5, 175, ORANGE, { r: 87.5 }),
      at('Doors time', 'DOORS OPEN AT 12', 225.2, 629.5, 1232.8, 55, 800, WHITE, { ls: 100, textAlign: 'center' }),
      mid('Venue address', '147B MAUNGANUI RD · COME DANCE', 1370.3, 50, 700, wash(0.8), { ls: 80 }),
      ...thanks(), ...storyChecker(ORANGE), ...storyDecor('sky', true),
      draft(90, 1580, 900, INK, 'center', 38),
    ], SKY, sponsorNote),
    // Reminder (day before)
    T('ff-reminder-story-9x16', 'Reminder · Story draft', STORIES, '9x16', [
      ...stamp(753, 110.5, 192, ORANGE, INK, 7.5, 5),
      mid('Eyebrow', 'TOMORROW', 284.6, 50, 800, wash(0.85), { ls: 220 }),
      mid('Event title', 'DAYLIGHT\nDISCO', 394.6, 250, 900, WHITE, { lh: 0.82, ls: -25 }),
      box('Rule', 465, 854.6, 150, 7.5, WHITE, { opacity: 0.4 }),
      mid('Event date', 'SAT 4 JULY', 912.1, 65, 800, WHITE, { lh: 1.35, ls: 50 }),
      mid('Event time', '12–5PM', 999.85, 65, 800, WHITE, { lh: 1.35, ls: 50 }),
      mid('Venue', 'HIDE, MT MAUNGANUI', 1087.6, 65, 800, WHITE, { lh: 1.35, ls: 50 }),
      box('Entry pill', 274.1, 1235.3, 531.9, 175, ORANGE, { r: 87.5 }),
      at('Entry and ticketing', 'ADD ENTRY DETAILS', 274.1, 531.9, 1322.8, 55, 800, WHITE, { ls: 100, textAlign: 'center' }),
      ...storyChecker(ORANGE), ...storyDecor('sky', true),
      draft(90, 1540, 900, INK, 'center', 38),
    ], SKY),
    // Tag a parent
    T('ff-tag-a-parent-story-9x16', 'Tag a parent · Story draft', STORIES, '9x16', [
      star('blue', 90, 110, 130), music(2, 860, 280, 110), star('orange', 120, 1441.6, 96, { ...toWhite, opacity: 0.25 }),
      mid('Eyebrow', 'SPREAD THE WORD', 490.1, 34, 800, wash(0.9), { ls: 200 }),
      mid('Headline', 'TAG A PARENT WHO NEEDS A DANCE', 577.1, 150, 900, WHITE, { lh: 0.84, ls: -25 }, 90),
      ...shadowed('Handle box', 295.4, 1001.1, 489.3, 145, WHITE, SKY, 12, { r: 30, stroke: INK, sw: 6 }),
      mid('Handle prompt', '@ ____________', 1041.1, 54, 800, SKY, { ls: 40 }),
      mid('Prompt', 'SHARE THIS TO YOUR STORY', 1192.1, 32, 700, wash(0.95), { ls: 60 }),
      mid('Event title', 'DAYLIGHT DISCO', 1294.1, 40, 900, WHITE, { lh: 0.84, ls: -10 }),
      mid('Event date, time and venue', 'SAT 4 JULY · 12–5PM · HIDE', 1335.7, 30, 700, wash(0.9), { lh: 0.84, ls: 40 }),
      ...checker(1851, SKY, 9, 60),
      draft(90, 1700, 900, INK, 'center', 38),
    ], ORANGE),
    // Sponsors, feed
    T('ff-sponsors-feed-4x5', 'Sponsors · feed draft', SPONSORS, '4x5', [
      disc('Sun wash', 660, -140, 560, GOLD, { opacity: 0.18 }),
      star('orange', 908, 70, 92, { opacity: 0.9 }), star('blue', 878, 300, 74, { opacity: 0.9 }),
      css('Event title', 'DAYLIGHT DISCO', 80, 84, 920, 30, 800, ORANGE, { ls: 200 }),
      css('Headline', 'OUR KIND\nOF PEOPLE', 80, 134, 920, 118, 900, '#1A2B40', { lh: 0.84, ls: -25, styles: word('OUR KIND\nOF PEOPLE', 'PEOPLE', SKY) }),
      css('Supporting line', 'Proudly supported by these local legends! Support the businesses who support the party', 80, 358.2, 354, 33, 500, '#3D4A5C', { lh: 1.32 }),
      ...shadowed('Presenting sponsor card', 80, 563.1, 920, 320, WHITE, SKY, 14, { r: 32, stroke: '#1A2B40', sw: 5 }),
      at('Sponsor line', 'PRESENTED BY', 115, 400, 599.1, 18, 800, SAND, { ls: 140 }),
      pic('Sponsor logo (Good Buzz)', 'assets/sponsors/sponsor-good-buzz.png', 519, 405, 405.4, 618.1, 269.1, 210),
      ...shadowed('Sponsor card 2', 80, 913.1, 445, 210, WHITE, GOLD, 14, { r: 32, stroke: '#1A2B40', sw: 5 }),
      pic('Sponsor logo (Petite Eats)', 'assets/sponsors/sponsor-petite-eats.png', 661, 314, 188.8, 964.1, 227.3, 108),
      ...shadowed('Sponsor card 3', 555, 913.1, 445, 210, WHITE, ROSE, 14, { r: 32, stroke: '#1A2B40', sw: 5 }),
      pic('Sponsor logo (Huffer)', 'assets/sponsors/sponsor-huffer.png', 685, 285, 662.1, 970.1, 230.7, 96),
      ...mark(80, 1173, 62, GOLD, '#1A2B40'), ...wordmark(160, 1182.2, 28, '#1A2B40', '#1A2B40', 0.78),
      css('Event date and time', 'SAT 4 JULY · 12–5PM', 500, 1175.5, 500, 26, 800, '#1A2B40', { ls: 40, textAlign: 'right' }),
      css('Venue', 'Hide, Mt Maunganui', 500, 1206.5, 500, 22, 600, '#7C8799', { textAlign: 'right' }),
      ...feedChecker(SKY),
      draft(190, 1241, 700, ORANGE),
    ], CREAM, sponsorNote),
    // Sponsors, Story
    T('ff-sponsors-story-9x16', 'Sponsors · Story draft', SPONSORS, '9x16', [
      disc('Sun wash', 620, -160, 620, GOLD, { opacity: 0.18 }),
      star('orange', 896, 120, 104), music(1, 842, 300, 88),
      css('Event title', 'DAYLIGHT DISCO', 90, 200, 900, 32, 800, ORANGE, { ls: 200 }),
      css('Headline', 'OUR KIND\nOF PEOPLE', 90, 254, 900, 130, 900, '#1A2B40', { lh: 0.84, ls: -25, styles: word('OUR KIND\nOF PEOPLE', 'PEOPLE', SKY) }),
      css('Supporting line', 'Brought to you with a hand from these local legends.', 90, 502.4, 390, 36, 500, '#3D4A5C', { lh: 1.32 }),
      ...shadowed('Presenting sponsor card', 90, 784.2, 900, 400, WHITE, SKY, 16, { r: 36, stroke: '#1A2B40', sw: 6 }),
      at('Sponsor line', 'PRESENTED BY', 136, 400, 829.2, 22, 800, SAND, { ls: 140 }),
      pic('Sponsor logo (Good Buzz)', 'assets/sponsors/sponsor-good-buzz.png', 519, 405, 368.3, 850.2, 343.4, 268),
      ...shadowed('Sponsor card 2', 90, 1224.2, 430, 270, WHITE, GOLD, 16, { r: 36, stroke: '#1A2B40', sw: 6 }),
      pic('Sponsor logo (Petite Eats)', 'assets/sponsors/sponsor-petite-eats.png', 661, 314, 151.3, 1286.2, 307.3, 146),
      ...shadowed('Sponsor card 3', 560, 1224.2, 430, 270, WHITE, ROSE, 16, { r: 36, stroke: '#1A2B40', sw: 6 }),
      pic('Sponsor logo (Huffer)', 'assets/sponsors/sponsor-huffer.png', 685, 285, 618.8, 1294.2, 312.5, 130),
      ...mark(90, 1731, 70, GOLD, '#1A2B40'), ...wordmark(180, 1741, 32, '#1A2B40', '#1A2B40', 0.78),
      css('Event date and time', 'SAT 4 JULY · 12–5PM', 490, 1735, 500, 28, 800, '#1A2B40', { ls: 40, textAlign: 'right' }),
      css('Venue', 'Hide, Mt Maunganui', 490, 1769, 500, 23, 600, '#7C8799', { textAlign: 'right' }),
      ...checker(1851, SKY, 9, 60),
      draft(90, 1650, 900, ORANGE, 'center', 38),
    ], CREAM, sponsorNote),
    // What to expect carousel: cover
    T('ff-what-to-expect-cover-4x5', 'What to expect · cover · carousel draft', CAROUSEL, '4x5', [
      disc('Sun wash', 630, -150, 600, GOLD, { opacity: 0.16 }),
      star('orange', 880, 90, 104), star('blue', 874, 926.2, 76),
      css('Eyebrow', 'DAYLIGHT DISCO · SAT 4 JULY', 112, 298.5, 800, 30, 800, GOLD, { ls: 200 }),
      css('Headline', 'WHAT TO\nEXPECT', 112, 354.5, 820, 172, 900, CREAM, { lh: 0.8, ls: -30 }),
      css('Supporting line', "More than a boogie. Here's the lay of the land before you come down.", 112, 663.7, 515, 38, 500, '#B9C2CF', { lh: 1.3 }),
      at('Swipe cue', 'SWIPE', 112, 110, 828.5, 30, 800, SKY, { ls: 100 }),
      { type: 'Path', hagName: 'Swipe arrow', ...base, left: 213.8, top: 814.5, fill: null, stroke: SKY, strokeWidth: 5,
        strokeLineCap: 'round', strokeLineJoin: 'round', hagLocked: true,
        path: [['M', 213.8, 828.5], ['L', 259.8, 828.5], ['M', 243.8, 814.5], ['L', 259.8, 828.5], ['L', 243.8, 842.5]] },
      ...mark(96, 1147, 64, GOLD, CREAM), ...wordmark(180, 1157.2, 28, CREAM, GOLD, 0.78),
      ...[0, 1, 2, 3, 4].map((i) => disc('Page dot', 856 + 28 * i, 1171, 16, i === 0 ? GOLD : 'rgba(250,240,224,0.25)')),
      ...feedChecker(SKY),
      draft(190, 1235, 700, GOLD),
    ], NAVY),
    // What to expect carousel: play area
    T('ff-what-to-expect-play-area-4x5', 'What to expect · play area · carousel draft', CAROUSEL, '4x5', [
      music(2, 862, 120, 108),
      ...shadowed('Icon tile', 112, 201.3, 200, 200, WHITE, SKY, 14, { r: 48, stroke: '#1A2B40', sw: 6 }),
      box('Icon block', 168.67, 292.63, 52, 52, null, { r: 10, stroke: '#1A2B40', sw: 8.67 }),
      disc('Icon ball', 214.16, 296.96, 43.33, null, { stroke: '#1A2B40', sw: 8.67 }),
      { type: 'Path', hagName: 'Icon roof', ...base, left: 160 + 4.5 * 4.333, top: 249.3 + 3 * 4.333, fill: null, stroke: '#1A2B40', strokeWidth: 8.67,
        strokeLineCap: 'round', strokeLineJoin: 'round', hagLocked: true,
        path: [['M', 160 + 13 * 4.333, 249.3 + 3 * 4.333], ['L', 160 + 7.5 * 4.333, 249.3 + 3 * 4.333], ['L', 160 + 4.5 * 4.333, 249.3 + 8 * 4.333], ['L', 160 + 15.5 * 4.333, 249.3 + 8 * 4.333], ['Z']] },
      css('Eyebrow', 'LET THEM LOOSE', 112, 457.3, 700, 30, 800, wash(0.85), { ls: 200 }),
      css('Headline', 'PLAY\nAREA', 112, 507.3, 820, 150, 900, WHITE, { lh: 0.82, ls: -30 }),
      css('Supporting line', 'Room for the kids to run riot while you actually finish a drink. Toys and space to burn it off.', 112, 787.3, 540, 40, 500, wash(0.95), { lh: 1.32 }),
      ...mark(96, 1147, 64, GOLD, WHITE), ...wordmark(180, 1157.2, 28, WHITE, WHITE, 0.78),
      ...[0, 1, 2, 3, 4].map((i) => disc('Page dot', 856 + 28 * i, 1171, 16, i === 2 ? WHITE : wash(0.35))),
      ...feedChecker(SKY),
      draft(190, 1235, 700, INK),
    ], ORANGE),
  ];
  window.HAG_TEMPLATES = [
    {
      id: 'ff-daylight-announcement-4x5', title: 'Daylight Disco · feed draft',
      group: 'Family Frequencies · event announcements', format: '4x5', note,
      slides: [{ background: NAVY, objects: [
        logo(58),
        text('Draft notice', 'DRAFT · ARCHIVE EXAMPLE\n4 JULY 2026', 670, 82, 338, 27, { fill: GOLD, fontWeight: 700, textAlign: 'right', lineHeight: 1.2 }),
        text('Event title', 'DAYLIGHT DISCO', 70, 215, 940, 126, { fontWeight: 800, lineHeight: 0.9 }),
        text('Event description', 'DAYTIME CLUB CULTURE, WITH THE KIDS', 74, 365, 936, 31, { fill: ROSE, fontWeight: 700, charSpacing: 50 }),
        ...poster(430, 654),
        text('Event date', 'SAT 4 JULY 2026', 72, 1125, 590, 48, { fontWeight: 800 }),
        text('Event time', '12PM–5PM', 662, 1125, 346, 48, { fontWeight: 800, textAlign: 'right', fill: GOLD }),
        text('Venue', 'HIDE · MT MAUNGANUI', 74, 1192, 932, 39, { fontWeight: 600 }),
        rect('Entry divider', 74, 1252, 932, 2, ROSE),
        text('Entry and ticketing', 'ENTRY: ADD TICKET OR ENTRY DETAILS', 74, 1271, 932, 31, { fill: GOLD, fontWeight: 700 }),
      ] }],
    },
    {
      id: 'ff-daylight-announcement-9x16', title: 'Daylight Disco · Story draft',
      group: 'Family Frequencies · event announcements', format: '9x16', note,
      slides: [{ background: NAVY, objects: [
        logo(172),
        text('Draft notice', 'DRAFT · ARCHIVE EXAMPLE\n4 JULY 2026', 670, 194, 338, 27, { fill: GOLD, fontWeight: 700, textAlign: 'right', lineHeight: 1.2 }),
        text('Event title', 'DAYLIGHT\nDISCO', 70, 355, 940, 170, { fontWeight: 800, lineHeight: 0.82, styles: { 1: { 0: { fill: ROSE }, 1: { fill: ROSE }, 2: { fill: ROSE }, 3: { fill: ROSE }, 4: { fill: ROSE } } } }),
        ...poster(738, 654),
        text('Event date', 'SAT 4 JULY 2026', 72, 1450, 936, 68, { fontWeight: 800 }),
        text('Event time', '12PM–5PM', 74, 1537, 934, 52, { fontWeight: 700, fill: GOLD }),
        text('Venue', 'HIDE · MT MAUNGANUI', 74, 1612, 934, 46, { fontWeight: 600 }),
        rect('Entry divider', 74, 1685, 932, 2, ROSE),
        text('Entry and ticketing', 'ENTRY: ADD TICKET OR ENTRY DETAILS', 74, 1712, 932, 35, { fill: GOLD, fontWeight: 700 }),
      ] }],
    },
    ...more,
    ...more2,
  ];
}());
