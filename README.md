# BANG! Role Distributor

Web app estática en español para repartir al azar los roles, los personajes y los asientos de una partida de **BANG!**, incluyendo Vaqueros No Jugadores (VNJ).

## Cómo usarla

1. Abre `index.html` en cualquier navegador moderno. No necesita instalación ni servidor.
2. Elige el número total de jugadores (3–8).
3. Ajusta cuántos serán humanos; el resto serán VNJ.
4. Si hay humanos, puedes escribir un nombre para cada uno. Los nombres aparecen en la mesa y en las cartas.
5. Decide el sheriff de inicio: que salga al azar entre todos los jugadores o que lo ocupe un humano concreto.
6. Marca las expansiones que quieras incluir: Juego Base, Dodge City, Wild West Show y La Bala.
7. Pulsa **REPARTIR**.

El resultado muestra el mapa de la mesa y una carta por asiento con el rol, el personaje, la expansión y si es humano o VNJ. Puedes volver a repartir con los mismos ajustes o cambiar la configuración.

## Reglas aplicadas

- El número de roles depende del total de jugadores (1 sheriff, alguaciles, forajidos y renegados).
- Los roles, los personajes y los asientos se sortean de forma independiente.
- Si eliges un sheriff humano, ese jugador recibe el rol de Sheriff y el resto de roles se sortean entre los demás.
- Cada personaje se asigna como máximo una vez por partida.
- Los personajes que necesitan decisiones de un jugador humano nunca se asignan a un VNJ:
  Kit Carlson, Pedro Ramirez, Jesse Jones, Pat Brennan, Chuck Wengam, Jose Delgado, Vera Custer, Doc Holyday, Molly Stark, Greygory Deck, Flint Westwood, Lee van Kliff, Claus el Santo y Uncle Will.
- Si las expansiones elegidas no tienen suficientes personajes (o suficientes personajes aptos para VNJ), la app lo avisa y desactiva el reparto.

## Archivos

- `index.html` — estructura y contenido.
- `styles.css` — estilos del salvaje oeste y diseño responsive.
- `app.js` — datos de personajes, validación y lógica del reparto.

Herramienta no oficial, sin relación con los propietarios de BANG!.
