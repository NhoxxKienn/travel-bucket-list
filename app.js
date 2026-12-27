{
// Places: name|country code|lat,lon|u if a UNESCO site is in or beside it
const CN={DE:'Germany',NL:'Netherlands',CZ:'Czechia',FR:'France',ES:'Spain',PT:'Portugal',IT:'Italy',VA:'Vatican City',FI:'Finland',CH:'Switzerland',LU:'Luxembourg',PL:'Poland',BE:'Belgium',AT:'Austria',SI:'Slovenia',EE:'Estonia',LV:'Latvia',LT:'Lithuania',BA:'Bosnia and Herzegovina',ME:'Montenegro',RO:'Romania',HU:'Hungary',SK:'Slovakia',GR:'Greece',DK:'Denmark',SE:'Sweden',MT:'Malta',TR:'Türkiye',GE:'Georgia',EG:'Egypt',JO:'Jordan',MA:'Morocco',TN:'Tunisia',UZ:'Uzbekistan',IN:'India',NP:'Nepal',LK:'Sri Lanka',KH:'Cambodia',LA:'Laos',ID:'Indonesia',JP:'Japan',KR:'South Korea',CN:'China',MX:'Mexico',GT:'Guatemala',PE:'Peru',BR:'Brazil',CA:'Canada',AU:'Australia',GB:'United Kingdom',IE:'Ireland',IS:'Iceland',NO:'Norway',HR:'Croatia',AL:'Albania',MK:'North Macedonia',BG:'Bulgaria',CY:'Cyprus',AM:'Armenia',AZ:'Azerbaijan',KG:'Kyrgyzstan',MN:'Mongolia',VN:'Vietnam',TH:'Thailand',SG:'Singapore',MY:'Malaysia',PH:'Philippines',TW:'Taiwan',HK:'Hong Kong',MO:'Macau',BT:'Bhutan',MV:'Maldives',AE:'United Arab Emirates',OM:'Oman',SA:'Saudi Arabia',TZ:'Tanzania',KE:'Kenya',ZA:'South Africa',ZW:'Zimbabwe',BW:'Botswana',NA:'Namibia',MG:'Madagascar',GH:'Ghana',SN:'Senegal',MU:'Mauritius',US:'United States',CU:'Cuba',DO:'Dominican Republic',CR:'Costa Rica',PA:'Panama',CO:'Colombia',EC:'Ecuador',BO:'Bolivia',CL:'Chile',AR:'Argentina',NZ:'New Zealand',FJ:'Fiji',PF:'French Polynesia'};
const BEEN=`Frankfurt|DE|50.11,8.68
Darmstadt|DE|49.87,8.65|u
Mainz|DE|50,8.27|u
Worms|DE|49.63,8.36|u
Speyer|DE|49.32,8.43|u
Mannheim|DE|49.49,8.47
Messel Pit|DE|49.92,8.76|u
Wiesbaden|DE|50.08,8.24
Heidelberg|DE|49.41,8.69
Aschaffenburg|DE|49.97,9.15
Lorsch|DE|49.65,8.57|u
Würzburg|DE|49.79,9.94|u
Bamberg|DE|49.89,10.89|u
Dresden|DE|51.05,13.74
Berlin|DE|52.52,13.4|u
Kassel|DE|51.31,9.49|u
Munich|DE|48.14,11.58
Köln|DE|50.94,6.96|u
Bonn|DE|50.73,7.1
Koblenz|DE|50.36,7.59|u
Rhine Gorge|DE|50.06,7.77|u
Cochem|DE|50.15,7.17
Burg Eltz|DE|50.21,7.34
Stuttgart|DE|48.78,9.18|u
Freiburg|DE|48,7.85
Kiel|DE|54.32,10.13
Hamburg|DE|53.55,10|u
Limburg an der Lahn|DE|50.39,8.06
Marburg|DE|50.81,8.77
Münster|DE|51.96,7.63
Amsterdam|NL|52.37,4.9|u
Utrecht|NL|52.09,5.12|u
Den Bosch|NL|51.69,5.3
Prague|CZ|50.08,14.43|u
Český Krumlov|CZ|48.81,14.32|u
Paris|FR|48.86,2.35|u
Bordeaux|FR|44.84,-.58|u
Colmar|FR|48.08,7.36
Barcelona|ES|41.39,2.17|u
Madrid|ES|40.42,-3.7|u
Lisbon|PT|38.72,-9.14|u
Porto|PT|41.15,-8.61|u
Coimbra|PT|40.21,-8.43|u
Tomar|PT|39.6,-8.41|u
Fátima|PT|39.62,-8.65
Portimão|PT|37.14,-8.54
Rome|IT|41.9,12.5|u
Vatican City|VA|41.9,12.45|u
Milan|IT|45.46,9.19|u
Helsinki|FI|60.17,24.94|u
Tampere|FI|61.5,23.76
Basel|CH|47.56,7.59
Shenzhen|CN|22.54,114.06
Ballarat|AU|-37.56,143.85
Halls Gap|AU|-37.14,142.52
Palm Cove|AU|-16.75,145.67
Ho Chi Minh City|VN|10.78,106.7
Sa Pa|VN|22.34,103.84
Hanoi|VN|21.03,105.85|u
Đà Nẵng|VN|16.05,108.21
Huế|VN|16.46,107.59|u
Hội An|VN|15.88,108.33|u
Cần Thơ|VN|10.03,105.78
Phú Quốc|VN|10.22,103.96
Đà Lạt|VN|11.94,108.44
Nha Trang|VN|12.24,109.19
Vũng Tàu|VN|10.35,107.08
Côn Đảo|VN|8.69,106.61
Vĩnh Long|VN|10.25,105.97
Tiền Giang|VN|10.36,106.36
Hà Tiên|VN|10.38,104.49
Kiên Giang|VN|10.01,105.08`;
// Trips: name;status;region;nights;low;high;best months;why;places
const TRIPS=`Harz mountain towns;want;Germany;3;160;190;4-10,12;Three half-timbered medieval towns with two UNESCO listings. The Brocken steam railway costs extra.;Goslar|DE|51.91,10.43|u+Quedlinburg|DE|51.79,11.15|u+Wernigerode|DE|51.83,10.79
Thuringia and the Saale;want;Germany;4;180;220;4-10,12;Wartburg castle, Goethe's Weimar and Naumburg Cathedral, all from one base in Erfurt.;Eisenach|DE|50.97,10.32|u+Erfurt|DE|50.98,11.03|u+Weimar|DE|50.98,11.33|u+Naumburg|DE|51.15,11.81|u
Leipzig and Upper Lusatia;want;Germany;4;190;230;4-10,12;Görlitz has one of the best-preserved old towns in the country.;Leipzig|DE|51.34,12.37+Görlitz|DE|51.15,14.99+Bautzen|DE|51.18,14.42
Regensburg and Füssen;want;Germany;4;190;240;4-10;A complete medieval city, then Neuschwanstein from the Marienbrücke for free.;Regensburg|DE|49.02,12.1|u+Füssen|DE|47.57,10.7|u
Nuremberg;want;Germany;2;110;135;3-12;Kaiserburg, city walls and the sites that explain the Nazi rallies and trials.;Nuremberg|DE|49.45,11.08
Rothenburg ob der Tauber;want;Germany;1;60;70;4-10,12;Walk the full town wall in the evening, once the day visitors leave.;Rothenburg|DE|49.38,10.18
Trier and Luxembourg;want;Europe;3;150;170;4-10;Roman monuments, then a fortress city where public transport is free.;Trier|DE|49.76,6.64|u+Luxembourg City|LU|49.61,6.13|u+Vianden|LU|49.93,6.21
Luther and the Bauhaus;want;Germany;3;170;220;4-10;Reformation Wittenberg, modernist Dessau and Halle's old town.;Wittenberg|DE|51.87,12.65|u+Dessau|DE|51.83,12.24|u+Halle|DE|51.48,11.97
Baltic brick Gothic;want;Germany;4;220;300;5-9;Hanseatic harbours, Schwerin's lake palace and Rügen's chalk cliffs.;Wismar|DE|53.89,11.46|u+Stralsund|DE|54.31,13.09|u+Schwerin|DE|53.63,11.41|u+Rügen|DE|54.42,13.43|u
Hildesheim and Lüneburg;want;Germany;3;160;210;4-10,12;Two early Romanesque UNESCO churches with few tourists, plus a salt-trade town.;Hildesheim|DE|52.15,9.95|u+Lüneburg|DE|53.25,10.41+Hameln|DE|52.1,9.36+Braunschweig|DE|52.27,10.52
Soest;want;Germany;1;60;90;4-10,12;Green sandstone churches inside an almost complete ring of walls.;Soest|DE|51.57,8.11
Swabian Alb;want;Germany;2;120;160;4-10;Ulm's 161 m church tower, a hilltop castle and Ice Age caves.;Ulm|DE|48.4,9.99|u+Burg Hohenzollern|DE|48.32,8.97
Upper Franconia;want;Germany;3;150;200;4-10;Bayreuth's Baroque opera house and one of Germany's largest castles.;Bayreuth|DE|49.95,11.58|u+Coburg|DE|50.26,10.96+Kulmbach|DE|50.1,11.45
Saalburg and Bad Homburg;want;Germany;0;10;30;3-11;A rebuilt Roman fort on the Limes frontier.;Bad Homburg|DE|50.23,8.62|u
Maulbronn Monastery;want;Germany;0;10;30;3-11;The most complete medieval monastery north of the Alps.;Maulbronn|DE|49,8.81|u
Miltenberg;want;Germany;0;10;30;3-12;One of the prettiest market squares on the Main.;Miltenberg|DE|49.7,9.26
Michelstadt and Erbach;want;Germany;0;10;30;3-12;Odenwald timber framing at the end of a scenic branch line.;Michelstadt|DE|49.68,9
Büdingen;want;Germany;0;10;30;3-11;Town walls and moat still intact.;Büdingen|DE|50.29,9.11
Seligenstadt;want;Germany;0;10;30;3-12;A Carolingian abbey beside the Main.;Seligenstadt|DE|50.04,8.98
Idstein;want;Germany;0;10;30;3-12;Colourful timbered lanes under the witches' tower.;Idstein|DE|50.22,8.27
Wetzlar and Weilburg;want;Germany;0;10;30;3-11;An unfinished cathedral and a Baroque palace, both on the Lahn.;Wetzlar|DE|50.56,8.5+Weilburg|DE|50.48,8.26
Fulda;want;Germany;0;10;30;3-12;A Baroque quarter around a 9th-century chapel.;Fulda|DE|50.55,9.68
Alsfeld;want;Germany;0;10;30;3-12;A timbered market square that tourism missed.;Alsfeld|DE|50.75,9.27
Steinau an der Straße;want;Germany;0;10;30;3-11;The Grimm brothers' childhood town, with a castle.;Steinau|DE|50.31,9.46
Bad Wimpfen;want;Germany;0;10;30;3-12;Imperial palace remains high above the Neckar.;Bad Wimpfen|DE|49.23,9.16
Southern Netherlands;want;Europe;3;170;230;4-10;The oldest Dutch towns against Rotterdam's new architecture.;Maastricht|NL|50.85,5.69+Rotterdam|NL|51.92,4.48|u+Nijmegen|NL|51.84,5.86
Kraków and Wrocław;want;Europe;4;180;230;4-10,12;Excellent value: grand old towns with cheap beds and meals.;Kraków|PL|50.06,19.94|u+Wrocław|PL|51.11,17.03|u
Alsace and Lorraine;want;Europe;3;130;170;4-10,12;Strasbourg's cathedral island and Nancy's golden square.;Strasbourg|FR|48.58,7.75|u+Metz|FR|49.12,6.18+Nancy|FR|48.69,6.18|u
Flanders;want;Europe;3;180;220;4-10,12;Ghent's castle, canals in Bruges and Rubens in Antwerp.;Ghent|BE|51.05,3.72|u+Bruges|BE|51.21,3.22|u+Antwerp|BE|51.22,4.4|u
Vienna, Graz, Ljubljana;want;Europe;4;220;280;4-10,12;A night train saves a hostel night. Vienna's natural history museum is a highlight.;Vienna|AT|48.21,16.37|u+Graz|AT|47.07,15.44|u+Ljubljana|SI|46.05,14.51|u
Three Baltic capitals;want;Europe;4;200;260;5-9;Three very different UNESCO old towns joined by cheap buses.;Tallinn|EE|59.44,24.75|u+Riga|LV|56.95,24.11|u+Vilnius|LT|54.69,25.28|u
Sarajevo to Kotor;want;Europe;6;320;430;4-6,9-10;Ottoman bazaars, the bridge at Mostar and a walled town on a fjord-like bay.;Sarajevo|BA|43.86,18.41+Mostar|BA|43.34,17.81|u+Kotor|ME|42.42,18.77|u
Transylvania;want;Europe;5;260;350;5-10;Saxon towns, fortified churches and Carpathian castles.;Sibiu|RO|45.79,24.15+Brașov|RO|45.66,25.61+Sighișoara|RO|46.22,24.79|u+Cluj-Napoca|RO|46.77,23.6
Budapest and Pécs;want;Europe;4;220;300;4-10,12;Danube views, thermal baths and early Christian tombs.;Budapest|HU|47.5,19.04|u+Pécs|HU|46.07,18.23|u
Bratislava and Levoča;want;Europe;4;200;280;4-10;A small capital, then Spiš Castle, one of Europe's largest castle ruins.;Bratislava|SK|48.15,17.11+Levoča|SK|49.03,20.59|u
Southern Italy;want;Europe;6;380;520;3-6,9-11;Naples and Pompeii, Puglia's trulli and Norman Palermo.;Naples|IT|40.85,14.27|u+Alberobello|IT|40.78,17.24|u+Palermo|IT|38.12,13.36|u
Classical Greece;want;Europe;5;330;460;3-6,9-11;The Acropolis, the oracle at Delphi and the theatre of Epidaurus.;Athens|GR|37.98,23.73|u+Delphi|GR|38.48,22.5|u+Epidaurus|GR|37.6,23.08|u
Copenhagen and Stockholm;want;Europe;4;380;520;5-9;Viking ships at Roskilde, royal palaces and island old towns.;Copenhagen|DK|55.68,12.57+Roskilde|DK|55.64,12.08|u+Stockholm|SE|59.33,18.07|u
Malta;want;Europe;4;260;380;3-6,9-11;Temples older than the pyramids and a fortress capital, all by bus.;Valletta|MT|35.9,14.51|u
Istanbul and Cappadocia;want;Asia;7;500;750;4-6,9-11;Byzantine and Ottoman layers, then cave churches cut into rock.;Istanbul|TR|41.01,28.96|u+Göreme|TR|38.64,34.83|u
Georgia;want;Asia;7;480;720;5-10;Hilltop monasteries, tower villages in the Caucasus and very low prices.;Tbilisi|GE|41.72,44.79+Mtskheta|GE|41.84,44.72|u+Ushguli|GE|42.92,43.01|u
Uzbekistan's Silk Road;want;Asia;8;850;1150;4-5,9-10;Turquoise domes in three trading cities on one railway line.;Samarkand|UZ|39.65,66.97|u+Bukhara|UZ|39.77,64.42|u+Khiva|UZ|41.38,60.36|u
India's Mughal cities;want;Asia;9;850;1200;1-3,11-12;The Taj Mahal, Delhi's tombs and Jaipur's forts.;Delhi|IN|28.61,77.21|u+Agra|IN|27.18,78.02|u+Jaipur|IN|26.92,75.79|u
Kathmandu Valley;want;Asia;8;900;1200;3-4,10-11;Three old royal cities with Himalayan views between them.;Kathmandu|NP|27.72,85.32|u+Bhaktapur|NP|27.67,85.43|u
Sri Lanka;want;Asia;9;900;1250;1-3,12;A rock fortress, a sacred city and a slow train through tea hills.;Sigiriya|LK|7.96,80.76|u+Kandy|LK|7.29,80.63|u+Galle|LK|6.03,80.22|u
Angkor and Luang Prabang;want;Asia;10;1050;1450;1-3,11-12;The great Khmer temples, then a quiet monastery town on the Mekong.;Angkor|KH|13.41,103.87|u+Luang Prabang|LA|19.89,102.13|u
Java's temples;want;Asia;8;1000;1400;5-9;Borobudur and Prambanan, both within reach of Yogyakarta.;Borobudur|ID|-7.61,110.2|u+Yogyakarta|ID|-7.8,110.37|u
Japan's old capitals;want;Asia;11;1400;2000;3-5,10-11;Kyoto's temples, Nara's giant Buddha, and Himeji Castle.;Kyoto|JP|35.01,135.77|u+Nara|JP|34.69,135.8|u+Himeji|JP|34.84,134.69|u+Hiroshima|JP|34.39,132.45|u
South Korea;want;Asia;8;1100;1500;4-5,9-11;Seoul's palaces and Gyeongju, a city built among royal burial mounds.;Seoul|KR|37.57,126.98|u+Gyeongju|KR|35.86,129.22|u
Beijing and Xi'an;want;Asia;9;1100;1550;4-5,9-10;The Great Wall, the Forbidden City and the Terracotta Army.;Beijing|CN|39.9,116.4|u+Xi'an|CN|34.34,108.94|u
Imperial Morocco;want;Africa and Middle East;7;430;650;3-5,10-11;Fez's medieval medina, Roman Volubilis and Marrakesh.;Fez|MA|34.06,-4.98|u+Volubilis|MA|34.07,-5.55|u+Marrakesh|MA|31.63,-7.99|u
Tunisia;want;Africa and Middle East;5;350;500;3-5,10-11;Carthage, holy Kairouan and a Roman amphitheatre at El Jem.;Tunis|TN|36.8,10.18|u+Kairouan|TN|35.68,10.1|u+El Jem|TN|35.3,10.71|u
Egypt along the Nile;want;Africa and Middle East;8;700;1050;1-3,11-12;The pyramids, then the temples and tombs of Luxor.;Giza|EG|29.98,31.13|u+Luxor|EG|25.69,32.64|u+Abu Simbel|EG|22.34,31.63|u
Jordan;want;Africa and Middle East;6;650;950;3-5,10-11;Petra on foot over two days, Roman Jerash and a night in Wadi Rum.;Petra|JO|30.33,35.44|u+Jerash|JO|32.28,35.89+Wadi Rum|JO|29.58,35.42|u
Mexico's lost cities;want;Americas;11;1150;1650;1-4,11-12;Teotihuacan, colonial Oaxaca and Maya Palenque.;Teotihuacan|MX|19.69,-98.84|u+Oaxaca|MX|17.07,-96.72|u+Palenque|MX|17.48,-92.05|u
Guatemala;want;Americas;9;1050;1450;1-4,11-12;Tikal's pyramids above the jungle and earthquake-worn Antigua.;Antigua|GT|14.56,-90.73|u+Tikal|GT|17.22,-89.62|u
Peru;want;Americas;12;1450;2050;5-9;Inca Cusco, the Sacred Valley and Machu Picchu.;Cusco|PE|-13.53,-71.97|u+Machu Picchu|PE|-13.16,-72.54|u+Lima|PE|-12.05,-77.04|u
Rio and Ouro Preto;want;Americas;10;1250;1750;4-9;Mountains meeting the sea, then a Baroque gold-rush town.;Rio de Janeiro|BR|-22.91,-43.17|u+Ouro Preto|BR|-20.39,-43.5|u
Québec City;want;Americas;6;900;1250;6-10;The only walled city north of Mexico, with French street life.;Québec City|CA|46.81,-71.21|u
Perth and the Coral Coast;want;Oceania;9;1700;2300;8-11;The Pinnacles, Kalbarri's gorges, pink Hutt Lagoon and Rottnest Island.;Perth|AU|-31.95,115.86+The Pinnacles|AU|-30.6,115.16+Kalbarri|AU|-27.71,114.17+Rottnest Island|AU|-32,115.52|u
London, Bath and Stonehenge;want;Europe;5;450;650;4-10;The Tower, free national museums, Roman baths and the stone circle.;London|GB|51.51,-.13|u+Bath|GB|51.38,-2.36|u+Stonehenge|GB|51.18,-1.83|u
Scotland;want;Europe;5;400;600;5-9;Edinburgh's castle ridge, then Highland lochs and Skye.;Edinburgh|GB|55.95,-3.19|u+Isle of Skye|GB|57.41,-6.19
Ireland;want;Europe;5;420;620;4-10;Dublin's Viking roots, Atlantic cliffs and the basalt columns in the north.;Dublin|IE|53.35,-6.26+Cliffs of Moher|IE|52.97,-9.43+Giant's Causeway|GB|55.24,-6.51|u
Iceland;want;Europe;6;800;1150;6-9;A rift valley parliament, glaciers and waterfalls along one ring road.;Reykjavík|IS|64.15,-21.94+Þingvellir|IS|64.26,-21.13|u+Jökulsárlón|IS|64.05,-16.18|u
Norwegian fjords;want;Europe;6;650;950;5-9;Bergen's wooden wharf, sheer fjord walls and the Lofoten peaks.;Oslo|NO|59.91,10.75+Bergen|NO|60.39,5.32|u+Geirangerfjord|NO|62.1,7.09|u+Lofoten|NO|68.15,13.76
Andalusia;want;Europe;6;350;500;3-5,10-11;The Alhambra, Córdoba's mosque-cathedral and Seville's royal palace.;Granada|ES|37.18,-3.6|u+Córdoba|ES|37.88,-4.78|u+Seville|ES|37.39,-5.99|u
Santiago de Compostela;want;Europe;3;180;280;5-10;The end of Europe's great pilgrim road.;Santiago de Compostela|ES|42.88,-8.54|u
Tenerife;want;Europe;6;380;560;1-12;Spain's highest volcano above a colonial old town.;Tenerife|ES|28.27,-16.64|u
Venice, Florence and Pisa;want;Europe;5;380;540;3-5,9-11;Three rival republics and most of the Renaissance.;Venice|IT|45.44,12.32|u+Florence|IT|43.77,11.26|u+Pisa|IT|43.72,10.4|u
Croatian coast;want;Europe;6;380;560;4-6,9-10;Diocletian's palace, Dubrovnik's walls and the Plitvice lakes.;Split|HR|43.51,16.44|u+Dubrovnik|HR|42.65,18.09|u+Plitvice Lakes|HR|44.88,15.62|u
Swiss Alps;want;Europe;4;380;560;6-9,12;The Matterhorn, the Jungfrau and Bern's arcaded old town.;Bern|CH|46.95,7.45|u+Jungfrau|CH|46.55,7.98|u+Zermatt|CH|46.02,7.75+Lucerne|CH|47.05,8.31
Salzburg and Hallstatt;want;Europe;3;200;290;4-10,12;A prince-archbishop's city and a lakeside salt-mining village.;Salzburg|AT|47.8,13.04|u+Hallstatt|AT|47.56,13.65|u
Normandy and the Loire;want;Europe;5;350;500;4-10;A tidal island abbey, then Renaissance châteaux.;Mont-Saint-Michel|FR|48.64,-1.51|u+Chambord|FR|47.62,1.52|u
Provence and the Riviera;want;Europe;5;330;480;4-6,9-10;Papal Avignon, Roman Arles and the seafront in Nice.;Avignon|FR|43.95,4.81|u+Arles|FR|43.68,4.63|u+Nice|FR|43.7,7.27|u
Greek islands and Meteora;want;Europe;8;550;800;4-6,9-10;Santorini's crater rim, Minoan Knossos and monasteries on rock towers.;Santorini|GR|36.39,25.46+Knossos|GR|35.3,25.16|u+Meteora|GR|39.71,21.63|u
Albania and Lake Ohrid;want;Europe;7;380;540;5-10;Ottoman hill towns and one of Europe's oldest lakes.;Berat|AL|40.7,19.95|u+Gjirokastër|AL|40.08,20.14|u+Ohrid|MK|41.12,20.8|u
Bulgaria;want;Europe;5;260;370;4-10;Rila's painted monastery and Plovdiv's Roman theatre.;Sofia|BG|42.7,23.32|u+Rila Monastery|BG|42.13,23.34|u+Plovdiv|BG|42.14,24.75
Warsaw and Gdańsk;want;Europe;4;200;280;4-10,12;A rebuilt capital, a Hanseatic port and the huge brick castle at Malbork.;Warsaw|PL|52.23,21.01|u+Gdańsk|PL|54.35,18.65+Malbork|PL|54.04,19.03|u
Cyprus;want;Europe;5;320;460;3-5,10-11;Roman mosaics and rock-cut tombs beside the sea.;Paphos|CY|34.77,32.42|u
Armenia;want;Asia;6;480;700;5-6,9-10;Cliffside monasteries facing Mount Ararat.;Yerevan|AM|40.18,44.51+Geghard|AM|40.14,44.82|u
Baku;want;Asia;4;450;650;4-6,9-10;A walled old city and ancient rock carvings at Gobustan.;Baku|AZ|40.37,49.84|u
Ephesus and Pamukkale;want;Asia;5;350;500;4-6,9-11;A great Roman city and white travertine terraces.;Ephesus|TR|37.94,27.34|u+Pamukkale|TR|37.92,29.12|u
Kyrgyzstan;want;Asia;9;800;1100;6-9;Yurt stays, mountain lakes and Silk Road passes.;Bishkek|KG|42.87,74.59+Issyk-Kul|KG|42.45,77.2
Mongolia;want;Asia;10;1200;1650;6-9;Steppe camps and the site of Genghis Khan's capital.;Ulaanbaatar|MN|47.89,106.91+Kharkhorin|MN|47.2,102.84|u
Hạ Long Bay;want;Asia;3;150;250;3-4,10-11;Limestone islands seen from an overnight boat. Price is an add-on to a trip to Vietnam.;Hạ Long Bay|VN|20.91,107.18|u
Thailand;want;Asia;11;1000;1400;1-3,11-12;Bangkok's temples, two ruined capitals and Chiang Mai.;Bangkok|TH|13.75,100.5+Ayutthaya|TH|14.35,100.57|u+Sukhothai|TH|17.02,99.7|u+Chiang Mai|TH|18.79,98.98
Singapore and Malaysia;want;Asia;10;1000;1400;1-3,6-9;Three trading ports and the Petronas Towers, linked by cheap buses.;Singapore|SG|1.29,103.85|u+Malacca|MY|2.19,102.25|u+Kuala Lumpur|MY|3.14,101.69+George Town|MY|5.41,100.33|u
Bali and Komodo;want;Asia;11;1150;1600;5-9;Rice terraces, water temples and the world's largest lizards.;Ubud|ID|-8.51,115.26|u+Komodo|ID|-8.55,119.49|u
Philippines;want;Asia;12;1200;1650;1-4,12;Banaue's rice terraces, old Manila and Palawan's lagoons.;Manila|PH|14.59,120.98|u+Banaue|PH|16.93,121.06|u+Palawan|PH|10.17,118.92|u
Tokyo, Fuji and Nikkō;want;Asia;8;1250;1750;3-5,10-11;The biggest city on Earth, its sacred volcano and gilded shrines.;Tokyo|JP|35.68,139.69|u+Mount Fuji|JP|35.36,138.73|u+Nikkō|JP|36.76,139.6|u
Taiwan;want;Asia;9;1150;1550;3-5,10-11;Imperial treasures, night markets and Tainan's old temples.;Taipei|TW|25.03,121.57+Tainan|TW|22.99,120.21
Hong Kong and Macau;want;Asia;6;900;1250;3-4,10-12;A vertical harbour city beside a Portuguese old town.;Hong Kong|HK|22.32,114.17+Macau|MO|22.19,113.54|u
Shanghai, Suzhou, Hangzhou;want;Asia;8;1000;1400;3-5,9-11;Skyline, classical gardens and West Lake, all by fast train.;Shanghai|CN|31.23,121.47+Suzhou|CN|31.3,120.62|u+Hangzhou|CN|30.27,120.15|u
Southern China's landscapes;want;Asia;11;1200;1650;4-5,9-10;Sandstone pillars, karst rivers and giant pandas.;Chengdu|CN|30.57,104.07|u+Zhangjiajie|CN|29.35,110.45|u+Guilin|CN|25.27,110.29|u
Dunhuang;want;Asia;8;1150;1550;5-6,9-10;Buddhist cave paintings at the edge of the desert.;Dunhuang|CN|40.14,94.66|u
Varanasi and Khajuraho;want;Asia;8;850;1200;1-3,11-12;Dawn on the Ganges and finely carved temples.;Varanasi|IN|25.32,82.99+Khajuraho|IN|24.85,79.93|u
South India;want;Asia;12;950;1350;1-2,11-12;Mumbai, the ruined capital at Hampi and Kerala's coast.;Mumbai|IN|19.08,72.88|u+Hampi|IN|15.34,76.46|u+Kochi|IN|9.93,76.27
Bhutan;want;Asia;6;2000;2800;3-5,10-11;The Tiger's Nest monastery. A daily visitor fee makes it costly.;Paro|BT|27.43,89.42
Maldives;want;Asia;7;1100;1600;1-4,12;Coral islands. Local guesthouses keep it affordable.;Maldives|MV|4.18,73.51
Dubai and Abu Dhabi;want;Africa and Middle East;5;600;850;1-3,11-12;The tallest tower, the Louvre's Gulf branch and a grand mosque.;Dubai|AE|25.2,55.27+Abu Dhabi|AE|24.45,54.38
Oman;want;Africa and Middle East;7;800;1150;1-3,11-12;Desert forts, wadis and dunes.;Muscat|OM|23.59,58.41+Bahla|OM|22.96,57.3|u
AlUla;want;Africa and Middle East;5;850;1250;1-3,11-12;Hegra's Nabataean tombs, Petra's quieter sister.;AlUla|SA|26.61,37.92|u
Serengeti and Zanzibar;want;Africa and Middle East;10;1900;2700;1-2,6-10;The great migration, Ngorongoro crater and a Swahili stone town.;Serengeti|TZ|-2.33,34.83|u+Ngorongoro|TZ|-3.24,35.49|u+Kilimanjaro|TZ|-3.07,37.35|u+Zanzibar|TZ|-6.16,39.19|u
Kenya;want;Africa and Middle East;9;1500;2200;1-2,7-10;Big cats in the Maasai Mara and a fort on the coast.;Nairobi|KE|-1.29,36.82+Maasai Mara|KE|-1.49,35.14+Mombasa|KE|-4.05,39.67|u
Cape Town and Kruger;want;Africa and Middle East;11;1300;1850;3-5,9-11;Table Mountain, Robben Island and a self-drive safari.;Cape Town|ZA|-33.92,18.42|u+Kruger|ZA|-23.99,31.55
Victoria Falls and Okavango;want;Africa and Middle East;9;1700;2500;5-9;The world's widest curtain of water, then an inland delta.;Victoria Falls|ZW|-17.92,25.86|u+Okavango Delta|BW|-19.28,22.79|u
Namibia;want;Africa and Middle East;11;1400;2000;5-10;Red dunes at Sossusvlei and animals at Etosha's waterholes.;Sossusvlei|NA|-24.73,15.29|u+Etosha|NA|-18.86,16.33
Madagascar;want;Africa and Middle East;13;1600;2300;5-10;Giant baobabs and lemurs found nowhere else.;Avenue of the Baobabs|MG|-20.25,44.42
Ghana's coast;want;Africa and Middle East;8;1000;1400;1-3,11-12;The castles that tell the story of the slave trade.;Cape Coast|GH|5.1,-1.24|u
Senegal;want;Africa and Middle East;7;800;1150;1-4,11-12;Gorée Island and lively Dakar.;Dakar|SN|14.72,-17.47|u
Mauritius;want;Africa and Middle East;8;1200;1700;5-11;Lagoons and the mountain refuge of Le Morne.;Mauritius|MU|-20.35,57.55|u
New York to Washington;want;Americas;8;1200;1700;4-6,9-11;Manhattan, Independence Hall and free Smithsonian museums.;New York|US|40.71,-74.01|u+Philadelphia|US|39.95,-75.17|u+Washington, D.C.|US|38.91,-77.04
Chicago and New Orleans;want;Americas;8;1200;1700;4-5,9-11;The first skyscrapers and the birthplace of jazz.;Chicago|US|41.88,-87.63|u+New Orleans|US|29.95,-90.07
California and the Grand Canyon;want;Americas;12;1700;2400;4-6,9-10;San Francisco, Yosemite, Los Angeles and the great canyon.;San Francisco|US|37.77,-122.42+Yosemite|US|37.87,-119.54|u+Los Angeles|US|34.05,-118.24|u+Grand Canyon|US|36.1,-112.11|u
Yellowstone;want;Americas;8;1500;2100;6-9;Geysers, hot springs and bison in the oldest national park.;Yellowstone|US|44.43,-110.59|u
Hawaii;want;Americas;9;1900;2700;4-6,9-11;Active volcanoes and Pearl Harbor.;Hawaii Volcanoes|US|19.42,-155.29|u+Honolulu|US|21.31,-157.86
Vancouver and the Rockies;want;Americas;10;1600;2300;6-9;Pacific city, then turquoise lakes at Banff.;Vancouver|CA|49.28,-123.12+Banff|CA|51.18,-115.57|u
Toronto and Niagara Falls;want;Americas;6;950;1350;5-10;Canada's largest city and its most famous waterfall.;Toronto|CA|43.65,-79.38+Niagara Falls|CA|43.09,-79.08
Mexico City and Yucatán;want;Americas;11;1100;1600;1-4,11-12;Aztec foundations, Chichén Itzá and Maya cliffs above the Caribbean.;Mexico City|MX|19.43,-99.13|u+Chichén Itzá|MX|20.68,-88.57|u+Tulum|MX|20.21,-87.47
Cuba;want;Americas;10;1150;1600;1-4,11-12;Faded colonial Havana and the sugar town of Trinidad.;Havana|CU|23.11,-82.37|u+Trinidad|CU|21.8,-79.98|u
Dominican Republic;want;Americas;7;850;1200;1-4,12;The first European city in the Americas.;Santo Domingo|DO|18.47,-69.88|u
Costa Rica and Panama;want;Americas;12;1300;1850;1-4,12;Rainforest volcanoes, then the canal and old Panama.;La Fortuna|CR|10.47,-84.64+Panama City|PA|8.98,-79.52|u
Colombia;want;Americas;11;1050;1500;1-3,7-8,12;Walled Cartagena, Bogotá's gold and Medellín's hills.;Cartagena|CO|10.42,-75.55|u+Bogotá|CO|4.71,-74.07+Medellín|CO|6.24,-75.58
Quito and the Galápagos;want;Americas;11;1900;2700;1-6,12;A Baroque capital and the islands that shaped Darwin's thinking.;Quito|EC|-.22,-78.51|u+Galápagos Islands|EC|-.74,-90.32|u
Bolivia;want;Americas;11;1300;1800;5-10;The largest salt flat and the silver mountain at Potosí.;Salar de Uyuni|BO|-20.13,-67.49+Potosí|BO|-19.58,-65.75|u+Sucre|BO|-19.03,-65.26|u
Atacama and Valparaíso;want;Americas;11;1400;2000;3-5,9-11;The driest desert, clear skies and a hillside port.;Atacama Desert|CL|-22.91,-68.2+Valparaíso|CL|-33.05,-71.61|u
Easter Island;want;Americas;8;1900;2700;4-6,9-11;Nearly 900 stone moai, far out in the Pacific.;Easter Island|CL|-27.12,-109.35|u
Patagonia;want;Americas;12;1800;2500;1-3,11-12;Granite towers and a glacier that calves into a lake.;Torres del Paine|CL|-50.94,-72.98+Perito Moreno Glacier|AR|-50.5,-73.14|u+Ushuaia|AR|-54.8,-68.3
Buenos Aires and Iguazú;want;Americas;9;1300;1850;3-5,9-11;Tango neighbourhoods and 275 waterfalls in one place.;Buenos Aires|AR|-34.6,-58.38+Iguazú Falls|AR|-25.69,-54.44|u
Salvador and the Amazon;want;Americas;11;1400;2000;7-11;Afro-Brazilian Bahia, then the rainforest from Manaus.;Salvador|BR|-12.97,-38.51|u+Manaus|BR|-3.12,-60.02
Eastern Australia;want;Oceania;14;1900;2700;4-5,8-10;Sydney's opera house, Melbourne and the largest coral reef.;Sydney|AU|-33.87,151.21|u+Melbourne|AU|-37.81,144.96|u+Great Barrier Reef|AU|-16.92,145.99|u
Uluru;want;Oceania;4;900;1300;5-9;The sacred red rock. Price is an add-on from another Australian city.;Uluru|AU|-25.34,131.04|u
New Zealand;want;Oceania;15;2200;3100;1-4,11-12;Volcanoes, Māori culture at Rotorua and southern fjords.;Auckland|NZ|-36.85,174.76+Rotorua|NZ|-38.14,176.25+Tongariro|NZ|-39.2,175.6|u+Queenstown|NZ|-45.03,168.66+Milford Sound|NZ|-44.67,167.93|u
Fiji;want;Oceania;9;1900;2700;5-10;Reefs, village stays and the old port of Levuka.;Levuka|FJ|-17.68,178.83|u
French Polynesia;want;Oceania;10;2600;3600;5-10;Lagoons and volcanic peaks, with guesthouses on the smaller islands.;Tahiti|PF|-17.55,-149.56+Bora Bora|PF|-16.5,-151.74
Liechtenstein;want;Europe;2;150;230;4-10,12;A castle above tiny Vaduz. Sleep across the border in Feldkirch, where beds are cheaper.;Vaduz|LI|47.14,9.52
Belgrade and Novi Sad;want;Europe;4;230;320;4-10;Two Danube fortresses and lively, inexpensive cities.;Belgrade|RS|44.82,20.46+Novi Sad|RS|45.25,19.85
Kosovo;want;Europe;3;200;290;4-10;Ottoman Prizren and medieval Serbian Orthodox monasteries.;Prizren|XK|42.21,20.74|u
Moldova;want;Europe;3;220;310;4-10;Monastery caves at Orheiul Vechi and huge wine cellars near Chișinău.;Chișinău|MD|47.01,28.86
Andorra;want;Europe;3;220;320;5-10,12;Romanesque churches in a Pyrenees microstate, by bus from Barcelona.;Andorra la Vella|AD|42.51,1.52|u
San Marino;want;Europe;2;170;260;4-10;Three towers on a ridge in one of the world's oldest republics.;San Marino|SM|43.94,12.45|u
Monaco;want;Europe;1;110;180;4-10;The old town on its rock. Sleep in Nice and take the train.;Monaco|MC|43.73,7.42`;
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CC=window.CC||{},HL=window.HL||{},PH=window.PH||{};for(const c in CC)CN[c]??=CC[c][0];
const slug=s=>s.replace(/đ/gi,'d').normalize('NFD').replace(/[^\w ]/g,'').toLowerCase().replace(/ +/g,'-').replace('ł','l');
const Ml=l=>1.25*Math.asinh(Math.tan(.8*l*Math.PI/180)),KK=1000/(2*Math.PI),H=(Ml(80)-Ml(-56))*KK;
const xy=(a,o)=>[(o+180)/360*1000,(Ml(80)-Ml(a))*KK];
const P=[],by={};
const add=(l,s,t)=>{const[n,c,g,u]=l.split('|'),[a,o]=g.split(',').map(Number),[x,y]=xy(a,o),p={id:slug(n)+'-'+c.toLowerCase(),n,c,x,y,u:!!u,base:s,s,t,f:0};P.push(p);by[p.id]=p;return p};
BEEN.split('\n').forEach(l=>add(l,'been'));
const mset=s=>{const r=new Set;s.split(',').forEach(q=>{const[a,b=a]=q.split('-').map(Number);for(let i=a;i<=b;i++)r.add(i)});return r};
const MN='January February March April May June July August September October November December'.split(' ');
const mtxt=s=>s.split(',').map(q=>q.split('-').map(m=>MN[m-1].slice(0,3)).join('–')).join(', ');
const R=TRIPS.split('\n').map((l,i)=>{const[n,s,r,k,lo,hi,m,w,pl]=l.split(';'),t={i,n,s,r,k:+k,lo:+lo,hi:+hi,m:mset(m),mt:mtxt(m),w};t.p=pl.split('+').map(q=>add(q,s,t));return t});
// Visited places that also belong to a trip
['shanghai-cn','melbourne-au','sydney-au','singapore-sg','seoul-kr'].forEach(i=>by[i].s=by[i].base='been');
$('mon').insertAdjacentHTML('beforeend',MN.map((m,i)=>`<option value="${i+1}">${m}</option>`).join(''));

const KIND={dream:'Dream trips',break:'Europe breaks',day:'Day trips'},ST={been:1,want:1},show={been:1,dream:1,break:1,day:0};
const regOf=p=>p.c==='LU'?'Europe':p.t&&p.c!=='DE'?p.t.r:CC[p.c]?.[1]||'Europe';
const kindT=t=>!t.k?'day':/^(Germany|Europe)$/.test(t.r)?'break':'dream';
const kind=p=>p.t?kindT(p.t):/^(Germany|Europe)$/.test(regOf(p))?'break':'dream';
const group=p=>p.s==='been'?'been':kind(p),stars=()=>P.filter(p=>p.f).sort((a,b)=>a.f-b.f);
let tab='break',draft=null,aim=false,cities=null,sel=null,hit=-1,all=false,db=null,canSave=null,last=null,T=d3.zoomIdentity,filt=R;
const money=t=>`€${t.lo}–${t.hi}`,nights=t=>t.k?`${t.k} night${t.k>1?'s':''}`:'Day trip';

// Map
const svg=d3.select('#map'),land=$('land'),pins=$('pins');
land.innerHTML=(window.MAP||[]).map(([c,n,d])=>`<path data-c="${c}" d="${d}"><title>${esc(n)}</title></path>`).join('');
const STAR='M0-10L2.6-3.2 9.8-3 4 1.5 6.1 8.4 0 4.4-6.1 8.4-4 1.5-9.8-3-2.6-3.2Z';
const dot=p=>{pins.insertAdjacentHTML('beforeend',`<g><circle r="5"/><path class="st" d="${STAR}"/><text x="9" y="4.5">${esc(p.n)}</text></g>`);p.g=pins.lastChild};P.forEach(dot);
const size=()=>[$('map').clientWidth,$('map').clientHeight];
const place=()=>{const[w,h]=size(),r=Math.max(3,Math.min(7,2.6+T.k*.35)),used=[];
 land.setAttribute('transform',T);
 const on=p=>show[group(p)]||p.f||p===sel;
 const dots=[];[...P].sort((a,b)=>(b===sel)-(a===sel)||!!b.f-!!a.f||(kind(b)==='dream')-(kind(a)==='dream')).forEach(p=>{const[x,y]=T.apply([p.x,p.y]);p.sx=x;p.sy=y;const inn=x>-20&&x<w+20&&y>-20&&y<h+20;
  p.g.lastChild.style.display='none';p.g.style.display=on(p)&&inn?'':'none';p.g.setAttribute('transform',`translate(${x},${y})`);p.g.setAttribute('class',p.s+' '+kind(p)+(p.f?' star':'')+(p===sel?' sel':''));
  p.g.firstChild.setAttribute('r',p===sel?r+3:kind(p)==='day'?r*.7:r);if(inn&&on(p))dots.push(p)});
 dots.forEach(p=>{const x=p.sx,y=p.sy;const tx=p.g.lastChild;let ok=false;
  {const b=[x+6,y-9,x+14+p.n.length*7.6,y+9];ok=b[2]<w&&!used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1])&&!dots.some(q=>q!==p&&q.sx>b[0]-r&&q.sx<b[2]+r&&q.sy>b[1]-r+3&&q.sy<b[3]+r-3);if(ok)used.push(b)}
  tx.style.display=ok?'':'none'})};
const zoom=d3.zoom().scaleExtent([.3,60]).translateExtent([[0,0],[1000,H]]).on('zoom',e=>{T=e.transform;place()});
svg.call(zoom).on('dblclick.zoom',null);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fly=(cx,cy,k,ms=700,up=.5)=>{const[w,h]=size(),t=d3.zoomIdentity.translate(w/2,h*up).scale(k).translate(-cx,-cy);(calm||!ms?svg:svg.transition().duration(ms)).call(zoom.transform,t)};
const box=(la1,lo1,la2,lo2,ms)=>{const a=xy(la1,lo1),b=xy(la2,lo2),[w,h]=size();fly((a[0]+b[0])/2,(a[1]+b[1])/2,Math.min(w/(b[0]-a[0]),h/(b[1]-a[1])),ms)};
const VIEWS={World:[79,-179,-55,179],Europe:[64,-11,35,36],Germany:[55,5.5,47.3,15.2],Asia:[50,60,-10,146],'Africa and Middle East':[42,-12,8,62],Americas:[52,-125,-30,-33],Oceania:[-8,108,-48,179.9]};
$('views').innerHTML='<button class="add" id="addb">Add a place</button>'+Object.keys(VIEWS).map(v=>`<button data-v="${v}">${v}</button>`).join('')+'<button data-z="1.8" aria-label="Zoom in">+</button><button data-z=".55" aria-label="Zoom out">−</button>';
$('views').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='addb'){adding(!aim);$('wrap').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});return}if(b.dataset.v){pick(null);box(...VIEWS[b.dataset.v])}else svg.transition().duration(calm?0:250).call(zoom.scaleBy,+b.dataset.z)};
const start=()=>{const[w,h]=size(),k=Math.max(w/1000,h/H);fly(w<700?545:500,H*.46,k,0)};
svg.on('click',e=>{const[x,y]=d3.pointer(e);
 if(aim){const[mx,my]=T.invert([x,y]),q=(Ml(80)-my/KK)/1.25,la=Math.atan(Math.sinh(q))/.8*180/Math.PI,el=e.target.closest?.('[data-c]');
  if(!el?.dataset.c){say('Tap a spot on land');return}
  draft={n:'',c:el.dataset.c,la:+la.toFixed(3),lo:+(mx/1000*360-180).toFixed(3),tap:1};card();$('dn').focus();return}
 let b=null,d=24;P.forEach(p=>{if(p.g.style.display==='none')return;const q=Math.hypot(p.sx-x,p.sy-y);if(q<d){d=q;b=p}});pick(b)});
let lw=0;const ro=new ResizeObserver(()=>{const w=size()[0];if(w!==lw){lw=w;start()}else place()});ro.observe($('map'));

// Selected place
// Photos sit twelve to a sheet, 4 across and 3 down: [sheet, cell, subject, author, licence, licence link, Commons file]
const gal=p=>{const l=PH[p.n+'|'+p.c];if(!l)return'';const lk=(u,t)=>/^https:\/\//.test(u)?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`:esc(t);
 return `<div class="gal"><div tabindex="0" aria-label="Photos of ${esc(p.n)}">${l.map(([s,c,t,a,li,lu,f])=>`<figure><div class="im" role="img" aria-label="${esc(t)}" style="background-image:url(p/${+s}.webp);background-position:${c%4/3*100}% ${(c>>2)/2*100}%"></div><figcaption>${esc(t)}. Photo: ${lk('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f),a)}, ${lk(lu,li)}, cropped</figcaption></figure>`).join('')}</div>${l.length>1?'<button class="pv" data-g="-1" aria-label="Previous photo">‹</button><button class="nx" data-g="1" aria-label="Next photo">›</button>':''}</div>`};
const card=()=>{const c=$('card');$('map').classList.toggle('aim',aim);c.hidden=!sel&&!aim;if(c.hidden)return;
 if(aim){if(draft){c.innerHTML=`<button class="x" data-a="x" aria-label="Close">×</button><h3>${draft.tap?'New place':esc(draft.n)}</h3><p>${esc(CN[draft.c]||'')}</p>${draft.tap?'<label for="dn">Name</label><input id="dn" maxlength="50">':''}<div class="act"><button class="main" data-a="add-want">Want to go</button><button data-a="add-been">Been there</button></div>`}
  else if(!$('cq')){c.innerHTML='<button class="x" data-a="x" aria-label="Close">×</button><h3>Add a place</h3><label for="cq">Search for a town or city</label><input id="cq" type="search" autocomplete="off"><div id="sug"></div><p>Or tap its spot on the map.</p>';load()}return}
 const p=sel,t=p.t;
 c.innerHTML=`<button class="x" data-a="x" aria-label="Close">×</button><h3>${esc(p.n)}</h3><p>${esc(CN[p.c]||'')}${p.u?', UNESCO site':''}${t?`<br>${esc(t.n)}: ${nights(t).toLowerCase()}, ${money(t)}`:''}</p>${p.own?'':gal(p)}${HL[p.n]&&!p.own?`<ul>${HL[p.n].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<a href="https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=${encodeURIComponent(p.n+' '+(CN[p.c]||''))}" target="_blank" rel="noopener">More photos online</a><div class="act">${p.s==='been'?'<button data-a="want">Not been yet</button>':'<button class="main" data-a="been">I’ve been here</button>'}${p.f?'<button data-a="unstar">Take out of top 10</button>':p.s==='want'?'<button data-a="star">Add to top 10</button>':''}${p.own?'<button data-a="del">Remove</button>':''}</div>`};
const load=async()=>{if(cities)return;try{const r=await fetch('cities.json');cities=(await r.json()).map(x=>[...x,fold(x[0])]);suggest()}catch(e){if($('sug'))$('sug').textContent='Search isn’t available here. Tap the map instead.'}};
let found=[];const suggest=()=>{if(!$('cq'))return;const q=fold($('cq').value.trim());found=[];if(q.length<2){$('sug').innerHTML='';return}if(!cities){$('sug').textContent='Loading towns…';return}
 const own=P.filter(p=>fold(p.n).includes(q)).slice(0,3);found=[...own,...cities.filter(c=>c[4].startsWith(q)&&!own.some(p=>p.c===c[1]&&fold(p.n)===c[4])).slice(0,8)];
 $('sug').innerHTML=found.map((f,i)=>`<button data-i="${i}">${esc(f.n||f[0])} <span>${esc(CN[f.c||f[1]]||'')}${f.n?', on your map':''}</span></button>`).join('')||'No match. Tap the map instead.'};
const adding=v=>{aim=v;draft=null;if(v){sel=null;$('card').innerHTML=''}card();place();if(v)$('cq').focus({preventScroll:true})};
const pick=(p,go)=>{aim=false;draft=null;sel=p;card();place();if(p&&go){fly(p.x,p.y,Math.max(T.k,size()[0]/110),700);$('wrap').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})}};
$('card').addEventListener('input',e=>{if(e.target.id==='cq')suggest()});
$('card').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
 if(b.dataset.g){const s=b.parentNode.firstChild,n=s.children.length,i=Math.round(s.scrollLeft/s.clientWidth);s.children[(i+ +b.dataset.g+n)%n].scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest',inline:'start'});return}
 if(b.dataset.i){const f=found[b.dataset.i];if(f.n)pick(f,true);else{draft={n:f[0],c:f[1],la:f[2],lo:f[3]};card();const[x,y]=xy(f[2],f[3]);fly(x,y,Math.max(T.k,size()[0]/110),700)}}
 else if(a==='x'){aim=false;pick(null)}else if(a==='star')star(sel);else if(a==='unstar')change(sel,{f:0},`${sel.n} left your top 10`);
 else if(a==='del')drop(sel);else if(a?.startsWith('add-'))create(a.slice(4));else if(a)change(sel,{s:a},a==='been'?`${sel.n} ticked off`:`${sel.n} is back on the list`)};

// Saving: one small document per changed place
let tm;const say=(m,undo)=>{$('msg').hidden=false;$('msg').firstChild.textContent=m;$('msg').lastChild.hidden=!undo;clearTimeout(tm);tm=setTimeout(()=>$('msg').hidden=true,6000)};
let line=Promise.resolve();const busy={};
const send=(p,gone)=>{if(!db){say('This change won’t be saved in this view',true);return Promise.resolve(true)}
 const d={s:p.s,...(p.f?{f:p.f}:{}),...(p.own?{n:p.n,c:p.c,la:p.la,lo:p.lo}:{})};
 const r=line.then(()=>gone?db.doc('places/'+p.id).delete():db.doc('places/'+p.id).set(d)).then(()=>true,()=>{say('Couldn’t save that. This browser may be blocking storage or be full.');return false});line=r;busy[p.id]=(busy[p.id]||0)+1;r.then(()=>{busy[p.id]--});return r};
const change=async(p,o,msg)=>{const old={s:p.s,f:p.f};Object.assign(p,o);draw();if(msg){last=()=>change(p,old);say(msg,true)}if(!await send(p)){Object.assign(p,old);draw()}};
const star=async p=>{const l=stars();if(l.length>9){say('Your top 10 is full. Take one out first.');return}await change(p,{f:(l.at(-1)?.f||0)+1},`${p.n} is in your top 10`)};
const attach=d=>{const[x,y]=xy(d.la,d.lo),p={id:d.id,n:d.n,c:d.c,la:d.la,lo:d.lo,x,y,u:false,base:'want',s:d.s,f:d.f||0,own:true};P.push(p);by[p.id]=p;dot(p);return p};
const detach=p=>{p.g.remove();P.splice(P.indexOf(p),1);delete by[p.id];if(sel===p)sel=null};
const create=async s=>{const n=(draft.tap?$('dn').value:draft.n).trim();if(!n){$('dn').focus();say('Give the place a name first');return}
 const p=attach({...draft,n,s,id:'own-'+Date.now().toString(36)});aim=false;draft=null;sel=p;draw();last=()=>drop(p);say(`${n} added`,true);if(!await send(p)){detach(p);draw()}};
const drop=async p=>{const d={id:p.id,n:p.n,c:p.c,la:p.la,lo:p.lo,s:p.s,f:p.f};detach(p);draw();last=()=>{const q=attach(d);draw();send(q)};say(`${p.n} removed`,true);if(!await send(p,true)){attach(d);draw()}};
$('msg').lastChild.onclick=()=>{const u=last;last=null;$('msg').hidden=true;u?.()};
const EIGHT=['petra-jo','kyoto-jp','samarkand-uz','machu-picchu-pe','angkor-kh','istanbul-tr','luxor-eg','fez-ma'];
$('ten').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=by[b.dataset.id];
 if(b.dataset.eight){EIGHT.forEach((id,i)=>{by[id].f=i+1});draw();EIGHT.forEach(id=>send(by[id]));say('Eight places added. Reorder them as you like.')}
 else if(b.dataset.up){const l=stars(),i=l.indexOf(p),q=l[i-1];if(q){const a=p.f;change(p,{f:q.f});change(q,{f:a})}}
 else if(b.dataset.off)change(p,{f:0},`${p.n} left your top 10`);else pick(p,true)};
const ten=()=>{const l=stars();$('ten').innerHTML=l.length?`<ol>${l.map((p,i)=>`<li><b>${i+1}</b><button class="nm${p.s==='been'?' seen':''}" data-id="${p.id}">${esc(p.n)}<span>${esc(CN[p.c]||'')}${p.t?`, ${nights(p.t).toLowerCase()}, ${money(p.t)}`:''}</span></button><button class="ic" data-up="1" data-id="${p.id}" aria-label="Move ${esc(p.n)} up"${i?'':' disabled'}>↑</button><button class="ic" data-off="1" data-id="${p.id}" aria-label="Take ${esc(p.n)} out">×</button></li>`).join('')}</ol>`
 :'<p>Tap any place and choose “Add to top 10”. Or start with Petra, Kyoto, Samarkand, Machu Picchu, Angkor, Istanbul, Luxor and Fez, then swap out the ones that matter less.</p><button class="st8" data-eight="1">Start with these eight</button>'};

// Trips and budget, kept only in this browser, never in the published files. Money is in euros for everyone on the trip.
let TR=null,BU=null;const LIVE=['booked','planned','draft'],TS={booked:'Booked',planned:'Planned',draft:'Draft',idea:'No date yet',done:'Done',dropped:'Dropped'};
const eur=n=>'€'+Math.round(n).toLocaleString('en-US'),rng=(a,b)=>a===b?eur(a):eur(a)+'–'+Math.round(b).toLocaleString('en-US');
const amt=t=>Number.isFinite(t.cost)?[t.cost,t.cost]:Number.isFinite(t.lo)?[t.lo,t.hi??t.lo]:null;
const dt=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)},fd=(d,y)=>d.getDate()+' '+MN[d.getMonth()].slice(0,3)+(y?' '+d.getFullYear():'');
const when=t=>t.when||(t.start?(t.end?`${fd(dt(t.start))} – ${fd(dt(t.end),1)}`:fd(dt(t.start),1)):'');
const soon=t=>{if(!t.start||t.when||!LIVE.includes(t.st))return'';const n=new Date;n.setHours(0,0,0,0);const d=Math.round((dt(t.start)-n)/864e5);return d>1?`in ${d} days`:d===1?'tomorrow':d===0?'today':dt(t.end||t.start)<n?'over, mark it as done':'under way'};
const planC=()=>new Set((TR||[]).filter(t=>LIVE.includes(t.st)).flatMap(t=>(t.places||[]).map(i=>by[i]?.c)));
const mine=()=>{if(!TR||$('tl').contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
 const Y=TR.filter(t=>t.pot==='short'&&(LIVE.includes(t.st)||t.st==='done')&&String(t.start||'').startsWith(String(BU?.year))&&amt(t)).sort((a,b)=>a.start<b.start?-1:1);
 if(BU){const L=BU.limit,firm=Y.filter(t=>t.st!=='draft'),dr=Y.filter(t=>t.st==='draft'),s=(l,i)=>l.reduce((a,t)=>a+amt(t)[i],0),left=L-s(firm,1),a=s(dr,0)-left,b=s(dr,1)-left;
  $('ms').innerHTML=`Short trips in ${+BU.year}, for two people: <b>${rng(s(firm,0),s(firm,1))}</b> of ${eur(L)} is planned, so <b>${left>=0?eur(left)+' is left':eur(-left)+' over'}</b>.`+(dr.length?` ${esc(dr.map(t=>t.n).join(' and '))} as drafted would ${a>0?`put you <b>${rng(a,b)} over</b>`:b>0?`take all of it, or up to <b>${eur(b)} over</b>`:`leave ${rng(-b,-a)}`}.`:'');
  const mx=Math.max(L,s(Y,1))*1.02;let c=0;$('wf').innerHTML=Y.map(t=>{const[x,y]=amt(t),o=c;c+=x;return `<div><span>${esc(t.n)}</span><span class="tr"><i class="${t.st==='draft'?'dr':''}" style="left:${o/mx*100}%;width:${x/mx*100}%"></i><u style="left:${L/mx*100}%"></u></span><span>${rng(x,y)}</span></div>`}).join('');
  $('mv').textContent=`The red line is your ${eur(L)} limit. Striped means a draft. ${BU.note||''}`}
 const G=[['Coming up',t=>LIVE.includes(t.st),1],['No date yet',t=>t.st==='idea',1],['Done',t=>t.st==='done',-1],['Dropped',t=>t.st==='dropped',1]];
 $('tl').innerHTML=G.map(([n,f,d])=>{const l=TR.filter(f).sort((a,b)=>(String(a.start||'')<String(b.start||'')?-1:1)*d);return l.length?`<h3>${n}</h3><div class="gr">${l.map(t=>{const m=amt(t);
  return `<article class="${t.st==='dropped'?'off':''}"><button class="nm" data-t="${esc(t.id)}">${esc(t.n)}</button><div class="mt">${m?`<b>${rng(...m)}</b>`:''}<span>${esc(when(t))}</span>${LIVE.includes(t.st)?`<span>${TS[t.st]}</span>`:''}<span>${soon(t)}</span></div>${(t.items||[]).length?`<p>${t.items.map(x=>esc(x[0])+' '+eur(+x[1])).join(', ')}</p>`:''}${t.note?`<p>${esc(t.note)}</p>`:''}${LIVE.includes(t.st)?`<button class="go ghost" data-d="${esc(t.id)}">Mark as done</button>`:''}${t.st==='done'?`<label for="cost-${esc(t.id)}">What it cost, €<input type="number" min="0" step="1" inputmode="numeric" id="cost-${esc(t.id)}" data-c8="${esc(t.id)}" value="${Number.isFinite(t.cost)?+t.cost:''}"></label>`:''}</article>`}).join('')}</div>`:''}).join('')};
const putTrip=async t=>{const i=TR.findIndex(x=>x.id===t.id),old=TR[i];TR[i]=t;mine();draw();const{id,...d}=t;try{await db.doc('trips/'+id).set(d)}catch(e){TR[i]=old;mine();draw();say('Couldn’t save that. Try again.')}};
$('tl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=TR.find(x=>x.id===(b.dataset.t||b.dataset.d));if(!t)return;const ps=(t.places||[]).map(i=>by[i]).filter(Boolean);
 if(b.dataset.t){if(ps.length>1)see(ps);else if(ps[0])pick(ps[0],true);return}
 const nw=ps.filter(p=>p.s!=='been');putTrip({...t,st:'done'});nw.forEach(p=>change(p,{s:'been'}));last=()=>{putTrip(t);nw.forEach(p=>change(p,{s:'want'}))};say(`${t.n} done`+(nw.length?`, ${nw.map(p=>p.n).join(' and ')} ticked off`:''),true)};
$('tl').addEventListener('change',e=>{const t=TR.find(x=>x.id===e.target.dataset.c8);if(!t)return;const v=e.target.value,n={...t};if(v!==''&&+v>=0)n.cost=+v;else delete n.cost;e.target.blur();putTrip(n);say(v===''?'Cost removed':`${t.n}: ${eur(+v)} saved`)});

// Europe goal
const SCH='AT BE BG HR CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH'.split(' '),
 OTH='AL AD BA CY IE XK MD MC ME MK SM RS GB VA'.split(' ');
// name|new countries|stops|nights|low|high
const GO=`Luxembourg|LU|luxembourg-city-lu,vianden-lu|2|140|170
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
Iceland|IS|reykjavik-is,jokulsarlon-is|6|800|1150`.split('\n').map(l=>{const[n,c,s,k,lo,hi]=l.split('|');return{n,c:c.split(','),p:s.split(',').map(i=>by[i]),k:+k,lo:+lo,hi:+hi}});
const see=ps=>{sel=null;aim=false;card();const xs=ps.map(p=>p.x),ys=ps.map(p=>p.y),[w,h]=size(),k=Math.min(w/(Math.max(...xs)-Math.min(...xs)+22),h/(Math.max(...ys)-Math.min(...ys)+16));fly((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2,k);$('wrap').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})};
const goal=cs=>{const y=SCH.filter(c=>cs.includes(c)).length,left=GO.filter(t=>t.c.some(c=>!cs.includes(c))),sum=f=>left.reduce((a,t)=>a+t[f],0),ny=OTH.filter(c=>cs.includes(c)).length;
 $('gp').textContent=y===29?'All 29 done.':`${y} of 29 done, ${29-y} to go.`;$('gb').style.width=y/29*100+'%';
 const pc=planC(),np=SCH.filter(c=>pc.has(c)&&!cs.includes(c)).length;if(np)$('gp').textContent=`${y} of 29 done, ${29-y} to go. Your planned trips (dashed) bring you to ${y+np}.`;
 const chip=c=>`<button data-c="${c}" class="${cs.includes(c)?'y':pc.has(c)?'pl8':''}" aria-label="${esc(CN[c])}, ${cs.includes(c)?'been':pc.has(c)?'planned':'not yet'}">${esc(CN[c])}</button>`,ab=(a,b)=>CN[a].localeCompare(CN[b]);
 $('sc').innerHTML=[...SCH].sort(ab).map(chip).join('');$('oc').innerHTML=[...OTH].sort(ab).map(chip).join('');
 $('oh').textContent=`Then the rest of Europe: ${ny} of ${OTH.length}`;
 $('rh').textContent=left.length?`${left.length} trip${left.length>1?'s':''} finish the set: ${sum('k')} nights, about €${sum('lo')}–${sum('hi')}`:'Every trip done';
 $('rt').innerHTML=GO.map((t,i)=>{const n=t.c.filter(c=>!cs.includes(c)).length;return `<li><button data-i="${i}" class="${n?'':'ok'}"><b>${n?'+'+n:'✓'}</b><span><strong>${esc(t.n)}</strong><span>${nights(t)}, ${money(t)}</span></span></button></li>`}).join('')};
$('rt').onclick=e=>{const b=e.target.closest('button');if(b)see(GO[b.dataset.i].p)};
$('goal').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)see(P.filter(p=>p.c===b.dataset.c))});

// Lists
const F=['len','reg','mon','bud','une','tn','nw'],BOX=['une','tn','nw'];
const pill=p=>`<button data-id="${p.id}" class="${p.s==='been'?'done':''}"><i class="i-${group(p)}${p.f?' s':''}"></i>${esc(p.n)}</button>`;
const draw=()=>{
 const b=P.filter(p=>p.s==='been'),cs=[...new Set(b.map(p=>p.c))],ws=new Set(P.map(p=>p.c));
 $('nC').textContent=cs.length;$('nP').textContent=b.length;goal(cs);$('nU').textContent=SCH.filter(c=>cs.includes(c)).length;
 [...land.children].forEach(e=>e.setAttribute('class',cs.includes(e.dataset.c)?'been':ws.has(e.dataset.c)?'want':''));
 $('key').innerHTML=[['been','Been there'],...Object.entries(KIND)].map(([s,n])=>`<button data-s="${s}" aria-pressed="${!!show[s]}"><i class="i-${s}"></i>${n} ${P.filter(p=>group(p)===s).length}</button>`).join('');
 $('kind').innerHTML=[['','All trips'],...Object.entries(KIND)].map(([s,n])=>`<button data-k="${s}" aria-pressed="${s===tab}">${n}</button>`).join('');ten();
 const len=$('len').value,reg=$('reg').value,mo=+$('mon').value,bud=+$('bud').value;$('bl').textContent='€'+bud;
 filt=R.filter(t=>t.p.some(p=>p.s!=='been')&&(!tab||kindT(t)===tab)&&(!$('nw').checked||t.p.some(p=>!cs.includes(p.c)))&&(!$('tn').checked||t.p.some(p=>p.f))&&(len===''||(len==='0'?t.k===0:len==='1'?t.k>0&&t.k<4:len==='4'?t.k>3&&t.k<7:t.k>6))&&(!reg||t.r===reg)&&(!mo||t.m.has(mo))&&t.hi<=bud&&(!$('une').checked||t.p.some(p=>p.u)));
 $('cnt').textContent=filt.length?`${filt.length} trip${filt.length>1?'s':''} fit${filt.length>1?'':'s'}, cheapest first`:$('tn').checked?'No trip fits. Star more places, or loosen the filters.':'No trip fits. Loosen the filters or raise the budget.';
 $('rnd').disabled=!filt.length;
 const srt=[...filt].sort((a,b)=>(b.i===hit)-(a.i===hit)||a.lo-b.lo||a.k-b.k),n=all?srt.length:mixed(srt);
 const li=all?srt:n;
 $('trips').innerHTML=li.map(t=>`<article class="t${t.i===hit?' hit':''}"><h3>${esc(t.n)}</h3><div class="m"><b>${money(t)}</b><span>${nights(t)}</span><span>Best ${t.mt}</span></div><p class="w">${esc(t.w)}</p><div class="pl">${t.p.map(pill).join('')}</div></article>`).join('');
 $('more').hidden=all||li.length===srt.length;$('more').textContent=`Show all ${srt.length} trips`;
 const g={};b.forEach(p=>(g[p.c]??=[]).push(p));
 $('been').innerHTML=Object.entries(g).sort((a,b)=>b[1].length-a[1].length).map(([c,l])=>`<div><h3>${CN[c]}</h3>${l.map(p=>`<button data-id="${p.id}">${esc(p.n)}</button>`).join('')}</div>`).join('');
 listAll();card();place()};
// World list: open regions stay open when the list is redrawn
const REG=['Asia','Africa and Middle East','Americas','Oceania','Europe','Germany','Day trips from Frankfurt'],HEAD={Asia:'Dream trips',Europe:'Europe breaks','Day trips from Frankfurt':'Day trips'},open=new Set(innerWidth>700?['Asia']:[]);
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ł/g,'l').replace(/đ/g,'d');
const sec=p=>kind(p)==='day'?REG[6]:regOf(p);
const listAll=()=>{const q=fold($('q').value.trim());let any=false;
 $('regs').innerHTML=REG.map(r=>{const a=P.filter(p=>sec(p)===r),l=q?a.filter(p=>fold(p.n+' '+CN[p.c]).includes(q)):a;if(!l.length)return'';any=true;
  const g={};l.forEach(p=>(g[p.c]??=[]).push(p));const n=a.filter(p=>p.s==='been').length;
  return (HEAD[r]&&!q?`<p class="gh">${HEAD[r]}</p>`:'')+`<details data-r="${r}"${q||open.has(r)?' open':''}><summary><b>${r}</b><span>${n} of ${a.length} seen</span><span class="meter"><i style="width:${n/a.length*100}%"></i></span></summary><div class="cs">${Object.entries(g).sort((x,y)=>(CN[x[0]]||'').localeCompare(CN[y[0]]||'')).map(([c,v])=>`<div>${r==='Germany'||r===REG[6]?'':`<h3>${CN[c]}</h3>`}<div class="pl">${v.map(pill).join('')}</div></div>`).join('')}</div></details>`}).join('');
 if(!any)$('regs').textContent='Nothing on the list matches. Try a country name.'};
$('regs').addEventListener('click',e=>{const s=e.target.closest('summary');if(s&&!$('q').value){const r=s.parentNode.dataset.r;open.has(r)?open.delete(r):open.add(r)}});
$('q').addEventListener('input',listAll);
// Before "Show all": a spread across lengths, not nine day trips
const mixed=l=>{if(l.length<=9)return l;const out=[],q=[0,1,4,7].map(k=>l.filter(t=>k===0?!t.k:k===1?t.k>0&&t.k<4:k===4?t.k>3&&t.k<7:t.k>6));while(out.length<9)for(const a of q)if(a.length&&out.length<9)out.push(a.shift());return out.sort((a,b)=>(b.i===hit)-(a.i===hit)||a.lo-b.lo)};
F.forEach(i=>$(i).addEventListener('input',()=>{hit=-1;draw()}));
$('kind').onclick=e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.k;hit=-1;all=false;$('len').value='';$('reg').value='';draw();$('kind').querySelector(`[data-k="${tab}"]`).focus()};
$('more').onclick=()=>{all=true;draw()};
$('key').onclick=e=>{const b=e.target.closest('button');if(b){show[b.dataset.s]^=1;draw();$('key').querySelector(`[data-s=${b.dataset.s}]`).focus()}};
$('rnd').onclick=()=>{const o=filt.filter(t=>t.i!==hit),t=(o.length?o:filt)[Math.floor(Math.random()*(o.length||filt.length))];hit=t.i;sel=null;draw();
 const xs=t.p.map(p=>p.x),ys=t.p.map(p=>p.y),k=Math.min(size()[0]/(Math.max(...xs)-Math.min(...xs)+30),size()[1]/(Math.max(...ys)-Math.min(...ys)+20));fly((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2,k)};
const tap=e=>{const b=e.target.closest('[data-id]');if(b)pick(by[b.dataset.id],true)};$('trips').onclick=tap;$('been').onclick=tap;$('regs').addEventListener('click',tap);

draw();
(async()=>{try{const dev=!!window.claude?.use;$('dev').hidden=!dev;$('bk').hidden=dev;db=dev?await window.claude.use('db'):window.localDb||null;if(!db){$('mine').hidden=true;return}
 db.collection('places').onSnapshot(q=>{const m={};q.docs.forEach(d=>m[d.id]=d.data());
  P.filter(p=>p.own&&!m[p.id]&&!busy[p.id]).forEach(detach);
  for(const id in m){const d=m[id];if(!by[id]&&!busy[id]&&typeof d.n==='string'&&Number.isFinite(d.la)&&Number.isFinite(d.lo)&&/^[A-Z]{2}$/.test(d.c)&&/^[\w-]+$/.test(id))attach({...d,id,n:d.n.slice(0,50),s:ST[d.s]?d.s:'want'})}
  P.forEach(p=>{if(busy[p.id])return;const d=m[p.id]||{};p.s=ST[d.s]?d.s:p.base;p.f=Number.isFinite(d.f)?d.f:0});if(aim)place();else draw()},()=>say('Couldn’t load your saved changes'));
 const tm8=setTimeout(()=>{if(!TR)$('ms').textContent='Trips are taking a while to load. Reopen the page to try again.'},12000);
 db.collection('trips').onSnapshot(q=>{clearTimeout(tm8);const l=q.docs.map(d=>({...d.data(),id:d.id}));BU=l.find(t=>t.id==='budget')||null;TR=l.filter(t=>t.id!=='budget'&&typeof t.n==='string');if(!TR.length&&!BU){$('mine').hidden=true;if(!aim)draw();return}$('mine').hidden=false;mine();if(!aim)draw()},()=>{clearTimeout(tm8);$('mine').hidden=true})}catch(e){}})();
}
