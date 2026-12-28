// Atlas units on a north-up 1536 × 1024 plane. See geography.js for the West survey.
// Era codes follow the timeline IDs. Locations beyond the surveyed maps are approximate.
export const positions=[
 [661.6,202.7],[721.8,207],[845.2,194.6],[836.5,267.8],[865.6,286.4],
 [806.1,350.9],[850.7,386.2],[822.2,385],[956.8,443.3],[995.2,422.8],
 [976,151.2],[977.2,167.4],[967.9,162.4],[553.1,186],[806.7,270.9],
 [836.5,267.8],[1000.2,453.8],[607.1,194.6],[973.5,394.3],[1007.6,422.8],
 [890.4,187.8],[456,105],[477,54],[475,171],[410,210],
 [443,279],[583,234],[354,138],[855.7,654.1]
]
export const landmarks=[
'Bag End|Party Field|The Green Dragon',
'The Prancing Pony|Market Square|West-gate',
'Last Homely House|Council of Elrond|Bridge of Rivendell',
'Bridge of Khazad-dûm|Chamber of Mazarbul|East-gate',
'Caras Galadhon|Mirror of Galadriel|Forest Gate',
'Orthanc|Forges|Ring of Isengard',
'Meduseld|Golden Hall Steps|Edoras Gate',
'Hornburg|Inner Court|Deeping Wall',
'Tower of Ecthelion|Court of the Fountain|Great Gate',
'Cracks of Doom|Lava Field|Sauron’s Road',
'Throne Hall|Great Hall|Front Gate',
'Town Hall|Market Pool|Great Bridge',
'Thranduil’s Halls|Wine Cellars|Forest River',
'Royal Court|Golden Grove|Quay',
'Great Forge|Workshop|West Gate',
'King’s Hall|Mithril Mines|East-gate',
'Tavern|Village Well|Watchtower',
'Shipyard|Harbour Square|Quay',
'Towers of the Teeth|Orc Camp|Morannon',
'Dark Tower|Forge|Iron Bridge',
'The Carrock|Campfire|Old Ford',
'Tower of the King|Square of the Fountain|Great Gate',
'Iron Throne|Forges|Gates of Angband',
'Throne Hall|Great Hall|Stone Bridge',
'Finrod’s Halls|Inner Court|Bridge of Nargothrond',
'Shipyard|Harbour Square|Quay',
'King’s Hall|Forge|Mountain Gate',
'Palace|Terrace|Sea Gate',
'Citadel|Harbour Market|Corsair Quay']
export const regions=[
['Aman',102,472],['Belegaer',373,590],['Rhûn',1249.4,232.5],['Forodwaith',928.2,79.3],['Middle-earth',1018,315],['Harad',1047,692],['Khand',1181.8,520.1],['Far Harad',1110,856],['Valinor',94,362],['Beleriand',430,158,'3'],['Hithlum',391,83,'3'],['Doriath',485,174,'3'],['Ossiriand',558,217,'3'],['Eriador',736.7,244.2,'012'],['Rhovanion',1015,254.8,'012'],['Rohan',856.9,364.5,'12'],['Gondor',905.3,471.8,'12'],['Mordor',1069.6,451.9,'12'],['Southlands',1062.2,468.1,'0'],['The Shire',666,195.9,'12'],['Near Harad',1008.2,616.2],['Belfalas',858.8,491,'12'],['Anórien',910.3,418.5,'12'],['Ithilien',961.1,457.5,'12'],['Dunland',762.7,334.8,'012'],['Enedwaith',722.4,349,'012'],['Minhiriath',672.2,292.6,'012'],['Angmar',798,117.8,'12'],['Arnor',724.3,176,'12'],['Gorgoroth',1018.8,442.6,'12'],['The Great Sea',363,270],['East Bight',962.3,248.6,'012'],['Mirkwood',946.2,215.1,'12'],['Fangorn Forest',838.3,326.1,'12'],['Erebor',976,151.2,'0'],['Lindon',551.9,171.7,'12'],['Wilderland',910.3,138.8,'12'],['The Brown Lands',953.7,329.8,'12'],['The Dead Marshes',946.8,396.8,'12']]
regions.push(['Nurn',1055.3,489.1,'012'],['Sea of Núrnen',1089.4,492.9,'012'],['Sea of Rhûn',1147.1,285.2,'012'],['Bay of Belfalas',793.7,524.5,'012'])
export const groups=['Mountains','Passages','Events']
const catalogue=[]
function entries(kind,eras,lines){
 for(const row of lines.trim().split('\n')){
  const [x,y,name,note,alias='']=row.split('|')
  catalogue.push({x:+x,y:+y,name,note,kind,eras,alias})
 }
}
entries(0,'012',`
849.5|233.7|Misty Mountains|De lange bergketen tussen Eriador en de vallei van de Anduin.|Hithaeglir Nevelbergen
845.2|124.6|Mount Gundabad|Een heilige berg van de dwergen aan het noordelijke uiteinde van de Misty Mountains.
812.3|140.7|Mount Gram|In deze noordelijke bergen woonde de orkhoofdman Golfimbul.
839.6|258.5|Caradhras|De rode berg boven de Redhorn Pass.|Redhorn Barazinbar
834|267.2|Celebdil|Hier staat de top van Durin’s Tower.|Silvertine Zirakzigil
840.2|269.7|Fanuidhol|De oostelijke van de drie bergen boven Moria.|Cloudyhead Bundushathûr
803|349|Methedras|De laatste hoge top boven de bron van de Entwash.
573.6|163|Blue Mountains|Oude bergketen tussen Lindon en Eriador.|Ered Luin Ered Lindon
591|243|Mount Dolmed|Bij deze berg in de Blue Mountains lagen de oude dwergensteden.
661.6|148.1|Hills of Evendim|Heuvels rond Lake Evendim en Annúminas.|Emyn Uial
722.4|156.8|North Downs|Hoogland rond de oude stad Fornost.
739.8|221.9|South Downs|Het heuvelgebied ten zuiden van de Great East Road.
755.9|201.5|Weathertop|De zuidelijkste top van de Weather Hills.|Amon Sûl
748.4|190.9|Weather Hills|Een oude verdedigingslinie van Arnor.
713.7|214.5|Barrow-downs|Grafheuvels ten oosten van het Old Forest.|Tyrn Gorthad
654.8|207|White Downs|Krijtheuvels in de Westfarthing.
817.3|148.1|Ettenmoors|Ruw hoogland in het noorden van de Trollshaws.|Ettendales
824.7|137|Cold-fells|Een koud berggebied ten noorden van Rivendell.
807.3|104.7|Mountains of Angmar|De noordelijke uitlopers van het rijk van de Witch-king.
912.7|121.5|Grey Mountains|De noordelijke bergkam van Wilderland.|Ered Mithrin
956.8|128.9|The Withered Heath|Een dorre vallei tussen de uitlopers van de Grey Mountains.
976|151.2|The Lonely Mountain|De berg van het koninkrijk Erebor.|Erebor Eenzame Berg
1070.2|152.5|Iron Hills|Het oostelijke dwergengebied van Dáin.|Emyn Engrin
943.1|179.8|Mountains of Mirkwood|Heuvels tussen de bossen van noordelijk Mirkwood.|Emyn Duir Emyn-nu-Fuin
920.8|281.4|Dol Guldur|De versterkte heuvel in het zuiden van het woud.|Amon Lanc
889.8|187.2|The Carrock|Eenzame rots met uitgehouwen treden in de Anduin.
862.5|424|White Mountains|De hoge scheiding tussen Rohan en Gondor.|Ered Nimrais
819.7|392.4|Thrihyrne|Drie pieken rijzen op achter Helm’s Deep.
847.6|404.2|Starkhorn|De berg boven het dal van Harrowdale.
853.2|403.6|Dwimorberg|De Haunted Mountain boven de ingang van de Paths of the Dead.
856.9|398|Irensaga|De gekartelde kam boven Dunharrow.
891.7|416|Halifirien|De westelijkste waakvuurberg van Gondor.|Amon Anwar
901.6|424.7|Calenhad|Waakvuur tussen Min-Rimmon en Halifirien.
911.5|427.8|Min-Rimmon|Een van de zeven noordelijke bakens van Gondor.
922|429.6|Erelas|Waakvuur tussen Nardol en Min-Rimmon.
932|431.5|Nardol|Het derde baken vanuit Minas Tirith.
944.4|433.3|Eilenach|Een steile top in het Drúadan Forest.
951.8|435.8|Amon Dîn|Het eerste baken buiten Minas Tirith.
953|443.9|Mount Mindolluin|Tegen deze berg ligt Minas Tirith.
956.8|443.3|Amon Tirith|De heuvel waarop de stad Minas Tirith is gebouwd.
930.1|376.9|Emyn Muil|Twee grillige rotsplateaus aan weerszijden van de Anduin.
917.1|389.9|Amon Hen|De Hill of Sight boven Parth Galen.
925.8|388.7|Amon Lhaw|De Hill of Hearing aan de overkant van het meer.
920.8|389.9|Tol Brandir|Steil rotseiland voor de watervallen van Rauros.
1072.7|402.3|Ash Mountains|De noordelijke muur van Mordor.|Ered Lithui
981.6|483.6|Mountains of Shadow|De westelijke en zuidelijke bergmuur van Mordor.|Ephel Dúath
995.2|422.8|Mount Doom|De vulkaan op de vlakte van Gorgoroth, ten westen van Barad-dûr.|Orodruin Amon Amarth Doemberg
976|424.7|Morgai|De lagere binnenste bergrug langs de westkant van Mordor.
861.3|479.2|Hills of Tarnost|Heuvels tussen de rivieren Ringló en Gilrain.
`)
entries(0,'3',`
589|192|Blue Mountains|De oostelijke grens van Beleriand.|Ered Luin
477|49|Thangorodrim|Drie rokende bergen boven de vesting Angband.
432|44|Iron Mountains|De noordelijke bergmuur waar Morgoth zijn vestingen bouwde.|Ered Engrin
382|113|Mountains of Shadow|De zuidelijke grens van Hithlum.|Ered Wethrin
347|90|Echoing Mountains|De westelijke grens van Hithlum.|Ered Lómin
396|100|Mountains of Mithrim|De kam tussen Dor-lómin en Mithrim.
348|133|Mount Taras|Aan de voet van deze kustberg ligt Vinyamar.
460|97|Encircling Mountains|De ring van bergen rond de verborgen vallei Tumladen.|Echoriath
457|118|Crissaegrim|De ontoegankelijke toppen waar de grote adelaars nestelen.
434|203|Amon Rûdh|De kale rode heuvel van Mîm, ten zuiden van het bos van Brethil.
420|212|Amon Ethir|De Hill of Spies bij de toegang tot Nargothrond.
448|184|Amon Obel|Heuvel met de nederzetting Ephel Brandir in Brethil.
520|96|Himring|De vesting van Maedhros bewaakt de oostelijke marsen.
581|137|Mount Rerir|Hoge piek boven Lake Helevorn.
587|222|Mount Dolmed|De berg tussen de dwergenrijken Belegost en Nogrod.
495|226|Andram|Een lange steile rotsrand door het zuiden van Beleriand.
511|237|Amon Ereb|De Lone Hill in de oostelijke vlakten.
407|224|High Faroth|Bosrijk hoogland boven de Narog.|Taur-en-Faroth
`)
entries(0,'3012',`
145|383|Pelóri|Het gebergte dat Valinor van de oostkust van Aman scheidt.
152|350|Taniquetil|De hoogste berg van Arda, waar Manwë en Varda verblijven.|Oiolossë
1419|385|Red Mountains|Het bergland aan de oostrand van Middle-earth.|Orocarni Red Mountains
`)
entries(1,'012',`
861.3|194|High Pass|De bergweg tussen Rivendell en de vallei van de Anduin.|Cirith Forn en Andrath
842.1|263.5|Redhorn Pass|De hoge route langs Caradhras naar Dimrill Dale.|Redhorn Gate Caradhras
804.2|372|Gap of Rohan|De brede doorgang tussen de Misty Mountains en White Mountains.|Gap of Calenardhon
831.5|268.4|Doors of Durin|De westelijke ingang van Moria bij het meer.|West-gate Mellon
840.8|269.7|Dimrill Gate|De oostelijke uitgang van Khazad-dûm.|East-gate
843.3|272.8|Dimrill Dale|De vallei bij het Mirrormere, onder de toppen van Moria.|Azanulbizar Nanduhirion
892.3|195.9|Old Ford|De oversteek van de Anduin ten zuiden van de Carrock.
896.6|235.6|Gladden Fields|Moerassen bij de monding van de Gladden in de Anduin.
946.8|194|Forest Road|De oude weg door het woud tussen de bergen en het oosten.|Old Forest Road
932|166.1|Elf-path|Het smalle pad naar de hallen van de Woodland Realm.
961.1|158.7|Forest River|De rivier mondt uit in Long Lake.
977.2|169.2|Long Lake|Het meer waarop de huizen van Lake-town staan.
978.5|177.9|River Running|De Celduin stroomt van Erebor naar de Sea of Rhûn.|Celduin
692.6|209.5|Buckland Ferry|Veer over de Brandywine aan de oostelijke rand van de Shire.
688.9|202.1|Brandywine Bridge|De brug van de Great East Road over de Brandywine.
739.8|204.6|Great East Road|De oude handelsweg tussen de Grey Havens en Rivendell.
796.8|198.4|Last Bridge|Stenen brug over de Hoarwell aan de rand van de Trollshaws.
830.9|205.2|Ford of Bruinen|De laatste oversteek voor de vallei van Rivendell.
804.9|373.2|Fords of Isen|De doorwaadbare plaatsen op de westelijke grens van Rohan.
853.2|405.4|Paths of the Dead|Een donkere doorgang van Dunharrow naar het zuiden.|Dimholt
855.1|433.3|Blackroot Vale|Dal bij de zuidelijke uitgang van de Paths of the Dead.|Morthond
918.9|380|The Argonath|Twee uit de rots gehouwen wachters aan weerszijden van de rivier.|Pillars of the Kings
922.7|392.4|Falls of Rauros|Hier stort de Anduin van het plateau naar beneden.
961.7|438.9|Osgiliath|De oude bruggenstad op beide oevers van de Anduin.
972.9|436.4|Morgul Pass|De weg van Minas Morgul door de Mountains of Shadow.|Imlad Morgul
978.5|435.8|Cirith Ungol|De geheime trappen over de bergen bij Shelob’s Lair.
973.5|394.9|Cirith Gorgor|De smalle toegang tot de Black Gate.|Haunted Pass
975.4|383.7|Dagorlad|Vlakte voor de poorten van Mordor.
967.9|438.9|Cross-roads|Kruising van de noord-zuidweg en de weg naar Minas Morgul.
958.6|416.6|Henneth Annûn|Verborgen schuilplaats achter een waterval in Ithilien.
937.5|492.9|Pelargir|De haven aan de benedenloop van de Anduin.
749.1|275.2|Tharbad|Doorwaadbare plaats en oude brug over de Greyflood.
`)
entries(1,'3',`
424|84|Eithel Sirion|De bronnen van de Sirion bij de vesting Barad Eithel.
436|119|Pass of Sirion|De doorgang tussen Ered Wethrin en de hooglanden van Dorthonion.
438|137|Tol Sirion|Eiland waar Finrod de toren Minas Tirith bouwt.
442|126|The Hidden Way|De geheime toegang tot Gondolin.|Orfalch Echor
502|117|Pass of Aglon|Een nauwe doorgang tussen Dorthonion en Himring.
543|101|Maglor’s Gap|Open vlakte in de oostelijke verdedigingslinie.
445|225|Gates of Sirion|De Sirion verdwijnt onder de rotsrand van Andram en komt verderop weer boven.
412|185|Crossings of Teiglin|De weg door Brethil kruist hier de Teiglin.
366|108|Gate of the Noldor|De smalle doorgang naar Nevrast.|Annon-in-Gelydh
`)
entries(1,'3012',`
160|393|Calacirya|De lichtpas door de bergen bij Tirion.
365|32|Helcaraxë|De gevaarlijke ijsvlakte tussen Aman en het verre noorden.
`)
entries(2,'3',`
378|89|Battle-under-Stars|Fëanor drijft de legers van Morgoth terug en raakt dodelijk gewond.|Dagor-nuin-Giliath
471|76|Battle of the Sudden Flame|Vuur uit het noorden maakt een einde aan het beleg van Angband.|Dagor Bragollach
455|79|Battle of Unnumbered Tears|De legers van de Elves en Men lijden een zware nederlaag op Anfauglith.|Nirnaeth Arnoediad
477|54|Beren and Lúthien|Lúthien brengt Morgoth in slaap en Beren snijdt een Silmaril uit zijn kroon.
438|137|Fall of Tol-in-Gaurhoth|Lúthien en Huan bevrijden Beren uit de macht van Sauron.
410|210|Sack of Nargothrond|Glaurung trekt over de stenen brug en neemt de verborgen stad in.
417|201|Death of Glaurung|Túrin treft de draak van onderaf in de kloof van Cabed-en-Aras.
475|171|Ruin of Doriath|De strijd om de Nauglamír leidt tot de dood van Thingol en de plundering van Menegroth.
456|105|Fall of Gondolin|Tuor en Idril ontsnappen met Eärendil door een verborgen tunnel.
443|279|Voyage of Eärendil|Eärendil vaart met Vingilot naar het westen om de Valar om hulp te vragen.
483|69|War of Wrath|De Valar verslaan Morgoth. Grote delen van Beleriand verdwijnen onder zee.
487|222|First Battle of Beleriand|Na Morgoths terugkeer vallen zijn legers de Elves van Beleriand aan.
`)
entries(2,'0',`
553.1|186|Gil-galad’s Council|In Lindon bespreken de Elves hun toekomst in Middle-earth.
836.5|267.8|Discovery of mithril|Durin toont Elrond het bijzondere erts uit de diepe mijnen.
806.7|270.9|Forging of the Three|Celebrimbor smeedt de drie ringen van de Elves in Eregion.
1000.2|453.8|Battle of the Southlands|De bewoners van Tirharad en het leger van Númenor strijden tegen Adar.
995.2|422.8|Eruption of Mount Doom|Het water uit de tunnels bereikt het vuur onder de berg. As bedekt de Southlands.
806.7|270.9|Siege of Eregion|Het leger van Adar belegerde Ost-in-Edhil terwijl Celebrimbor aan de ringen werkte.
1237|290.7|Journey to Rhûn|De Stranger en Nori reizen oostwaarts. De precieze route is onbekend.
975.4|383.7|Battle of Dagorlad|Aan het einde van de Second Age breekt de Last Alliance door naar Mordor.
995.8|422.8|Fall of Sauron|Isildur neemt de Ring na de strijd tegen Sauron op de hellingen van Mount Doom.
`)
entries(2,'1',`
661.6|202.7|An Unexpected Party|Thorin en zijn gezelschap verzamelen zich in Bag End.
814.2|195.9|Trollshaws|Het daglicht verandert de drie trollen in steen.
845.2|194.6|Moon-letters|Elrond leest de verborgen aanwijzingen op de kaart van Thrór.
861.3|194|Goblin-town|De dwergen worden door de goblins van de High Pass gevangen.
863.8|196.5|Riddles in the Dark|Bilbo vindt de Ring in de tunnels en speelt een raadselspel met Gollum.
895.4|183.5|Beorn’s Hall|Het gezelschap krijgt onderdak bij de huidverwisselaar Beorn.
938.8|165.5|Spiders of Mirkwood|Bilbo bevrijdt zijn metgezellen uit de webben van reusachtige spinnen.
964.8|159.9|Barrels Out of Bond|De dwergen ontsnappen in vaten over de Forest River.
977.2|167.4|Fire and Water|Bard schiet Smaug neer tijdens de aanval op Lake-town.
974.7|149.4|Secret Door|De laatste lichtstraal van Durin’s Day onthult het sleutelgat.
977.2|154.3|Battle of the Five Armies|Bij de poort van Erebor strijden Dwergen, Elves en Men tegen de legers uit het noorden.
920.8|281.4|Assault on Dol Guldur|De White Council verdrijft de Necromancer uit zijn vesting.
`)
entries(2,'2',`
661.6|202.7|A Long-expected Party|Bilbo viert zijn 111e verjaardag en laat de Ring achter.
692.6|209.5|Flight to Bucklebury Ferry|De hobbits steken de Brandywine over om aan de Black Riders te ontsnappen.
721.8|207|At the Prancing Pony|De hobbits ontmoeten Strider in Bree.
755.9|201.5|A Knife in the Dark|De Witch-king verwondt Frodo op Weathertop met een Morgul-blade.
830.9|205.2|Flight to the Ford|Het water van de Bruinen sleurt de achtervolgende Ringwraiths mee.
845.2|194.6|Council of Elrond|Frodo biedt aan de Ring naar Mordor te brengen.
842.1|263.5|The Redhorn Attempt|Sneeuw dwingt de Fellowship om terug te keren van Caradhras.
831.5|268.4|Watcher in the Water|Het wezen bij de westpoort sluit de terugweg van de Fellowship af.
836.5|267.8|Balin’s Tomb|In de Chamber of Mazarbul ontdekken de reizigers het lot van Balin.
839|269|The Bridge of Khazad-dûm|Gandalf houdt de Balrog tegen en valt met hem in de diepte.
834|267.2|Battle of the Peak|Gandalf verslaat de Balrog op de top van Celebdil.
865.6|286.4|The Mirror of Galadriel|Frodo kijkt in de spiegel van Galadriel.
917.1|389.9|Breaking of the Fellowship|Bij Parth Galen besluit Frodo alleen verder te gaan. Sam volgt hem.
915.2|392.4|Death of Boromir|Boromir sterft terwijl hij Merry en Pippin probeert te beschermen.
844.5|331.7|Meeting Treebeard|Merry en Pippin ontmoeten Treebeard in Fangorn.
806.1|350.9|Last March of the Ents|De Ents breken de ommuring van Isengard open.
804.9|373.2|Battles of the Fords of Isen|De Rohirrim verdedigen de oversteek tegen Saruman.
822.2|385|Battle of the Hornburg|De verdedigers houden stand in Helm’s Deep tot de komst van versterkingen.
853.2|405.4|The Passing of the Grey Company|Aragorn kiest de weg onder de berg en roept de eedbrekers op.
961.7|438.9|Fall of Osgiliath|De troepen van Mordor steken de Anduin over en drijven Faramir terug.
957.4|442|Battle of the Pelennor Fields|De Rohirrim ontzetten Minas Tirith. Éowyn en Merry verslaan de Witch-king.
958.6|416.6|The Forbidden Pool|Faramir ontdekt Gollum bij de verboden vijver.
977.8|435.2|Shelob’s Lair|Sam verdedigt Frodo tegen Shelob in de tunnel boven Minas Morgul.
979.1|435.8|Tower of Cirith Ungol|Sam vindt Frodo terug in de toren.
973.5|393.7|Battle of the Morannon|Het leger van het Westen houdt Saurons aandacht bij de Black Gate.
995.2|422.8|Destruction of the Ring|De Ring valt met Gollum in het vuur van Mount Doom.
956.8|443.3|Coronation of Aragorn|Aragorn wordt gekroond tot koning van Gondor en Arnor.
607.1|194.6|The Grey Havens Departure|De Ring-bearers vertrekken uit de Grey Havens naar het Westen.
`)
entries(0,'012',`
972.3|153.1|Ravenhill|Op deze uitloper van Erebor staat een oude wachtpost.
792.5|364.5|Dol Baran|De laatste heuvel van de zuidelijke uitlopers van de Misty Mountains.
769.5|455|Pinnath Gelin|De groene heuvels van westelijk Gondor.
889.2|344.1|The Wold|De hoge grasgronden in het noordoosten van Rohan.
914|373.2|The East Wall of Rohan|De westelijke rand van de Emyn Muil.
`)
export const records=catalogue
// Named points on the individual reliefs in fractions measured from top left.
export const localPoints=[
'Bag End@.32,.29|The Mill@.72,.44|Stone Bridge@.56,.60',
'The Prancing Pony@.50,.485|Market Square@.41,.6125|West-gate@.12,.50|South-gate@.61,.92|Bree-hill@.695,.1775',
'Last Homely House@.45,.42|Council Terrace@.47,.56|The Waterfalls@.72,.32',
'Bridge of Khazad-dûm@.48,.57|Second Hall@.63,.32',
'Caras Galadhon@.55,.44|The Great Stair@.34,.66',
'Orthanc@.50,.43|Ring of Isengard@.47,.78|Furnaces@.28,.6',
'Meduseld@.63,.22|Golden Hall Steps@.51,.44|Main Gate@.62,.73',
'Hornburg@.29,.34|Deeping Wall@.69,.55|Causeway@.36,.71',
'Tower of Ecthelion@.5,.15|The Citadel@.48,.3|Great Gate@.51,.76',
'Sammath Naur@.53,.39|Crater@.52,.23|Orodruin Road@.46,.65',
'Front Gate@.32,.48|River Running@.53,.74|Dale@.79,.54',
'Town Hall@.51,.34|Market Pool@.63,.75|Great Bridge@.32,.68',
'Elvenking’s Halls@.63,.4|Forest River@.62,.79|Stone Bridge@.5,.54',
'Golden Grove@.44,.38|Royal Court@.48,.59|Gulf of Lhûn@.82,.38',
'Great Forge@.64,.42|Aqueduct@.31,.45|City Gate@.46,.73',
'King’s Hall@.46,.32|Great Bridge@.67,.66|Lower Forge@.14,.55',
'Tavern@.48,.43|Ostirith@.56,.18|Village Gate@.55,.71',
'Shipyard@.44,.59|Western Quay@.68,.56|Sea Gate@.57,.35',
'Morannon@.52,.45|Carchost@.74,.34|Narchost@.29,.34',
'Dark Tower@.47,.35|Iron Bridge@.59,.77|Mount Doom@.82,.32',
'The Carrock@.43,.32|Old Ford@.24,.64|Homestead@.78,.53',
'Tower of the King@.58,.27|City Walls@.54,.55|Great Gate@.57,.77',
'Thangorodrim@.5,.22|Gates of Angband@.5,.57',
'Throne Hall@.64,.37|Stone Bridge@.38,.49|The Pool@.53,.74',
'Great Doors@.68,.34|Narog@.42,.65|Bridge of Nargothrond@.76,.56',
'Vingilot@.48,.37|Shipyard@.28,.53|Mouths of Sirion@.76,.2',
'West Gate@.19,.42|Forge Terrace@.54,.38|Mountain Road@.38,.72',
'Palace@.54,.32|Sea Stairs@.49,.61|Great Sea@.83,.42',
'Citadel@.74,.18|Corsair Fleet@.54,.62|Harbour Towers@.79,.55'
]
positions.push([425,451])
landmarks.push('King’s Tower|Court of Nimloth|Great Stair')
localPoints.push('King’s Tower@.62,.16|Nimloth@.42,.43|Great Stair@.49,.65')
regions.push(['Númenor',410,475,'0'],['Andustar',351,425,'0'],['Forostar',409,401,'0'],['Orrostar',465,426,'0'],['Hyarnustar',359,492,'0'],['Hyarrostar',452,494,'0'],['Mittalmar',410,457,'0'])
entries(0,'0',`
407|444|Meneltarma|De heilige berg van Númenor, met vijf uitlopers die de vijf landstreken scheiden.
413|390|Sorontil|Adelaars nestelen op de hoge kliffen van de noordkaap van Forostar.
353|421|Mountains of Andustar|De westelijke bergen van Númenor dalen steil af naar de kust.
`)
entries(1,'0',`
453|448|Rómenna|De oostelijke haven van Númenor ligt aan het einde van de weg uit Armenelos.
344|425|Andúnië|Een westelijke baai en haven waar de Faithful wonen.
369|447|Eldalondë|Hier meren de schepen van de Elves aan in de Bay of Eldanna.
406|478|Siril|De rivier stroomt van Meneltarma naar de Bay of Nindamos.
`)
entries(2,'0',`
425|451|Nimloth the Fair|Isildur redt een vrucht van de White Tree uit het koninklijke hof.
453|448|Flight of the Faithful|Elendil en zijn zonen ontkomen met negen schepen aan de ondergang van Númenor.
407|444|Downfall of Númenor|Na de aanval van Ar-Pharazôn op Aman verdwijnt het eiland in zee.|Akallabêth
`)
entries(0,'012',`
677.8|200.2|Hills of Scary|Steenachtig heuvelland in de Northfarthing van de Shire.
666|210.8|Green Hill Country|De golvende heuvels tussen Hobbiton en het oosten van de Shire.
661.6|202.1|The Hill|Bag End is gebouwd in de zuidhelling van deze heuvel.
696.4|213.2|Buckland|Het smalle land langs de oostoever van de Brandywine.
723.6|205.2|Bree-hill|Bree ligt aan de westzijde van deze heuvel.
737.3|208.9|Midgewater Marshes|Het drassige gebied ten westen van de Weather Hills.
816|197.7|Trollshaws|Beboste heuvels ten westen van Rivendell.
853.8|423.4|Hill of Erech|Hier staat de Black Stone of Erech.
932.6|430.9|Drúadan Forest|Dit bos ligt tegen de uitlopers van de White Mountains.
958|426.5|Cair Andros|Dit lange rotseiland verdeelt de Anduin in twee stromen.
972.3|436.4|Minas Morgul|De Tower of Sorcery heette vroeger Minas Ithil.|Tower of the Moon
979.7|401.1|Udûn|De ommuurde vallei direct binnen de Black Gate.
`)
entries(1,'012',`
982.8|409.2|Isenmouthe|De doorgang tussen het dal van Udûn en Gorgoroth.|Carach Angren
973.5|435.8|Straight Stair|De eerste steile trap op de weg naar Cirith Ungol.
975.4|435.8|Winding Stair|De tweede trap leidt omhoog naar de tunnel van Shelob.
977.2|435.2|Torech Ungol|Shelob bewaakt de donkere tunnel boven de Morgul Vale.|Shelob’s Lair
966.1|438.9|Morgulduin|Deze stroom loopt vanuit de Morgul Vale naar de Anduin.
936.9|433.3|Stonewain Valley|Een verborgen route langs het Drúadan Forest naar Minas Tirith.
912.1|422.8|Great West Road|Deze weg verbindt de hoofdstad van Gondor met Rohan.
867.5|395.5|Eastfold|De weg door de Eastfold volgt de voet van de White Mountains.
853.2|397.4|Dunharrow|Een oude kronkelweg klimt uit Harrowdale naar de legerplaats.
853.8|401.1|Dimholt|Door het donkere bos voert het pad naar de deur onder de berg.
851.4|393|Harrowdale|Het dal van de Snowbourn tussen Edoras en Dunharrow.
820.4|382.5|Deeping-coomb|Het dal dat naar de Hornburg voert.
781.9|383.1|Adorn|De grensrivier tussen de westelijke uitlopers van de White Mountains en de Isen.
916.5|367.6|Sarn Gebir|Stroomversnellingen van de Anduin, stroomopwaarts van de Argonath.
907.2|324.8|The Undeeps|Doorwaadbare plaatsen van de Anduin tussen de Wold en de Brown Lands.
881.1|315.5|Limlight|De rivier vormt de noordgrens van Rohan.
864.4|283.9|Silverlode|De Celebrant stroomt van het Mirrormere naar de Anduin.|Celebrant
843.3|274|Mirrormere|In het meer zag Durin een kroon van sterren.|Kheled-zâram
700.1|237.4|Sarn Ford|Hier steekt de oude weg ten zuiden van de Shire de Brandywine over.
698.8|207|Hay Gate|De weg van Buckland naar het Old Forest.
719.9|199|Greenway|De oude noord-zuidroute tussen de koninkrijken van de Dúnedain.
857.6|195.3|Goblin-gate|Ingang tot de verborgen tunnels van Goblin-town.
909.6|163|Forest Gate|Het westelijke begin van de Elf-path door Mirkwood.
930.1|159.9|Enchanted River|Wie het betoverde water aanraakt valt in slaap.
`)
entries(1,'3',`
478|166|Esgalduin|De rivier stroomt door Doriath langs de poorten van Menegroth.
441|151|Ford of Brithiach|Deze oversteek van de Sirion ligt ten noorden van Brethil.
487|132|Tarn Aeluin|Het verborgen meer van de laatste vrijbuiters van Dorthonion.
480|117|Dorthonion|Het beboste hoogland ten noorden van Doriath.|Taur-nu-Fuin
499|155|Ford of Arossiach|Een oversteek van de Aros aan de grens van Doriath.
555|227|Sarn Athrad|De dwergenweg uit de Blue Mountains steekt hier de Gelion over.
395|166|Ivrin|De bronnen van de Narog liggen in de bergen van Ered Wethrin.
`)
entries(2,'2',`
850.7|342.2|Meeting Éomer|De drie achtervolgers ontmoeten de ruiters van Éomer op de vlakten van Rohan.
850.7|386.2|The King of the Golden Hall|Gandalf bevrijdt Théoden van de invloed van Gríma.
956.8|443.3|Siege of Gondor|De stormram Grond breekt de Great Gate van Minas Tirith.
937.5|492.9|Capture of the Corsair Fleet|Aragorn bemachtigt de schepen van de Corsairs in Pelargir.
949.3|396.8|Passage of the Marshes|Gollum leidt Frodo en Sam door de Dead Marshes.
1007.6|422.8|Fall of Barad-dûr|De fundamenten van de Dark Tower bezwijken wanneer de Ring wordt vernietigd.
`)
for(const item of records){
 if(['Buckland','Midgewater Marshes','Trollshaws','Drúadan Forest','Cair Andros','Minas Morgul','Udûn'].includes(item.name))item.kind=1
}

// Region links share their bounds with the flat renderer.
export const regionViews={
 mordor:[1034,465,270,205],
 'middle-earth':[865,332,800,651],
 harad:[1043,708,795,514]
}

// Follow the Ring after the Fellowship breaks. The numbered stops for the
// guided tour stay unchanged. Extra points follow the bends of the Anduin.
function waypoint(name){
 const {x,y}=records.find(r=>r.name===name)
 return [x,y]
}
export const ringRoute=[
 positions[0],waypoint('Buckland Ferry'),waypoint('Buckland'),waypoint('Barrow-downs'),positions[1],
 waypoint('Midgewater Marshes'),waypoint('Weathertop'),waypoint('Ford of Bruinen'),positions[2],
 [829,217],[817,244],[827,267],positions[3],positions[4],
 [881,283],[877,296],[887,306],[910,317],[904,327],[916,330],[922,350],
 [914,363],waypoint('Sarn Gebir'),waypoint('The Argonath'),waypoint('Amon Hen'),
 [923,389],[935,387],waypoint('Passage of the Marshes'),[964,393],[971,393],
 [966,403],waypoint('Henneth Annûn'),waypoint('Cross-roads'),waypoint('Straight Stair'),
 waypoint('Torech Ungol'),waypoint('Cirith Ungol'),[979,428],[979,416],[984,409],[991,416],positions[9]
]
