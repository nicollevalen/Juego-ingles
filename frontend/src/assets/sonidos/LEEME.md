Los sonidos del juego: 5 efectos y la música de fondo. Los escogió Michel el 22-dic
oyendo varias opciones de cada uno. Todos tienen licencia CC0 (dominio público): se pueden usar
sin pedir permiso y sin citar, pero igual se citan aquí y en el informe.

| Archivo | Qué es | Cuándo suena | Original | Paquete o página | Autor |
|---|---|---|---|---|---|
| `acierto.wav` | Campanita que sube (0,3 s) | Al responder bien | `confirmation_001.ogg` | [Interface Sounds](https://kenney.nl/assets/interface-sounds) | Kenney |
| `corazon.wav` | Cuerdas pellizcadas, dos notas que bajan (0,5 s) | Al perder un corazón | `jingles_PIZZA05.ogg` | [Music Jingles](https://kenney.nl/assets/music-jingles) | Kenney |
| `fin.wav` | Tambor metálico del Caribe (1,4 s) | Al terminar una lección con vidas | `jingles_STEEL02.ogg` | [Music Jingles](https://kenney.nl/assets/music-jingles) | Kenney |
| `sin-vidas.wav` | Cuerdas pellizcadas que bajan (1 s) | Al quedarse sin vidas | `jingles_PIZZA01.ogg` | [Music Jingles](https://kenney.nl/assets/music-jingles) | Kenney |
| `ficha.wav` | Pellizco suave (0,1 s) | Al tocar una ficha o una opción | `pluck_001.ogg` | [Interface Sounds](https://kenney.nl/assets/interface-sounds) | Kenney |
| `musica.mp3` | Piano tranquilo, se repite cada 25 s | Inicio de sesión, registro y mapa | `JRPG Piano.mp3` | [JRPG Piano](https://opengameart.org/content/jrpg-piano) | Joth |

Los efectos venían en OGG. Se pasaron a WAV (mono, 32 kHz, 16 bits) porque los iPhone anteriores a
iOS 18.4 no leen bien el OGG, y se dejaron todos con el mismo volumen máximo (−3 dB), para que
`sonido.js` los mezcle parejo. La música va tal cual se descargó.

Para cambiar un sonido: se reemplaza el archivo con el mismo nombre y las mismas reglas (WAV mono
para los efectos, MP3 para la música). No se toca `sonido.js`.
