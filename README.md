# Práctica: Mezclas (disolver, saturar y separar)

Práctica virtual de laboratorio de [SimulaCiencia](https://simulaciencia.es) para 2.º y 3.º de ESO. El alumnado recibe una mezcla numerada de arena, sal y limaduras de hierro y tiene que separarla y cuadrar las masas: imán dentro de una bolsa, disolver la sal en la cantidad justa de agua, filtrar, comprobar el filtrado con un láser (efecto Tyndall), evaporar en cápsula y secar la arena.

Todo el material se coge y se arrastra, como en el laboratorio. Los errores no se impiden: dejan huella (cristales sin disolver, filtrado turbio, sal que salta, arena húmeda que pesa de más) y el informe final los explica.

## Parámetros del enlace

| Parámetro | Valores | Qué hace |
|---|---|---|
| `nivel` | `guiada`, `libre` | Guiada: guion de 8 pasos y cuaderno corregido. Libre: 30 mezclas numeradas, sin corrección. |
| `curso` | `2`, `3` | 3.º calcula el agua necesaria y los porcentajes en masa. |
| `mezcla` | `P1`-`P3` (guiada), `1`-`30` (libre) | Mezcla que se entrega. |
| `fijo` | `1` | Oculta los selectores para que el alumnado no los cambie. |

## Estructura

- `index.html`, `css/practica.css`
- `js/mezclas.js`: composición de las mezclas (clave del profesorado).
- `js/material/`: dibujos de material de la biblioteca común (SVG).
- `js/banco.js`: material propio de esta práctica (cápsula, placa, imán, láser, papel de filtro…).
- `js/practica.js`: modelo, gestos, guion y cuaderno.

Sin dependencias ni compilación: basta con abrir `index.html`.

## Licencia

Código bajo licencia MIT (`LICENSE`). Contenidos didácticos según `LICENSE-CONTENT.md`.
