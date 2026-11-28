---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
description: ""
draft: true
id: "000"
nombreJapones: ""
nombreIngles: ""
autor: ""
ilustrador: ""
demografia: ""
generos: []
portada: ""
# nota: |
#   Nota opcional sobre la obra o traducción.
sinopsis: |
  Sinopsis de la novela.
descargas:
  - grupo: "Nombre del Scan"
    volumenes:
      - numero: 1
        estado: "publicado"
        fechaActualizacion: "{{ now.Format "2006-01-02" }}"
        creditos:
          traductor: ""
          grupo: "Nombre del Scan"
          maquetador: "Saosora"
        drive: ""
        mediafire: ""
---
