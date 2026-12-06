---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
description: ""
draft: true
id: "000"
nombreJapones: ""
# nombreCoreano: ""                 # Opcional: usar en lugar de nombreJapones para novelas coreanas
# nombreChino: ""                   # Opcional: usar en lugar de nombreJapones para novelas chinas
nombreIngles: ""
autor: ""
ilustrador: ""
demografia: ""
generos: []
portada: ""
# estado: "finalizado"              # Opcional: indica que la obra ha finalizado ("finalizado")
# sinTraduccion: true               # Opcional: obra en español sin grupo traductor ni traductor (oculta scanGroupTitle y créditos de traducción)
# contenidoAdulto: true             # Opcional: indica si la obra contiene material +18
# relacionadas: []                  # Opcional: lista de IDs (3 dígitos) de series relacionadas o del mismo universo
# nota: |
#   Nota opcional sobre la obra o traducción.
sinopsis: |
  Sinopsis de la novela.
descargas:
  - grupo: "Nombre del Scan"
    # Especificar slugGrupo explícito en kebab-case ASCII siempre que el nombre visible difiera
    # de la carpeta en portadas/<id>/<slugGrupo>/ (p. ej. "Domen Translations" -> "gambarimasu-translations",
    # "Vlady Pasos" -> "anime-y-traducciones", o nombres con "&", apóstrofos o tildes).
    # slugGrupo: "nombre-del-scan"
    volumenes:
      - numero: 1
        # variante: "Ex"              # Opcional: "+", "++", "Ex", "Parte 2 · ENG", "CHJ · B&N", etc.
        # orden: 1.01                 # Opcional: clave decimal de orden para desempatar variantes del mismo numero
        # sufijoPortada: "-ex"        # Opcional (con guion inicial): resuelve v01-ex (.avif/.jpg)
        # archivoPortada: "v01-esp"   # Opcional (sin extensión): sustituye vXX/vXX.Y cuando cambia la base
        estado: "publicado"
        fechaActualizacion: "{{ now.Format "2006-01-02" }}"
        creditos:
          traductor: ""
          # grupo: "Nombre del Scan"  # Opcional: hereda descargas[].grupo si se omite
          maquetador: "Saosora"
        mediafire: ""
        # patreon: ""                 # Opcional: enlace directo a la publicación en Patreon (reemplaza mediafire)
---
