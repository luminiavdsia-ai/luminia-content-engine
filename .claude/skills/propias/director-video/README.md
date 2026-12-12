# Skills propias de `director-video`

Copia aquí la carpeta de cualquier skill que quieras que use el agente `director-video`. No hace falta tocar código.

## Cómo añadir una skill

1. Crea una carpeta con un nombre en minúsculas y guiones, por ejemplo `mi-skill/`.
2. Dentro, un archivo `SKILL.md` que empiece así:

   ```markdown
   ---
   name: mi-skill
   description: Qué hace y cuándo debe usarla el agente (una o dos frases).
   ---

   Instrucciones para el agente...
   ```

3. El `name` debe ser igual que el nombre de la carpeta.
4. Puedes añadir más archivos (referencias, ejemplos) junto al `SKILL.md`.

El agente lee todas las skills de esta carpeta además de las suyas. La prueba `npm test` avisa si una skill tiene mal el formato.
