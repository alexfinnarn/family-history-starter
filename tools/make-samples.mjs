// Draws the made-up records the sample chapters use. Every one says it is a sample, in a
// typeface no old clerk had, so nobody takes one for a real document. You can delete this file
// along with the sample family.
//
//   node tools/make-samples.mjs
import sharp from 'sharp';

const WIDE = 1400;
const TOP = 330;
const LINE = 78;
const safe = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Rows are strings, or lists of cells set at the given columns. */
const PAGES = {
  '1848-passenger-list': {
    title: 'Passenger list, Liverpool to New York, 1848',
    columns: [90, 640, 800, 1080],
    rows: [['Name', 'Age', 'Calling', 'From'], ['Peter Dolan', '31', 'Mason', 'Cork'], ['Ann Dolan', '28', 'Wife', 'Cork'], ['Michael Ash', '19', 'Laborer', 'Cork'], ['Honora Ash', '17', 'Servant', 'Cork'], ['James Tully', '40', 'Weaver', 'Kerry'], ['Mary Tully', '38', 'Wife', 'Kerry']],
  },
  '1856-ash-deed': {
    title: 'Deed book, page 112, 1856',
    columns: [90],
    rows: ['Know all by this deed that Samuel Orr,', 'for the sum of two hundred dollars,', 'sells to Michael Ash forty acres,', 'being the northeast corner of section nine,', 'with the spring and the timber on it.', 'Signed before me, April 3, 1856.', 'Michael Ash, his mark: X'],
  },
  '1871-birch-notice': {
    title: 'Newspaper, page 3, June 1871',
    columns: [90],
    rows: ['NEW MILL AT FOURWAYS.', 'Mr. Nils Birch, lately of Sweden, has raised', 'the frame of his mill by the creek.', 'He says it will grind by harvest.', 'Farmers who have seen the wheel turn', 'say the same. Mr. Birch does not advertise.', 'We do it for him.'],
  },
  '1874-birch-ledger': {
    title: 'Mill ledger, page 41, 1874',
    columns: [90, 330, 820, 1150],
    rows: [['Date', 'Name', 'Grain', 'Owed'], ['Sep 2', 'S. Orr', '6 bu. wheat', '.48'], ['Sep 2', 'M. Ash', '11 bu. corn', '.66'], ['Sep 5', 'Wid. Tully', '2 bu. corn', 'nothing'], ['Sep 9', 'M. Ash', '9 bu. wheat', '.72'], ['Sep 11', 'J. Hazel', '4 bu. corn', '.24']],
  },
  '1880-hazel-census': {
    title: 'Census, Fourways Township, 1880',
    columns: [90, 520, 640, 1030],
    rows: [['Name', 'Age', 'Work', 'Born in'], ['Hazel, Jacob', '34', 'Teamster', 'Pennsylvania'], ['Hazel, Ruth', '30', 'Keeps house', 'Pennsylvania'], ['Hazel, Clara', '8', 'At school', 'Pennsylvania'], ['Hazel, Otto', '3', '', 'Ohio'], ['Orr, Samuel', '71', 'Boarder', 'Virginia']],
  },
  '1900-hazel-census': {
    title: 'Census, Fourways Township, 1900',
    columns: [90, 520, 640, 1030],
    rows: [['Name', 'Age', 'Work', 'Born in'], ['Hazle, Ruth', '46', 'Boarding house', 'Ohio'], ['Hazle, Otto', '22', 'Depot clerk', 'Ohio'], ['Lind, Carl', '25', 'Boarder', 'Sweden'], ['Price, Anna', '20', 'Boarder', 'Ohio']],
  },
  '1946-wedding-notices': {
    title: 'Newspaper, page 5, May 1946',
    columns: [90],
    rows: ['TWO WEDDINGS SATURDAY.', 'Miss Nora Birch and Walter Ash were', 'married at ten o’clock at the brick church.', 'Miss Elsie Rowan and Frank Hazel were', 'married there at two. The flowers were left', 'up between, and did for both.'],
  },
  '1952-supper-program': {
    title: 'Church supper program, October 1952',
    columns: [90, 700],
    rows: [['Tables and chairs', 'Walter Ash'], ['Pies', 'Nora Ash'], ['Tickets', 'Frank Hazel'], ['Coffee', 'Elsie Hazel'], 'Supper at six. Come hungry.', 'Children under five eat free.'],
  },
};

for (const [name, { title, columns, rows }] of Object.entries(PAGES)) {
  const tall = TOP + rows.length * LINE + 130;
  const cells = rows.flatMap((row, i) =>
    [row].flat().map((text, c) => `<text x="${columns[c]}" y="${TOP + i * LINE + 52}" font-family="Georgia, serif" font-size="46">${safe(text)}</text>`),
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDE}" height="${tall}">
    <rect width="100%" height="100%" fill="#fbf8ef"/>
    <rect width="100%" height="110" fill="#1f191b"/>
    <text x="90" y="72" fill="#fff" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="40">SAMPLE. Made up for the starter kit.</text>
    <text x="90" y="215" font-family="Helvetica, Arial, sans-serif" font-size="44" font-weight="700">${safe(title)}</text>
    <path d="M90 265H${WIDE - 90}" stroke="#1f191b" stroke-width="3"/>
    <g fill="#1f191b">${cells.join('')}</g>
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toFile(`records/${name}.jpg`);
  console.log(`records/${name}.jpg, ${WIDE} × ${tall}. Row n starts at y = ${TOP} + ${LINE}n.`);
}
