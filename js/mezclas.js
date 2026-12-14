// Mezclas de la práctica «Mezclas: disolver, saturar y separar».
// Guiada: mezclas de práctica P1, P2 y P3. Libre: las 30 numeradas, una por alumno.
// Los dos juegos no coinciden, para que la Guiada no revele la clave de la Libre.
// Cada mezcla: gramos de [hierro, arena, sal]. La clave de las numeradas va en la guía docente.
// Solubilidad de la sal común: 36 g por 100 g de agua a 20 °C.
window.SOLUBILIDAD = 0.36;                     // g de sal por g (≈ mL) de agua a 20 °C
window.MEZCLAS = {
  guiada: {
    P1: [3.00, 8.60, 8.40],
    P2: [4.50, 12.30, 8.20],
    P3: [1.80, 6.90, 9.30]
  },
  libre: [
    [2.40,8.60,7.60],[2.20,9.20,9.40],[5.10,9.00,8.80],[3.00,6.60,8.00],[2.60,10.40,5.00],
    [5.40,7.20,6.00],[4.60,8.60,10.00],[2.40,8.60,5.40],[4.10,9.20,5.80],[3.50,7.80,9.20],
    [5.60,10.40,5.40],[5.00,10.00,7.20],[5.60,7.20,9.60],[5.10,10.00,7.60],[3.20,10.80,9.00],
    [2.60,8.40,7.40],[3.00,8.20,8.20],[5.40,9.40,7.80],[4.10,8.00,9.00],[3.40,6.00,9.20],
    [3.10,10.60,9.00],[4.20,8.40,6.40],[5.60,10.60,7.80],[3.90,10.00,7.20],[5.40,10.80,7.20],
    [5.10,9.20,9.80],[5.40,9.80,5.40],[4.70,6.00,7.20],[2.10,10.60,8.00],[2.20,9.20,6.20]
  ].reduce(function (o, e, i) { o[i + 1] = e; return o; }, {})
};
