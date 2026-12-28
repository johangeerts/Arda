# Atlas van Arda

[Open de interactieve atlas](https://johangeerts.github.io/Arda/) · [Hobbiton](https://johangeerts.github.io/Arda/#Hobbiton/zoom) · [Rivendell](https://johangeerts.github.io/Arda/#Rivendell/zoom) · [Minas Tirith](https://johangeerts.github.io/Arda/#Minas-Tirith/zoom)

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

GitHub Pages gebruikt de hoofdmap van de branch `main`. Na een push naar die branch publiceert GitHub de wijzigingen. Gebruik relatieve paden zodat afbeeldingen en modules ook onder `/Arda/` bereikbaar zijn.

- `index.html` en `atlas.js` bevatten de bediening, navigatie en tijdvakken.
- `gazetteer.js` bevat de geografische namen en gebeurtenissen.
- `terrain.js` en `map-city.js` verbinden het wereldreliëf aan de stadsmodellen.
- `hobbiton.js`, `rivendell.js` en `minas-tirith.js` beschrijven de gedetailleerde locaties.
- De bijbehorende fotobeelden en dieptekaarten staan in `hobbiton/`, `rivendell/` en `minas-cinema/`.

Dit is een onofficiële fanatlas. De plaatsing en schaal van het landschap zijn artistieke interpretaties. Zie de bijgevoegde licenties voor Three.js, Cinzel en Lucide en de [bron van het omgevingslicht](material-credits.txt).
