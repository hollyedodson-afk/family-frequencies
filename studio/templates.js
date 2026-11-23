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
  ];
}());
