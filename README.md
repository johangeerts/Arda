# Atlas van Arda

**[Download Arda.html via GitHub](https://github.com/johangeerts/Arda/releases/latest/download/Arda.html)**

Open het gedownloade bestand in een recente desktopbrowser. De kaart, modellen en beelden zitten in het bestand. De 3D-weergave gebruikt WebGL 2. Als de browser geen WebGL 2 ondersteunt, opent de atlas in 2D met plaatsbeelden.

Verken de wereld van Tolkien in vier tijdvakken. Zoom met het muiswiel of met twee vingers. Kies een kijkpunt in een van de drie gedetailleerde steden. Met **Filmbeeld** open je een afzonderlijke sfeerimpressie met diepte. Met **Vrij draaien** keer je terug naar het 3D-model.

## Lokaal starten

Installeer Git en Python 3. Voer in een terminal de volgende opdrachten uit.

```sh
git clone https://github.com/johangeerts/Arda.git
cd Arda
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost op poort 8000](http://127.0.0.1:8000/) in een browser met WebGL 2. Op Windows kun je `py -m http.server 8000 --bind 127.0.0.1` gebruiken. De modules en dieptebestanden worden via HTTP geladen. Er is geen build nodig.

## Bijwerken

Voor online toegang kun je bij [Settings → Pages](https://github.com/johangeerts/Arda/settings/pages) eenmalig **Deploy from a branch → main → / (root) → Save** kiezen. Zodra Pages actief is, publiceert GitHub elke push naar `main` op de [online atlas](https://johangeerts.github.io/Arda/).

Een nieuwe downloadversie maak je met Python 3.9 of nieuwer door `python3 scripts/offline.py` uit te voeren. Voeg de resulterende `Arda.html` toe aan een nieuwe GitHub Release. Deze download wordt afzonderlijk bijgewerkt.

Gebruik relatieve paden zodat afbeeldingen en modules ook onder `/Arda/` bereikbaar zijn.

- `index.html` en `atlas.js` bevatten de bediening, navigatie en tijdvakken.
- `gazetteer.js` bevat de geografische namen en gebeurtenissen.
- `terrain.js` en `map-city.js` verbinden het wereldreliëf aan de stadsmodellen.
- `hobbiton.js`, `rivendell.js` en `minas-tirith.js` beschrijven de gedetailleerde locaties.
- De bijbehorende fotobeelden en dieptekaarten staan in `hobbiton/`, `rivendell/` en `minas-cinema/`.

Dit is een onofficiële fanatlas. De plaatsing en schaal van het landschap zijn artistieke interpretaties. Zie de bijgevoegde licenties voor Three.js, Cinzel en Lucide en de [bron van het omgevingslicht](material-credits.txt).
