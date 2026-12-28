# Atlas van Arda

**[Start de online atlas](https://johangeerts.github.io/Arda/)** · [Rivendell](https://johangeerts.github.io/Arda/#Rivendell/zoom) · [Hobbiton](https://johangeerts.github.io/Arda/#Hobbiton/zoom) · [Minas Tirith](https://johangeerts.github.io/Arda/#Minas-Tirith/zoom)

**[Download de offline atlas als zip](https://github.com/johangeerts/Arda/archive/refs/heads/download.zip)**

Pak het zipbestand uit en open `Arda.html` in een recente desktopbrowser. De kaart, modellen en beelden zitten in het bestand. De 3D-weergave gebruikt WebGL 2. Als de browser geen WebGL 2 ondersteunt, opent de atlas in 2D met plaatsbeelden.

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

GitHub Pages publiceert de hoofdmap van `main` automatisch op de [online atlas](https://johangeerts.github.io/Arda/). Je kunt de voortgang van een update volgen in [Actions](https://github.com/johangeerts/Arda/actions).

De offline download is een afzonderlijke momentopname in de branch `download`. Maak vanuit de hoofdmap van de repository met Python 3.9 of nieuwer een nieuwe versie. Gebruik de eerste twee opdrachten alleen om de werkmap voor de download eenmalig aan te maken.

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
- `hobbiton.js`, `rivendell.js` en `minas-tirith.js` beschrijven de gedetailleerde locaties.
- De bijbehorende fotobeelden en dieptekaarten staan in `hobbiton/`, `rivendell/` en `minas-cinema/`.

Dit is een onofficiële fanatlas. De plaatsing en schaal van het landschap zijn artistieke interpretaties. Zie de bijgevoegde licenties voor Three.js, Cinzel en Lucide en de [bron van het omgevingslicht](material-credits.txt).
