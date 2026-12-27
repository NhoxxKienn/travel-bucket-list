// Fixed reference lists and labels used by the page. Only VISITED_IN_TRIPS is changed by tools/promote.py.

// Visited places that also belong to a trip
// prettier-ignore
const VISITED_IN_TRIPS=['shanghai-cn','melbourne-au','sydney-au','singapore-sg','seoul-kr'];

const MN =
  'January February March April May June July August September October November December'.split(
    ' '
  );
const KIND = { dream: 'Dream trips', break: 'Europe breaks', day: 'Day trips' };

// Map views: [north, west, south, east] in degrees
const VIEWS = {
  World: [79, -179, -55, 179],
  Europe: [64, -11, 35, 36],
  Germany: [55, 5.5, 47.3, 15.2],
  Asia: [50, 60, -10, 146],
  'Africa and Middle East': [42, -12, 8, 62],
  Americas: [52, -125, -30, -33],
  Oceania: [-8, 108, -48, 179.9]
};

// Places that "Start my top 10" stars
const EIGHT = [
  'petra-jo',
  'kyoto-jp',
  'samarkand-uz',
  'machu-picchu-pe',
  'angkor-kh',
  'istanbul-tr',
  'luxor-eg',
  'fez-ma'
];

// Schengen countries, and the other European countries tracked beside them
const SCH =
    'AT BE BG HR CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH'.split(
      ' '
    ),
  OTH = 'AL AD BA CY IE XK MD MC ME MK SM RS GB VA'.split(' ');

// Trips that finish the Schengen set: name|new countries|stops|nights|low|high
const GOAL_ROUTES = `Luxembourg|LU|luxembourg-city-lu,vianden-lu|2|140|170
Poland|PL|krakow-pl|4|180|230
Belgium|BE|ghent-be,bruges-be,antwerp-be|3|180|220
Vienna, Bratislava and Budapest|AT,SK,HU|vienna-at,bratislava-sk,budapest-hu|5|280|380
Tallinn, Riga and Vilnius|EE,LV,LT|tallinn-ee,riga-lv,vilnius-lt|4|200|260
Slovenia and Croatia|SI,HR|ljubljana-si,plitvice-lakes-hr,split-hr|6|380|520
Romania and Bulgaria|RO,BG|brasov-ro,sibiu-ro,sofia-bg|7|380|520
Copenhagen, Stockholm and Oslo|DK,SE,NO|copenhagen-dk,stockholm-se,oslo-no|6|520|750
Greece|GR|athens-gr,delphi-gr|5|330|460
Malta|MT|valletta-mt|4|260|380
Liechtenstein|LI|vaduz-li|2|150|230
Iceland|IS|reykjavik-is,jokulsarlon-is|6|800|1150`;

// World list sections, and the heading shown above some of them
const REG = [
    'Asia',
    'Africa and Middle East',
    'Americas',
    'Oceania',
    'Europe',
    'Germany',
    'Day trips from Frankfurt'
  ],
  HEAD = { Asia: 'Dream trips', Europe: 'Europe breaks', 'Day trips from Frankfurt': 'Day trips' };
