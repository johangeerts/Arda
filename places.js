import {positions,landmarks} from './gazetteer.js'
const sites=[
['Hobbiton',342,237,'house','Hobbits','Onder de groene heuvels van the Shire liggen de ronde voordeuren van Hobbiton. Hier begint zowel Bilbo’s als Frodo’s reis.','Balingshoek|Feestweide|De Groene Draak'],
['Bree',489,334,'landmark','Mensen','In de herberg ontmoet Frodo een geheimzinnige noorderling die men Strider noemt.','De Steigerende Pony|Markt|Westpoort'],
['Rivendell',624,208,'trees','Elven','In de verborgen vallei van Elrond vindt het reisgezelschap onderdak tussen de bergen.','Huis van Elrond|Raadsplein|Brug'],
['Moria',735,396,'mountain','Orks','Onder de Misty Mountains liggen de donkere zalen van een verloren dwergenrijk.','Brug van Khazad-dûm|Kamer van Mazarbul|Oostpoort'],
['Lothlórien',890,464,'tree-deciduous','Elven','Het gezelschap rust uit tussen de gouden mallornbomen van het woud van Galadriel.','Caras Galadhon|Spiegel van Galadriel|Woudpoort'],
['Isengard',610,552,'tower-control','Orks','In de ring van Isengard verrijst Orthanc boven de smederijen van Saruman.','Orthanc|Smederijen|Ringmuur'],
['Edoras',766,646,'crown','Mensen','Vanaf de Golden Hall kijkt de koning van Rohan uit over het grasland.','Meduseld|Trappenplein|Stadspoort'],
['Helm’s Deep',518,694,'swords','Mensen','In de nauwe kloof verdedigen de Rohirrim de vesting tegen het leger van Saruman.','Hoornburg|Binnenhof|Dieptemuur'],
['Minas Tirith',907,748,'castle','Mensen','Zeven verdedigingsringen klimmen omhoog naar de White Tower van Gondor.','White Tower|Hof van de Fontein|Grote Poort'],
['Mount Doom',1286,632,'flame','Orks','Alleen in het vuur waarin de One Ring werd gesmeed kan hij worden vernietigd.','Doemspleten|Lavaveld|Weg van Sauron'],
['Erebor',1296,117,'mountain','Dwergen','Diep onder de Lonely Mountain bewaakt een draak de rijkdom van de dwergen.','Troonzaal|Schatkamer|Hoofdpoort'],
['Lake-town',1230,352,'ship','Mensen','De houten huizen van Esgaroth rusten op palen in Long Lake.','Raadhuis|Handelskade|Aanlegsteiger'],
['Woodland Realm',1045,241,'trees','Elven','Het pad door het donkere woud voert naar de hallen van de Elfenkoning.','Koningszaal|Wijnkelders|Bosweg'],
['Lindon',175,319,'trees','Elven','Aan de westkust regeert Gil-galad over het elfenrijk Lindon.','Koninklijk hof|Boomgaard|Haven'],
['Eregion',552,423,'landmark','Elven','In Ost-in-Edhil zoeken de smeden van Celebrimbor naar een manier om de macht van mithril te benutten.','Grote smidse|Werkplaats|Westpoort'],
['Khazad-dûm',735,396,'mountain','Dwergen','In de Second Age bloeit het dwergenrijk onder de Misty Mountains. Hier komt Elrond naar zijn oude vriend Durin.','Koningshal|Mithrilmijn|Oostpoort'],
['Tirharad',1175,746,'house','Mensen','Een dorp in de Southlands, waar de bewoners de eerste tekenen van oprukkend kwaad ontdekken.','Herberg|Waterput|Wachttoren'],
['Grey Havens',197,436,'ship','Elven','Vanaf de kade vertrekken de witte schepen over de zee naar het Westen.','Scheepswerf|Havenplein|Pier'],
['Black Gate',1106,531,'castle','Orks','De Morannon sluit de noordelijke toegang tot Mordor af.','Wachttoren|Legerkamp|Poort'],
['Barad-dûr',1416,507,'tower-control','Orks','De Dark Tower beheerst de vlakte van Gorgoroth.','Donkere Toren|Smederij|Brug'],
['Anduin',948,277,'footprints','Mensen','Aan de oostkant van de bergen volgt het gezelschap de vallei van de Anduin.','Wachthuis|Vuurplaats|Doorwaadbare plaats']
]
sites.push(
['Gondolin',784,218,'castle','Elven','In de vallei van Tumladen sticht Turgon een verborgen stad. Tuor bereikt haar door de zeven poorten.','Toren van de Koning|Fonteinplein|Grote Poort'],
['Angband',798,83,'flame','Orks','Onder de drie toppen van Thangorodrim ligt de vesting van Morgoth. Hier dringen Beren en Lúthien binnen om een Silmaril te bemachtigen.','IJzeren troon|Smederij|Poort van Angband'],
['Menegroth',840,433,'trees','Elven','In Doriath liggen de Thousand Caves van Thingol en Melian, aan de rivier de Esgalduin.','Troonzaal|Grote hal|Stenen brug'],
['Nargothrond',476,570,'mountain','Elven','Finrod laat zijn verborgen zalen uitgraven in de hoge oever van de Narog.','Paleis van Finrod|Binnenhof|Brug over de Narog'],
['Havens of Sirion',776,798,'ship','Elven','Bij de monding van de Sirion vinden overlevenden van Gondolin en Doriath een toevlucht. Hier bouwt Eärendil zijn schip Vingilot.','Scheepswerf|Havenplein|Kade'],
['Nogrod',1350,564,'mountain','Dwergen','In de Blue Mountains wonen de meestersmeden van Nogrod, beroemd om hun werk in metaal en steen.','Koningszaal|Smidse|Bergpoort'],
['Vinyamar',202,414,'landmark','Elven','In Turgons verlaten paleis aan de kust van Nevrast vindt Tuor de wapenrusting die voor hem is achtergelaten.','Paleis|Terras|Zeepoort'])
const eras=[
['The Rings of Power','Second Age',[13,14,15,29,16,9],[13,14,15,16,9]],
['The Hobbit','Third Age · 2941',[0,2,20,12,11,10],[0,1,2,20,12,11,10,5,4]],
['The Lord of the Rings','Third Age · 3018–3019',[0,1,2,3,4,18,9],[0,1,2,3,4,5,6,7,8,9,17,18,19]]]
eras.push(['Beleriand','First Age',[27,21,25],[21,22,23,24,25,26,27]])

sites.push(['Umbar',677,575,'ship','Corsairs','Vanuit de beschutte haven van Umbar varen de zwartgezeilde schepen van de Corsairs noordwaarts.',''])
sites.push(['Armenelos',425,451,'crown','Númenóreans','Aan de oostflank van Meneltarma ligt de hoofdstad van Númenor. In het koninklijke hof groeit de White Tree, Nimloth.',''])
for(let i=0;i<sites.length;i++){
 [sites[i][1],sites[i][2]]=positions[i]
 sites[i][6]=landmarks[i]
}
const labelsOf=['Second Age','Third Age · 2941','Third Age · 3018–3019','First Age']
export {sites,eras,labelsOf}
