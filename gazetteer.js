// Coordinates are approximate, in Arda texture pixels. Era codes follow the timeline IDs.
export const positions=[
 [692,267],[738,274],[835,241],[863,302],[898,315],[839,365],[859,399],[827,396],[911,438],[989,401],
 [1013,192],[1016,226],[973,233],[588,235],[826,307],[863,302],[976,441],[638,255],[949,365],[1026,392],[920,235],
 [541,178],[545,74],[535,241],[470,278],[505,336],[608,261],[415,194],[677,575]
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
['Aman',114,490],['Belegaer',373,590],['Rhûn',1230,217],['Forodwaith',910,85],['Middle-earth',855,536],['Harad',1004,685],['Khand',1112,505],['Far Harad',1107,853],['Valinor',85,373],['Beleriand',496,207,'3'],['Hithlum',463,133,'3'],['Doriath',544,257,'3'],['Ossiriand',590,297,'3'],['Eriador',747,312,'012'],['Rhovanion',1014,282,'012'],['Rohan',870,384,'12'],['Gondor',843,465,'12'],['Mordor',1008,425,'12'],['Southlands',994,430,'0'],['The Shire',689,254,'12'],['Near Harad',853,568],['Belfalas',797,484,'12'],['Anórien',890,418,'12'],['Ithilien',933,429,'12'],['Dunland',794,351,'012'],['Enedwaith',766,364,'012'],['Minhiriath',715,332,'012'],['Angmar',800,148,'12'],['Arnor',749,232,'12'],['Gorgoroth',987,390,'12'],['The Great Sea',363,270],['East Bight',991,299,'012'],['Mirkwood',957,255,'12'],['Fangorn Forest',866,348,'12'],['Erebor',1015,182,'0'],['Lindon',595,259,'12'],['Wilderland',944,194,'12'],['The Brown Lands',940,340,'12'],['The Dead Marshes',932,366,'12']]
export const groups=['Mountains','Passages','Events']
const catalogue=[]
function entries(kind,eras,lines){
 for(const row of lines.trim().split('\n')){
  const [x,y,name,note,alias='']=row.split('|')
  catalogue.push({x:+x,y:+y,name,note,kind,eras,alias})
 }
}
entries(0,'012',`
863|256|Misty Mountains|De lange bergketen tussen Eriador en de vallei van de Anduin.|Hithaeglir Nevelbergen
838|123|Mount Gundabad|Een heilige berg van de dwergen aan het noordelijke uiteinde van de Misty Mountains.
858|180|Mount Gram|In deze noordelijke bergen woonde de orkhoofdman Golfimbul.
864|285|Caradhras|De rode berg boven de Redhorn Pass.|Redhorn Barazinbar
858|304|Celebdil|Hier staat de top van Durin’s Tower.|Silvertine Zirakzigil
872|308|Fanuidhol|De oostelijke van de drie bergen boven Moria.|Cloudyhead Bundushathûr
859|356|Methedras|De laatste hoge top boven de bron van de Entwash.
622|210|Blue Mountains|Oude bergketen tussen Lindon en Eriador.|Ered Luin Ered Lindon
620|285|Mount Dolmed|Bij deze berg in de Blue Mountains lagen de oude dwergensteden.
761|207|Hills of Evendim|Heuvels rond Lake Evendim en Annúminas.|Emyn Uial
691|226|North Downs|Hoogland rond de oude stad Fornost.
753|302|South Downs|Het heuvelgebied ten zuiden van de Great East Road.
773|264|Weathertop|De zuidelijkste top van de Weather Hills.|Amon Sûl
778|244|Weather Hills|Een oude verdedigingslinie van Arnor.
714|290|Barrow-downs|Grafheuvels ten oosten van het Old Forest.|Tyrn Gorthad
669|272|White Downs|Krijtheuvels in de Westfarthing.
813|205|Ettenmoors|Ruw hoogland in het noorden van de Trollshaws.|Ettendales
806|191|Cold-fells|Een koud berggebied ten noorden van Rivendell.
760|116|Mountains of Angmar|De noordelijke uitlopers van het rijk van de Witch-king.
907|143|Grey Mountains|De noordelijke bergkam van Wilderland.|Ered Mithrin
990|149|The Withered Heath|Een dorre vallei tussen de uitlopers van de Grey Mountains.
1012|180|The Lonely Mountain|De berg van het koninkrijk Erebor.|Erebor Eenzame Berg
1113|190|Iron Hills|Het oostelijke dwergengebied van Dáin.|Emyn Engrin
935|257|Mountains of Mirkwood|Heuvels tussen de bossen van noordelijk Mirkwood.|Emyn Duir Emyn-nu-Fuin
956|316|Dol Guldur|De versterkte heuvel in het zuiden van het woud.|Amon Lanc
912|236|The Carrock|Eenzame rots met uitgehouwen treden in de Anduin.
789|424|White Mountains|De hoge scheiding tussen Rohan en Gondor.|Ered Nimrais
826|413|Thrihyrne|Drie pieken rijzen op achter Helm’s Deep.
857|417|Starkhorn|De berg boven het dal van Harrowdale.
867|427|Dwimorberg|De Haunted Mountain boven de ingang van de Paths of the Dead.
870|410|Irensaga|De gekartelde kam boven Dunharrow.
891|420|Halifirien|De westelijkste waakvuurberg van Gondor.|Amon Anwar
894|424|Calenhad|Waakvuur tussen Min-Rimmon en Halifirien.
897|426|Min-Rimmon|Een van de zeven noordelijke bakens van Gondor.
900|428|Erelas|Waakvuur tussen Nardol en Min-Rimmon.
903|430|Nardol|Het derde baken vanuit Minas Tirith.
906|432|Eilenach|Een steile top in het Drúadan Forest.
909|434|Amon Dîn|Het eerste baken buiten Minas Tirith.
905|441|Mount Mindolluin|Tegen deze berg ligt Minas Tirith.
910|446|Amon Tirith|De heuvel waarop de stad Minas Tirith is gebouwd.
928|389|Emyn Muil|Twee grillige rotsplateaus aan weerszijden van de Anduin.
915|382|Amon Hen|De Hill of Sight boven Parth Galen.
923|382|Amon Lhaw|De Hill of Hearing aan de overkant van het meer.
919|387|Tol Brandir|Steil rotseiland voor de watervallen van Rauros.
971|353|Ash Mountains|De noordelijke muur van Mordor.|Ered Lithui
947|433|Mountains of Shadow|De westelijke en zuidelijke bergmuur van Mordor.|Ephel Dúath
989|401|Mount Doom|De vulkaan in het hart van Mordor.|Orodruin Amon Amarth Doemberg
976|458|Morgai|De lagere binnenste bergrug langs de westkant van Mordor.
825|488|Hills of Tarnost|Heuvels tussen de rivieren Ringló en Gilrain.
`)
entries(0,'3',`
600|239|Blue Mountains|De oostelijke grens van Beleriand.|Ered Luin
544|64|Thangorodrim|Drie rokende bergen boven de vesting Angband.
471|77|Iron Mountains|De noordelijke bergmuur waar Morgoth zijn vestingen bouwde.|Ered Engrin
459|157|Mountains of Shadow|De zuidelijke grens van Hithlum.|Ered Wethrin
413|136|Echoing Mountains|De westelijke grens van Hithlum.|Ered Lómin
473|124|Mountains of Mithrim|De kam tussen Dor-lómin en Mithrim.
410|187|Mount Taras|Aan de voet van deze kustberg ligt Vinyamar.
550|176|Encircling Mountains|De ring van bergen rond de verborgen vallei Tumladen.|Echoriath
527|168|Crissaegrim|De ontoegankelijke toppen waar de grote adelaars nestelen.
504|276|Amon Rûdh|De kale rode heuvel van Mîm, ten zuiden van het bos van Brethil.
478|292|Amon Ethir|De Hill of Spies bij de toegang tot Nargothrond.
520|261|Amon Obel|Heuvel met de nederzetting Ephel Brandir in Brethil.
565|156|Himring|De vesting van Maedhros bewaakt de oostelijke marsen.
577|193|Mount Rerir|Hoge piek boven Lake Helevorn.
596|270|Mount Dolmed|De berg tussen de dwergenrijken Belegost en Nogrod.
525|304|Andram|Een lange steile rotsrand door het zuiden van Beleriand.
529|316|Amon Ereb|De Lone Hill in de oostelijke vlakten.
453|229|High Faroth|Bosrijk hoogland boven de Narog.|Taur-en-Faroth
`)
entries(0,'3012',`
159|391|Pelóri|Het gebergte dat Valinor van de oostkust van Aman scheidt.
172|350|Taniquetil|De hoogste berg van Arda, waar Manwë en Varda verblijven.|Oiolossë
1408|354|Red Mountains|Het bergland aan de oostrand van Middle-earth.|Orocarni Red Mountains
`)
entries(1,'012',`
865|241|High Pass|De bergweg tussen Rivendell en de vallei van de Anduin.|Cirith Forn en Andrath
866|294|Redhorn Pass|De hoge route langs Caradhras naar Dimrill Dale.|Redhorn Gate Caradhras
850|353|Gap of Rohan|De brede doorgang tussen de Misty Mountains en White Mountains.|Gap of Calenardhon
850|305|Doors of Durin|De westelijke ingang van Moria bij het meer.|West-gate Mellon
877|304|Dimrill Gate|De oostelijke uitgang van Khazad-dûm.|East-gate
880|311|Dimrill Dale|De vallei bij het Mirrormere, onder de toppen van Moria.|Azanulbizar Nanduhirion
906|263|Old Ford|De oversteek van de Anduin ten zuiden van de Carrock.
907|296|Gladden Fields|Moerassen bij de monding van de Gladden in de Anduin.
955|239|Forest Road|De oude weg door het woud tussen de bergen en het oosten.|Old Forest Road
974|220|Elf-path|Het smalle pad naar de hallen van de Woodland Realm.
983|237|Forest River|De rivier mondt uit in Long Lake.
1009|218|Long Lake|Het meer waarop de huizen van Lake-town staan.
1020|202|River Running|De Celduin stroomt van Erebor naar de Sea of Rhûn.|Celduin
696|285|Buckland Ferry|Veer over de Brandywine aan de oostelijke rand van de Shire.
696|267|Brandywine Bridge|De brug van de Great East Road over de Brandywine.
748|271|Great East Road|De oude handelsweg tussen de Grey Havens en Rivendell.
807|255|Last Bridge|Stenen brug over de Hoarwell aan de rand van de Trollshaws.
827|247|Ford of Bruinen|De laatste oversteek voor de vallei van Rivendell.
828|381|Fords of Isen|De doorwaadbare plaatsen op de westelijke grens van Rohan.
862|422|Paths of the Dead|Een donkere doorgang van Dunharrow naar het zuiden.|Dimholt
870|449|Blackroot Vale|Dal bij de zuidelijke uitgang van de Paths of the Dead.|Morthond
921|375|The Argonath|Twee uit de rots gehouwen wachters aan weerszijden van de rivier.|Pillars of the Kings
920|393|Falls of Rauros|Hier stort de Anduin van het plateau naar beneden.
924|438|Osgiliath|De oude bruggenstad op beide oevers van de Anduin.
942|421|Morgul Pass|De weg van Minas Morgul door de Mountains of Shadow.|Imlad Morgul
950|415|Cirith Ungol|De geheime trappen over de bergen bij Shelob’s Lair.
950|368|Cirith Gorgor|De smalle toegang tot de Black Gate.|Haunted Pass
934|376|Dagorlad|Vlakte voor de poorten van Mordor.
936|448|Cross-roads|Kruising van de noord-zuidweg en de weg naar Minas Morgul.
938|413|Henneth Annûn|Verborgen schuilplaats achter een waterval in Ithilien.
856|486|Pelargir|De haven aan de benedenloop van de Anduin.
732|375|Tharbad|Doorwaadbare plaats en oude brug over de Greyflood.
`)
entries(1,'3',`
487|160|Eithel Sirion|De bronnen van de Sirion bij de vesting Barad Eithel.
501|196|Pass of Sirion|De doorgang tussen Ered Wethrin en de hooglanden van Dorthonion.
510|193|Tol Sirion|Eiland waar Finrod de toren Minas Tirith bouwt.
515|180|The Hidden Way|De geheime toegang tot Gondolin.|Orfalch Echor
565|177|Pass of Aglon|Een nauwe doorgang tussen Dorthonion en Himring.
580|170|Maglor’s Gap|Open vlakte in de oostelijke verdedigingslinie.
515|296|Gates of Sirion|De Sirion verdwijnt onder de rotsrand van Andram en komt verderop weer boven.
495|275|Crossings of Teiglin|De weg door Brethil kruist hier de Teiglin.
425|144|Gate of the Noldor|De smalle doorgang naar Nevrast.|Annon-in-Gelydh
`)
entries(1,'3012',`
185|392|Calacirya|De lichtpas door de bergen bij Tirion.
334|39|Helcaraxë|De gevaarlijke ijsvlakte tussen Aman en het verre noorden.
`)
entries(2,'3',`
462|111|Battle-under-Stars|Fëanor drijft de legers van Morgoth terug en raakt dodelijk gewond.|Dagor-nuin-Giliath
540|119|Battle of the Sudden Flame|Vuur uit het noorden maakt een einde aan het beleg van Angband.|Dagor Bragollach
516|132|Battle of Unnumbered Tears|De legers van de Elves en Men lijden een zware nederlaag op Anfauglith.|Nirnaeth Arnoediad
546|85|Beren and Lúthien|Lúthien brengt Morgoth in slaap en Beren snijdt een Silmaril uit zijn kroon.
514|200|Fall of Tol-in-Gaurhoth|Lúthien en Huan bevrijden Beren uit de macht van Sauron.
487|284|Sack of Nargothrond|Glaurung trekt over de stenen brug en neemt de verborgen stad in.
498|272|Death of Glaurung|Túrin treft de draak van onderaf in de kloof van Cabed-en-Aras.
540|244|Ruin of Doriath|De strijd om de Nauglamír leidt tot de dood van Thingol en de plundering van Menegroth.
536|184|Fall of Gondolin|Tuor en Idril ontsnappen met Eärendil door een verborgen tunnel.
500|342|Voyage of Eärendil|Eärendil vaart met Vingilot naar het westen om de Valar om hulp te vragen.
555|96|War of Wrath|De Valar verslaan Morgoth. Grote delen van Beleriand verdwijnen onder zee.
457|313|First Battle of Beleriand|Na Morgoths terugkeer vallen zijn legers de Elves van Beleriand aan.
`)
entries(2,'0',`
583|244|Gil-galad’s Council|In Lindon bespreken de Elves hun toekomst in Middle-earth.
866|306|Discovery of mithril|Durin toont Elrond het bijzondere erts uit de diepe mijnen.
833|311|Forging of the Three|Celebrimbor smeedt de drie ringen van de Elves in Eregion.
976|447|Battle of the Southlands|De bewoners van Tirharad en het leger van Númenor strijden tegen Adar.
991|406|Eruption of Mount Doom|Het water uit de tunnels bereikt het vuur onder de berg. As bedekt de Southlands.
825|300|Siege of Eregion|Het leger van Adar belegerde Ost-in-Edhil terwijl Celebrimbor aan de ringen werkte.
1208|304|Journey to Rhûn|De Stranger en Nori reizen oostwaarts. De precieze route is onbekend.
935|370|Battle of Dagorlad|Aan het einde van de Second Age breekt de Last Alliance door naar Mordor.
994|396|Fall of Sauron|Isildur neemt de Ring na de strijd tegen Sauron op de hellingen van Mount Doom.
`)
entries(2,'1',`
692|268|An Unexpected Party|Thorin en zijn gezelschap verzamelen zich in Bag End.
798|250|Trollshaws|Het daglicht verandert de drie trollen in steen.
835|243|Moon-letters|Elrond leest de verborgen aanwijzingen op de kaart van Thrór.
869|236|Goblin-town|De dwergen worden door de goblins van de High Pass gevangen.
871|245|Riddles in the Dark|Bilbo vindt de Ring in de tunnels en speelt een raadselspel met Gollum.
910|224|Beorn’s Hall|Het gezelschap krijgt onderdak bij de huidverwisselaar Beorn.
961|234|Spiders of Mirkwood|Bilbo bevrijdt zijn metgezellen uit de webben van reusachtige spinnen.
979|236|Barrels Out of Bond|De dwergen ontsnappen in vaten over de Forest River.
1018|231|Fire and Water|Bard schiet Smaug neer tijdens de aanval op Lake-town.
1005|191|Secret Door|De laatste lichtstraal van Durin’s Day onthult het sleutelgat.
1012|199|Battle of the Five Armies|Bij de poort van Erebor strijden Dwergen, Elves en Men tegen de legers uit het noorden.
957|318|Assault on Dol Guldur|De White Council verdrijft de Necromancer uit zijn vesting.
`)
entries(2,'2',`
690|269|A Long-expected Party|Bilbo viert zijn 111e verjaardag en laat de Ring achter.
695|280|Flight to Bucklebury Ferry|De hobbits steken de Brandywine over om aan de Black Riders te ontsnappen.
740|274|At the Prancing Pony|De hobbits ontmoeten Strider in Bree.
773|264|A Knife in the Dark|De Witch-king verwondt Frodo op Weathertop met een Morgul-blade.
827|247|Flight to the Ford|Het water van de Bruinen sleurt de achtervolgende Ringwraiths mee.
835|242|Council of Elrond|Frodo biedt aan de Ring naar Mordor te brengen.
864|290|The Redhorn Attempt|Sneeuw dwingt de Fellowship om terug te keren van Caradhras.
849|305|Watcher in the Water|Het wezen bij de westpoort sluit de terugweg van de Fellowship af.
861|300|Balin’s Tomb|In de Chamber of Mazarbul ontdekken de reizigers het lot van Balin.
871|304|The Bridge of Khazad-dûm|Gandalf houdt de Balrog tegen en valt met hem in de diepte.
858|304|Battle of the Peak|Gandalf verslaat de Balrog op de top van Celebdil.
901|312|The Mirror of Galadriel|Frodo kijkt in de spiegel van Galadriel.
914|384|Breaking of the Fellowship|Bij Parth Galen besluit Frodo alleen verder te gaan. Sam volgt hem.
909|388|Death of Boromir|Boromir sterft terwijl hij Merry en Pippin probeert te beschermen.
873|349|Meeting Treebeard|Merry en Pippin ontmoeten Treebeard in Fangorn.
835|365|Last March of the Ents|De Ents breken de ommuring van Isengard open.
828|381|Battles of the Fords of Isen|De Rohirrim verdedigen de oversteek tegen Saruman.
827|397|Battle of the Hornburg|De verdedigers houden stand in Helm’s Deep tot de komst van versterkingen.
862|420|The Passing of the Grey Company|Aragorn kiest de weg onder de berg en roept de eedbrekers op.
924|438|Fall of Osgiliath|De troepen van Mordor steken de Anduin over en drijven Faramir terug.
916|439|Battle of the Pelennor Fields|De Rohirrim ontzetten Minas Tirith. Éowyn en Merry verslaan de Witch-king.
935|412|The Forbidden Pool|Faramir ontdekt Gollum bij de verboden vijver.
950|416|Shelob’s Lair|Sam verdedigt Frodo tegen Shelob in de tunnel boven Minas Morgul.
954|412|Tower of Cirith Ungol|Sam vindt Frodo terug in de toren.
948|362|Battle of the Morannon|Het leger van het Westen houdt Saurons aandacht bij de Black Gate.
989|402|Destruction of the Ring|De Ring valt met Gollum in het vuur van Mount Doom.
912|436|Coronation of Aragorn|Aragorn wordt gekroond tot koning van Gondor en Arnor.
637|252|The Grey Havens Departure|De Ring-bearers vertrekken uit de Grey Havens naar het Westen.
`)
entries(0,'012',`
1005|198|Ravenhill|Op deze uitloper van Erebor staat een oude wachtpost.
810|387|Dol Baran|De laatste heuvel van de zuidelijke uitlopers van de Misty Mountains.
808|457|Pinnath Gelin|De groene heuvels van westelijk Gondor.
893|358|The Wold|De hoge grasgronden in het noordoosten van Rohan.
908|377|The East Wall of Rohan|De westelijke rand van de Emyn Muil.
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
406|442|Meneltarma|De heilige berg van Númenor, met vijf uitlopers die de vijf landstreken scheiden.
409|395|Sorontil|Adelaars nestelen op de hoge kliffen van de noordkaap van Forostar.
356|422|Mountains of Andustar|De westelijke bergen van Númenor dalen steil af naar de kust.
`)
entries(1,'0',`
440|455|Rómenna|De oostelijke haven van Númenor ligt aan het einde van de weg uit Armenelos.
347|428|Andúnië|Een westelijke baai en haven waar de Faithful wonen.
370|448|Eldalondë|Hier meren de schepen van de Elves aan in de Bay of Eldanna.
403|472|Siril|De rivier stroomt van Meneltarma naar de Bay of Nindamos.
`)
entries(2,'0',`
425|450|Nimloth the Fair|Isildur redt een vrucht van de White Tree uit het koninklijke hof.
441|456|Flight of the Faithful|Elendil en zijn zonen ontkomen met negen schepen aan de ondergang van Númenor.
406|445|Downfall of Númenor|Na de aanval van Ar-Pharazôn op Aman verdwijnt het eiland in zee.|Akallabêth
`)
entries(0,'012',`
697|255|Hills of Scary|Steenachtig heuvelland in de Northfarthing van de Shire.
682|283|Green Hill Country|De golvende heuvels tussen Hobbiton en het oosten van de Shire.
683|258|The Hill|Bag End is gebouwd in de zuidhelling van deze heuvel.
706|282|Buckland|Het smalle land langs de oostoever van de Brandywine.
743|266|Bree-hill|Bree ligt aan de westzijde van deze heuvel.
758|285|Midgewater Marshes|Het drassige gebied ten westen van de Weather Hills.
800|269|Trollshaws|Beboste heuvels ten westen van Rivendell.
803|445|Hill of Erech|Hier staat de Black Stone of Erech.
919|421|Drúadan Forest|Dit bos ligt tegen de uitlopers van de White Mountains.
931|407|Cair Andros|Dit lange rotseiland verdeelt de Anduin in twee stromen.
948|443|Minas Morgul|De Tower of Sorcery heette vroeger Minas Ithil.|Tower of the Moon
959|381|Udûn|De ommuurde vallei direct binnen de Black Gate.
`)
entries(1,'012',`
963|382|Isenmouthe|De doorgang tussen het dal van Udûn en Gorgoroth.|Carach Angren
944|419|Straight Stair|De eerste steile trap op de weg naar Cirith Ungol.
947|416|Winding Stair|De tweede trap leidt omhoog naar de tunnel van Shelob.
954|419|Torech Ungol|Shelob bewaakt de donkere tunnel boven de Morgul Vale.|Shelob’s Lair
933|442|Morgulduin|Deze stroom loopt vanuit de Morgul Vale naar de Anduin.
908|415|Stonewain Valley|Een verborgen route langs het Drúadan Forest naar Minas Tirith.
900|409|Great West Road|Deze weg verbindt de hoofdstad van Gondor met Rohan.
875|402|Eastfold|De weg door de Eastfold volgt de voet van de White Mountains.
864|415|Dunharrow|Een oude kronkelweg klimt uit Harrowdale naar de legerplaats.
858|421|Dimholt|Door het donkere bos voert het pad naar de deur onder de berg.
855|412|Harrowdale|Het dal van de Snowbourn tussen Edoras en Dunharrow.
823|392|Deeping-coomb|Het dal dat naar de Hornburg voert.
810|380|Adorn|De grensrivier tussen de westelijke uitlopers van de White Mountains en de Isen.
920|366|Sarn Gebir|Stroomversnellingen van de Anduin, stroomopwaarts van de Argonath.
922|355|The Undeeps|Doorwaadbare plaatsen van de Anduin tussen de Wold en de Brown Lands.
918|343|Limlight|De rivier vormt de noordgrens van Rohan.
906|319|Silverlode|De Celebrant stroomt van het Mirrormere naar de Anduin.|Celebrant
887|307|Mirrormere|In het meer zag Durin een kroon van sterren.|Kheled-zâram
705|307|Sarn Ford|Hier steekt de oude weg ten zuiden van de Shire de Brandywine over.
703|282|Hay Gate|De weg van Buckland naar het Old Forest.
740|255|Greenway|De oude noord-zuidroute tussen de koninkrijken van de Dúnedain.
854|224|Goblin-gate|Ingang tot de verborgen tunnels van Goblin-town.
935|227|Forest Gate|Het westelijke begin van de Elf-path door Mirkwood.
960|225|Enchanted River|Wie het betoverde water aanraakt valt in slaap.
`)
entries(1,'3',`
538|234|Esgalduin|De rivier stroomt door Doriath langs de poorten van Menegroth.
516|228|Ford of Brithiach|Deze oversteek van de Sirion ligt ten noorden van Brethil.
548|191|Tarn Aeluin|Het verborgen meer van de laatste vrijbuiters van Dorthonion.
549|198|Dorthonion|Het beboste hoogland ten noorden van Doriath.|Taur-nu-Fuin
561|232|Ford of Arossiach|Een oversteek van de Aros aan de grens van Doriath.
560|305|Sarn Athrad|De dwergenweg uit de Blue Mountains steekt hier de Gelion over.
458|252|Ivrin|De bronnen van de Narog liggen in de bergen van Ered Wethrin.
`)
entries(2,'2',`
897|372|Meeting Éomer|De drie achtervolgers ontmoeten de ruiters van Éomer op de vlakten van Rohan.
859|399|The King of the Golden Hall|Gandalf bevrijdt Théoden van de invloed van Gríma.
914|431|Siege of Gondor|De stormram Grond breekt de Great Gate van Minas Tirith.
856|486|Capture of the Corsair Fleet|Aragorn bemachtigt de schepen van de Corsairs in Pelargir.
940|381|Passage of the Marshes|Gollum leidt Frodo en Sam door de Dead Marshes.
1030|397|Fall of Barad-dûr|De fundamenten van de Dark Tower bezwijken wanneer de Ring wordt vernietigd.
`)
for(const item of records){
 if(['Buckland','Midgewater Marshes','Trollshaws','Drúadan Forest','Cair Andros','Minas Morgul','Udûn'].includes(item.name))item.kind=1
}
