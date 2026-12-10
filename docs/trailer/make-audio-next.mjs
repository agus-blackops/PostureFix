#!/usr/bin/env node
/**
 * Banda sonora de PostureFix NEXT (102 s). Cada sonido cae en el instante exacto
 * de `next.html`: los golpes de «NEXT», las transiciones, la línea de versiones,
 * las fichas de la 2.2, el tráiler de ORI (pitido, móvil, cámara, tarjetas y el
 * gran golpe del logo), la demo y la fecha del 23 de enero de 2027.
 *
 *   node docs/trailer/make-audio-next.mjs salida.wav
 */
import { createMixer } from './audio-lib.mjs';
import { makeMusic } from './audio-music.mjs';

const DURATION = 102.5;
const mixer = createMixer(DURATION);
const { TAU, mtof, clamp01, add, tone, noise, kick, snare, whoosh, impact, silenceGap, finish } = mixer;
const music = makeMusic(mixer);
const riser = (t0, dur, amp = 0.28) =>
  noise(t0, dur, { amp, tau: 9, a: dur * 0.95, lp: (tr) => 300 + 9000 * clamp01(tr / dur) ** 2 });
const ping = (t, f, amp = 0.18) => tone(t, 0.5, f, { amp, tau: 0.16, shape: 'bell' });
const pop = (t, f = 880, amp = 0.16) => { tone(t, 0.18, f, { amp, tau: 0.06, shape: 'bell' }); noise(t, 0.05, { amp: 0.08, tau: 0.015, hp: true }); };
const click = (t, amp = 0.07) => noise(t, 0.03, { amp, tau: 0.008, hp: true });
const drone = (t0, dur, base, amp = 0.12) =>
  add(t0, dur, (tr) => {
    const env = Math.min(1, tr / 0.8) * Math.min(1, (dur - tr) / 0.6);
    return (Math.sin(TAU * base * tr) + 0.5 * Math.sin(TAU * base * 1.5 * tr) + 0.3 * Math.sin(TAU * base * 2.01 * tr)) * env * amp;
  });

// ------------------------------------------------------------- 0–7.4: intro
drone(0, 4.2, 55, 0.1);
whoosh(0.2, 0.9, 0.14); // la línea que se dibuja
[1.18, 1.32, 1.46].forEach((t, i) => ping(t, [660, 990, 1320][i], 0.13)); // el pulso
pop(1.95, 990, 0.2); // aparece el logo
whoosh(2.85, 0.5, 0.12);
riser(2.4, 0.9, 0.22);
[3.3, 3.52, 3.74].forEach((t, i) => { kick(t, 0.5); impact(t, 0.35); tone(t, 0.25, mtof(45 + i * 3), { amp: 0.22, tau: 0.12, shape: 'square' }); });
impact(3.96, 0.9); kick(3.96, 0.7); // la T naranja
[57, 60, 64, 69].forEach((m) => tone(3.96, 3.4, mtof(m), { amp: 0.08, tau: 1.3, shape: 'tri' }));
music(4.3, 37.2, 4.3, { drumsFrom: 4.3, snareFrom: 8.3, arpAmp: 0.1, padAmp: 0.05 });
ping(4.7, 1175, 0.12); pop(5.1, 1568, 0.12);

// ----------------------------------------------------------- transiciones
[7.4, 12.5, 27.0, 62.75, 83.9].forEach((b) => whoosh(b - 0.35, 0.7, 0.2));

// ------------------------------------------------------- 7.4–12.5: agenda
[8.0, 8.4, 8.8].forEach((t, i) => { pop(t, [660, 784, 988][i], 0.15); whoosh(t - 0.1, 0.3, 0.08); });

// --------------------------------------------------- 12.5–27: versiones
[12.8, 13.05, 13.3].forEach((t, i) => pop(t, [523, 587, 659][i], 0.12));
[18.2, 19.9, 22.1].forEach((t, i) => { pop(t, [784, 880, 1046][i], 0.15); whoosh(t - 0.15, 0.3, 0.07); });
tone(22.1, 1.4, 1568, { amp: 0.1, tau: 0.5, shape: 'bell' }); // la 2.2 brilla
riser(24.6, 2.4, 0.26);
[25.8, 26.2, 26.6].forEach((t) => kick(t, 0.4));

// ------------------------------------------------- 27–37.4: foco en la 2.2
impact(27.3, 0.85); kick(27.3, 0.7);
[57, 61, 64, 69].forEach((m) => tone(27.3, 2.4, mtof(m), { amp: 0.08, tau: 1.0, shape: 'tri' }));
pop(27.9, 1318, 0.16);
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88];
PENTA.forEach((m, i) => pop(28.5 + i * 0.28, mtof(m), 0.13));
whoosh(31.3, 0.5, 0.1);

// --------------------------------------------- 37.4–40.6: «Y ahora…»
silenceGap(37.15, 37.35);
drone(37.3, 3.2, 41.2, 0.08);
for (let i = 0; i < 8; i++) click(37.8 + i * 0.1, 0.09); // máquina de escribir
riser(38.2, 0.8, 0.2);
impact(39.0, 0.6);
[45, 52, 57, 64].forEach((m) => tone(39.0, 1.8, mtof(m), { amp: 0.08, tau: 0.7, shape: 'tri' }));
silenceGap(40.35, 40.8);

// -------------------------------------------- 40.8–62.7: tráiler de ORI
music(40.8, 54.6, 40.8, { drumsFrom: 999, padAmp: 0.07, arpAmp: 0.06 });
drone(40.8, 13.8, 36.7, 0.07);
[40.8, 43.6, 46.4, 49.2, 52.0].forEach((t) => { kick(t, 0.55); add(t, 1.2, (tr) => Math.sin(TAU * (70 - 25 * tr) * tr) * Math.exp(-tr / 0.45) * 0.35); });
// a) el pitido de siempre
[41.0, 42.05].forEach((t) => tone(t, 0.2, 1046, { amp: 0.3, a: 0.004, hold: true, shape: 'square' }));
// b) el móvil se inclina
whoosh(43.8, 0.6, 0.12); whoosh(44.7, 0.6, 0.1);
// c) la cámara: obturador y puntos que se encienden
noise(46.5, 0.08, { amp: 0.25, tau: 0.02, hp: true }); noise(46.62, 0.06, { amp: 0.18, tau: 0.02, hp: true });
[46.8, 46.95, 47.1, 47.25, 47.4].forEach((t, i) => pop(t, mtof(76 + i * 2), 0.09));
// d) las tarjetas en abanico
[49.4, 49.58, 49.76].forEach((t, i) => { whoosh(t - 0.05, 0.25, 0.1); pop(t + 0.1, mtof(79 + i * 3), 0.11); });
// e) todo converge
riser(52.1, 2.55, 0.34);
add(52.1, 2.5, (tr) => Math.sin(TAU * (110 + 500 * (tr / 2.5) ** 2) * tr) * 0.12 * Math.min(1, tr / 0.3));
silenceGap(54.6, 54.75);
// f) nace ORI
impact(54.75, 1.1); kick(54.75, 0.9);
[33, 45, 52, 57, 61, 64].forEach((m) => tone(54.75, 4.5, mtof(m), { amp: 0.09, a: 0.02, tau: 2.0, shape: 'tri' }));
add(54.8, 1.4, (tr) => Math.sin(TAU * (400 + 900 * (tr / 1.4)) * tr) * 0.05 * Math.sin(Math.PI * tr / 1.4)); // el anillo se dibuja
pop(55.4, 1568, 0.16); // la cabeza
whoosh(55.7, 0.8, 0.1); // la espalda se endereza
impact(56.8, 0.55); kick(56.8, 0.6); // «ORI»
music(56.8, 62.7, 56.8, { drumsFrom: 56.8, snareFrom: 58.8, arpAmp: 0.12, padAmp: 0.06 });
[72, 76, 79, 84].forEach((m, k) => tone(57.6 + k * 0.08, 2.0, mtof(m), { amp: 0.1, tau: 0.9, shape: 'bell', pan: (k - 1.5) / 3 }));

// -------------------------------------------------- 62.75–84: demo de ORI
music(63.0, 83.6, 63.0, { drumsFrom: 63.4, snareFrom: 68.6, arpAmp: 0.09, padAmp: 0.05 });
[63.4, 68.6, 73.8, 79.0].forEach((t, i) => pop(t, mtof([76, 79, 81, 84][i]), 0.15));
// el aviso de la demo: el pitido y la cuenta de la app
[1046, 1568, 1046].forEach((f, i) => tone(68.8 + i * 0.28, 0.18, f, { amp: 0.22, a: 0.004, hold: true, shape: 'square' }));
[660, 784].forEach((f, i) => tone(69.9 + i * 0.7, 0.45, f, { amp: 0.2, tau: 0.14, shape: 'bell' }));
ping(72.9, 1318, 0.14); // vuelve a «Bien»
for (let i = 0; i < 7; i++) pop(74.4 + i * 0.1, mtof(72 + i * 2), 0.08); // barras
[79.4, 79.8].forEach((t, i) => { pop(t, mtof(84 + i * 3), 0.13); whoosh(t - 0.1, 0.3, 0.07); });

// --------------------------------------- 84–96: fecha de lanzamiento
whoosh(84.2, 0.5, 0.12); whoosh(84.8, 0.6, 0.12);
for (let i = 0; i < 16; i++) snare(84.9 + i * 0.055, 0.06 + 0.012 * i); // redoble
riser(84.8, 1.0, 0.3);
silenceGap(85.72, 85.8);
impact(85.8, 1.0); kick(85.8, 0.8); // «23»
whoosh(86.55, 0.5, 0.12);
impact(87.3, 0.6); kick(87.3, 0.6); // «ENERO»
impact(87.9, 1.0); kick(87.9, 0.8); // «2027»
[45, 57, 61, 64, 69].forEach((m) => tone(87.9, 4.0, mtof(m), { amp: 0.08, a: 0.02, tau: 1.8, shape: 'tri' }));
for (let i = 0; i < 18; i++) noise(88.0 + i * 0.09, 0.05, { amp: 0.06, tau: 0.02, hp: true, pan: i % 2 ? 0.5 : -0.5 }); // confeti
[84, 88, 91, 96].forEach((m, k) => tone(88.8 + k * 0.1, 1.6, mtof(m), { amp: 0.08, tau: 0.7, shape: 'bell', pan: (k - 1.5) / 3 }));
music(88.0, 95.8, 88.0, { drumsFrom: 88.0, snareFrom: 90.0, arpAmp: 0.11, padAmp: 0.06 });

// ------------------------------------------------------ 96–102: cierre
pop(96.15, 990, 0.18);
impact(96.6, 0.7); kick(96.6, 0.6);
[45, 57, 60, 64, 69].forEach((m) => tone(96.6, 5.5, mtof(m), { amp: 0.08, a: 0.05, tau: 2.2, shape: 'tri' }));
[81, 76, 72, 79, 84, 88].forEach((m, k) => tone(97.1 + k * 0.45, 2.2, mtof(m), { amp: 0.08, tau: 1.0, shape: 'bell', pan: k % 2 ? 0.4 : -0.4 }));

finish(process.argv[2] || 'next.wav', { fadeOutAt: 100.6, fadeOutLen: 1.6 });
