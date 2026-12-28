# Atlas van Arda

**[Start de online atlas](https://johangeerts.github.io/Arda/)** · [Bree](https://johangeerts.github.io/Arda/?v=west-1#Bree/zoom) · [Rivendell](https://johangeerts.github.io/Arda/#Rivendell/zoom) · [Hobbiton](https://johangeerts.github.io/Arda/#Hobbiton/zoom) · [Minas Tirith](https://johangeerts.github.io/Arda/#Minas-Tirith/zoom)

**[Download de offline atlas als zip](https://github.com/johangeerts/Arda/archive/refs/heads/download.zip)**

Pak het zipbestand uit en open `Arda.html` in een recente desktopbrowser. De kaart, modellen en beelden zitten in het bestand. De 3D-weergave gebruikt WebGL 2. Als de browser geen WebGL 2 ondersteunt, opent de atlas in 2D met plaatsbeelden.

Verken de wereld van Tolkien in vier tijdvakken. Zoom met het muiswiel of met twee vingers. Kies een kijkpunt in een van de vier gedetailleerde steden en dorpen. Met **Filmbeeld** open je een afzonderlijke sfeerimpressie met diepte. Met **Vrij draaien** keer je terug naar het 3D-model.

## Verhoudingen en bronnen

Open [Middle-earth](https://johangeerts.github.io/Arda/?v=west-1#Middle-earth), [Mordor](https://johangeerts.github.io/Arda/?v=west-1#Mordor) of [Harad](https://johangeerts.github.io/Arda/?v=west-1#Harad) recht van boven. In de Third Age ligt de Black Gate tussen de Ash Mountains en de Mountains of Shadow. Volg de stippellijn vanaf de Dead Marshes zuidwaarts door Ithilien en via Cirith Ungol naar Mount Doom.

Voor het westen van Middle-earth geeft [The West of Middle-earth at the End of the Third Age](https://tolkiengateway.net/wiki/The_West_of_Middle-earth_at_the_End_of_the_Third_Age) van Christopher Tolkien de verhoudingen aan. Horizontaal en verticaal op de grond geldt dezelfde schaal. De bergen, kustlijnen, rivieren en locaties zijn met de hand benaderd. De [kaart van Rohan, Gondor en Mordor](https://tolkiengateway.net/wiki/Map_of_Rohan,_Gondor,_and_Mordor) geeft extra detail rond de Anduin en de toegangen tot Mordor. Voor de zuidkust en Umbar is ook de [General Map of Middle-earth](https://tolkiengateway.net/wiki/General_Map_of_Middle-earth) gebruikt. De kaartbeelden zelf zijn niet opgenomen in de atlas.

Er bestaat geen complete kaart van Arda met diezelfde detaillering en schaal voor alle tijdvakken. De aansluiting van [Beleriand](https://tolkiengateway.net/wiki/Map_of_Beleriand_and_the_Lands_to_the_North), de plaatsing van Númenor, Aman, het verre oosten en zuiden en de locaties uit de serie zijn interpretaties. De hoogte van de bergen en de afmetingen van de stadsmodellen zijn uitvergroot. De stippellijnen geven het verloop van de reizen bij benadering weer.

## Bree

Volg in **The Hobbit** of **The Lord of the Rings** de East Road door de [West-gate](https://johangeerts.github.io/Arda/#3d/Bree/west). De weg buigt bij [The Prancing Pony](https://johangeerts.github.io/Arda/#3d/Bree/pony) af naar de [South-gate](https://johangeerts.github.io/Arda/#3d/Bree/south). Kijk vanaf [Bree-hill](https://johangeerts.github.io/Arda/#3d/Bree/hill) uit over het dorp of zoom in op [Market Square](https://johangeerts.github.io/Arda/#3d/Bree/market). **Filmbeeld** toont één afzonderlijk dorpsgezicht. Kies een kijkpunt om weer vrij te draaien.

De ligging van de wegen, de haag en de herberg volgt [Tolkiens schets van Bree](https://tolkiengateway.net/w/images/b/b0/J.R.R._Tolkien_-_Plan_of_Bree.jpeg). De [beschrijving en illustraties van de herberg](https://tolkiengateway.net/wiki/The_Prancing_Pony) en [filmbeelden](https://councilofelrond.com/imagegallerycats/05-sign-of-the-prancing-pony/) dienden als visuele referentie. De bebouwing, het marktplein en de precieze afmetingen zijn een eigen interpretatie. In het model is één eenheid één meter. Op de wereldkaart zijn de nederzettingen uitvergroot om ze herkenbaar te houden.

## Lokaal starten

Installeer Git en Python 3. Voer in een terminal de volgende opdrachten uit.

```sh
git clone https://github.com/johangeerts/Arda.git
cd Arda
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost op poort 8000](http://127.0.0.1:8000/) in een browser met WebGL 2. Op Windows kun je `py -m http.server 8000 --bind 127.0.0.1` gebruiken. De modules en dieptebestanden worden via HTTP geladen. Er is geen build nodig.

## Bijwerken

GitHub Pages publiceert de hoofdmap van `main` automatisch op de [online atlas](https://johangeerts.github.io/Arda/). Je kunt de voortgang van een update volgen in [Actions](https://github.com/johangeerts/Arda/actions).

De bergkammen en passen in `geography.js` sturen zowel het 3D-reliëf als de kleurlaag aan. Na wijzigingen aan het terrein maak je `west.webp` opnieuw met `node scripts/west.mjs` (Node.js 22.12 of nieuwer met `sharp` geïnstalleerd). Controleer ligging, passen en de aansluiting van de steden met `node scripts/check-terrain.mjs`.

Voer na wijzigingen aan JavaScript `python3 scripts/version.py` uit en neem de bijgewerkte `index.html` mee in dezelfde commit. Zo krijgen alle gewijzigde modules een eigen versie in de browsercache. De offline download is een afzonderlijke momentopname in de branch `download`. Maak vanuit de hoofdmap van de repository met Python 3.9 of nieuwer een nieuwe versie. Gebruik de eerste twee opdrachten alleen om de werkmap voor de download eenmalig aan te maken.

```sh
git fetch origin download
git worktree add ../Arda-download download
git -C ../Arda-download pull --ff-only
python3 scripts/offline.py ../Arda-download/Arda.html
git -C ../Arda-download add Arda.html
git -C ../Arda-download commit -m "Werk de offline atlas bij"
git -C ../Arda-download push origin download
```

Gebruik relatieve paden zodat afbeeldingen en modules ook onder `/Arda/` bereikbaar zijn.

- `index.html` en `atlas.js` bevatten de bediening, navigatie en tijdvakken.
- `gazetteer.js` bevat de geografische namen en gebeurtenissen.
- `terrain.js` en `map-city.js` verbinden het wereldreliëf aan de stadsmodellen.
- `hobbiton.js`, `bree.js`, `rivendell.js` en `minas-tirith.js` beschrijven de gedetailleerde locaties.
- De bijbehorende fotobeelden en dieptekaarten staan in `hobbiton/`, `rivendell/` en `minas-cinema/`.

Dit is een onofficiële fanatlas. De plaatsing en schaal van het landschap zijn artistieke interpretaties. Zie de bijgevoegde licenties voor Three.js, Cinzel en Lucide en de [bron van het omgevingslicht](material-credits.txt).
