/* Triviw — the drawings: one bold picture per category and per way to play (his ruling: a category
 * card is a name and one big drawing). Drawn by hand for this game, 64 x 64, in four inks the card
 * sets: m main, d shade, a accent, i ink; with s on the end for a line instead of a fill. */
(function (root) {
  "use strict";
  const A = {
    olympics: '<path class="a" d="M17 3h11l7 19H24z"/><path class="d" d="M47 3H36l-7 19h11z"/><circle class="m" cx="32" cy="41" r="19"/><circle class="d" cx="32" cy="41" r="13.500"/><circle class="m" cx="32" cy="41" r="10.500"/><path class="i" d="M29.500 36.300l5-3.300h2.600v16h-4.100V38.100l-2.500 1.500z"/>',
    transfers: '<circle class="m" cx="26" cy="39" r="20"/><path class="i" d="M26 31l7.600 5.500-2.900 8.900h-9.400l-2.900-8.900z"/><path class="is" d="M26 31v-11M33.600 36.500l10-3.300M30.700 45.400l6.200 8.500M21.300 45.400l-6.200 8.500M18.400 36.500l-10-3.300"/><path class="as2" d="M34 9c11-2 20 4 22 14"/><path class="a" d="M49 21l7.500 9.500 6.500-10z"/>',
    cricketruns: '<path class="m" d="M20 15l7-7 28 31c2.300 2.400 2.200 6-.2 8.300l-1.600 1.500c-2.400 2.300-6.100 2.100-8.300-.4z"/><path class="d" d="M20 15l7-7 5 5.600-7 7z"/><path class="is2" d="M9 5l13 13"/><circle class="a" cx="47" cy="16" r="9"/><path class="ms3" d="M41.500 10.500c4.500 2.800 8 6.700 11 11.500"/>',
    nbapoints: '<circle class="m" cx="32" cy="33" r="25"/><path class="is" d="M7 33h50M32 8v50M14.500 15c8.500 9 8.500 27 0 36M49.500 15c-8.500 9-8.500 27 0 36"/>',
    tennisprize: '<ellipse class="ms2" cx="25" cy="23" rx="15" ry="18"/><path class="ms3" d="M12 16h26M11 23h28M12 30h26M19 7v32M25 5v36M31 7v32"/><path class="m" d="M22 40h6l2.500 20h-11z"/><circle class="a" cx="48" cy="47" r="10"/><path class="ds" d="M40 42c4.500 2 6.500 6.500 5.500 12M56.500 41.500c-4.500 1.500-6.500 5-6 10"/>',
    f1points: '<path class="is2" d="M11 5v55"/><path class="m" d="M13 8c10-4 19 4 29 0s13-2 16 0v27c-3-2-6-4-16 0s-19-4-29 0z"/><path class="i" d="M13 8c3-1 7-1 10 0v9c-3-1-7-1-10 0zM33 9c3 .5 6 .3 9-.8v9c-3 1.100-6 1.300-9 .8zM23 17c3.500 1 6.800 1.200 10 1v8.700c-3.200.3-6.500 0-10-1zM42 17.200c4-1.300 8-2.100 16-.2v9c-8-1.800-12-1-16 .2zM13 26c3-1 7-1 10 0v8.400c-3-1-7-1-10 0zM33 26.700c3 .4 6 .1 9-.9v8.800c-3 1-6 1.300-9 .8z"/>',
    boxoffice: '<path class="d" d="M12 22c-5-9 6-16 12-10 2-9 16-9 18 0 6-6 17 1 12 10z"/><circle class="m" cx="19" cy="19" r="8"/><circle class="m" cx="32" cy="14" r="9"/><circle class="m" cx="45" cy="19" r="8"/><path class="m" d="M13 25h38l-5 32a3 3 0 0 1-3 2.600H21a3 3 0 0 1-3-2.600z"/><path class="a" d="M21 25h7l1.600 34.600h-6.400zM36 25h7l-3.200 34.600h-6.400z"/>',
    networth: '<path class="m" d="M23 22C14 28 8 38 8 46c0 10 9 13 24 13s24-3 24-13c0-8-6-18-15-24z"/><path class="a" d="M23 23h18l5-14c-5-4-9 2-14 0s-9-4-14 0z"/><rect class="i" x="22" y="20" width="20" height="4.500" rx="2.250"/><path class="as2" d="M39 36c-2-3-13-3-14 2-1 6 15 4 14 10-1 5-12 5-15 1M32 31v24"/>',
    price: '<path class="m" d="M6 30L28 8c1-1 2.400-1.500 3.800-1.500H52c3 0 5.500 2.500 5.500 5.500v20.200c0 1.400-.5 2.800-1.500 3.800L34 58c-2.300 2.300-6 2.300-8.200 0L6 38.200c-2.300-2.300-2.300-6 0-8.200z"/><circle class="a" cx="45" cy="19" r="6"/><path class="ds" d="M20 33l13 13M27 26l13 13"/>',
    area: '<path class="m" d="M6 15l17-7 18 7 17-7v41l-17 7-18-7-17 7z"/><path class="d" d="M23 8v41l18 7V15z"/><path class="a" d="M32 18c-6 0-10 4.400-10 10 0 7.500 10 17 10 17s10-9.500 10-17c0-5.600-4-10-10-10z"/><circle class="m" cx="32" cy="28" r="3.800"/>',
    depth: '<path class="ms" d="M4 13c5 0 5-5 10-5s5 5 10 5 5-5 9.900-5 5.100 5 10.100 5 5-5 10-5 5 5 6 5"/><rect class="m" x="8" y="31" width="48" height="23" rx="11.500"/><rect class="m" x="24" y="21" width="15" height="14" rx="3"/><path class="ms" d="M32 21v-6h7"/><circle class="a" cx="20" cy="42.500" r="4.500"/><circle class="a" cx="32" cy="42.500" r="4.500"/><circle class="a" cx="44" cy="42.500" r="4.500"/>',
    distance: '<path class="dd" d="M16 46C21 28 44 44 46 25"/><circle class="m" cx="14" cy="50" r="8"/><circle class="d" cx="14" cy="50" r="3"/><path class="a" d="M46 4c-7.700 0-13 5.700-13 12.500C33 25.500 46 36 46 36s13-10.500 13-19.500C59 9.700 53.700 4 46 4z"/><circle class="m" cx="46" cy="16.500" r="5"/>',
    elevation: '<path class="m" d="M3 53L24 17l10 16 7-10 20 30z"/><path class="d" d="M24 17l10 16-6 4-5-5-5 5-5-3zM41 23l6.500 9.800-4 2.200-3-3-3.500 3-2-3.500z" /><path class="is" d="M24 17V5"/><path class="a" d="M24 4l12 4.500L24 13z"/><path class="ms" d="M2 60c4 0 4-3 8-3s4 3 8 3 4-3 8-3 4 3 8 3 4-3 8-3 4 3 8 3 4-3 8-3 4 3 8 3"/>',
    height: '<rect class="m" x="20" y="12" width="24" height="48" rx="2.500"/><path class="m" d="M29 12V4h6v8z"/><path class="a" d="M23 20h7v5h-7zM34 20h7v5h-7zM23 29h7v5h-7zM34 29h7v5h-7zM23 38h7v5h-7zM34 38h7v5h-7z"/><rect class="i" x="28" y="49" width="8" height="11"/><path class="d" d="M6 26c0-3 2.400-5 5-5 .8-3 3.800-5 6-4.800V33H10c-2.200 0-4-1.800-4-4zM58 42a4.400 4.400 0 0 0-4.200-4.500c-.8-3-3.400-4.600-6-4.500v13.500h6c2.400 0 4.200-2 4.200-4.500z"/>',
    weight: '<rect class="m" x="20" y="28" width="24" height="8" rx="2"/><rect class="m" x="11" y="14" width="11" height="36" rx="3.500"/><rect class="m" x="42" y="14" width="11" height="36" rx="3.500"/><rect class="a" x="3" y="21" width="9" height="22" rx="3"/><rect class="a" x="52" y="21" width="9" height="22" rx="3"/>',
    animalweight: '<path class="m" d="M16 22h22c9 0 17 6 18 15v2c0 2-2 3-3 3v13c0 1-1 2-2 2h-5c-1 0-2-1-2-2v-7H26v7c0 1-1 2-2 2h-5c-1 0-2-1-2-2V45c-4-2-6-5-6-8v2c0 6-1 9-3 11-1 2-5 1-4-2 1-3 1-6 1-10v-5C5 26 10 22 16 22z"/><path class="d" d="M20 22c6 0 11 4 11 10s-4 11-11 11-8-5-8-11 3-10 8-10z"/><circle class="i" cx="10.500" cy="30" r="2"/><path class="a" d="M6 44c-1 3-3 2.500-3.600 1.500 1-2 1.300-3 1.300-6z" opacity="0"/>',
    horsepower: '<path class="m" d="M32 5C18 5 8 16 8 31c0 11 4 20 8 28h12c-4-9-8-17-8-27 0-8 5-14 12-14s12 6 12 14c0 10-4 18-8 27h12c4-8 8-17 8-28C56 16 46 5 32 5z"/><circle class="a" cx="15" cy="30" r="2.600"/><circle class="a" cx="17" cy="42" r="2.600"/><circle class="a" cx="20" cy="17" r="2.600"/><circle class="a" cx="49" cy="30" r="2.600"/><circle class="a" cx="47" cy="42" r="2.600"/><circle class="a" cx="44" cy="17" r="2.600"/><circle class="a" cx="32" cy="11" r="2.600"/>',
    lifespan: '<path class="d" d="M16 50c-1 3-1 6 1 7h6c1-1 1-4 0-7zM44 50c1 3 1 6-1 7h-6c-1-1-1-4 0-7z"/><path class="m" d="M8 49c0-16 10-26 24-26s24 10 24 26c0 2-2 3-4 3H12c-2 0-4-1-4-3z"/><path class="a" d="M24 27l8-3 8 3 2 8-6 5h-8l-6-5zM13 41l5-4 5 4-2 8h-7zM41 41l5-4 5 4 1 8h-9z"/><path class="m" d="M52 47c6 1 11-3 11-9 0-5-4-8-8-7-3 1-6 5-5 8z" /><circle class="i" cx="57" cy="37" r="1.900"/>',
    melting: '<rect class="a" x="28" y="44" width="8" height="18" rx="3"/><path class="m" d="M18 6h28c4 0 7 3 7 7v28c0 2-2 4-4 4s-4-2-4-4v-2c0-2-1-3-3-3s-3 1-3 3v8c0 2-2 4-4 4s-4-2-4-4v-5c0-2-1-3-3-3s-3 1-3 3v2c0 2-2 4-4 4s-4-2-4-4V13c0-4 3-7 7-7z"/><path class="d" d="M20 13h7v21c-3 1-7 2-7-1z"/>',
    pregnancy: '<path class="m" d="M30 11C17 11 7 21 7 34h23z"/><path class="a" d="M32 34h25c0 12-11 19-25 19S7 46 7 34z"/><path class="ms" d="M32 34l7-20c1-3 4-3 8-3"/><circle class="m" cx="19" cy="56" r="6"/><circle class="m" cx="46" cy="56" r="6"/><circle class="d" cx="19" cy="56" r="2"/><circle class="d" cx="46" cy="56" r="2"/>',
    rivers: '<path class="m" d="M25 1C25 15 8 19 8 32C8 46 27 48 27 63H49C49 44 31 42 31 32C31 22 43 17 43 1Z"/><path class="ds" d="M34 8C33 17 21 22 20 32M23 42C28 46 36 50 38 57"/><path class="a" d="M44 30l9-3v8l-9-3z"/><path class="ds2" d="M44 26v13"/>',
    space: '<circle class="m" cx="30" cy="34" r="18"/><path class="d" d="M13 39c3-1 11-1 17 1s13 2 17-2c-2 8-9 14-17 14s-15-5-17-13z"/><path class="as2" d="M50 22c7-3 11-3 12-1 1 4-11 14-27 21S6 53 3 50c-1-2 2-6 8-11"/><path class="a" d="M52 3l1.700 5.300L59 10l-5.300 1.700L52 17l-1.700-5.300L45 10l5.300-1.700z"/>',
    speed: '<path class="a" d="M12 42c-6 2-9 8-9 16 8 0 14-3 16-9z"/><path class="m" d="M56 5c2-2 3 0 3 3 0 14-8 26-19 32l-2 9-9 7-1-11c-3-.5-6-3.500-7-7l-11-1 7-9 9-2C29 15 42 7 56 5z"/><circle class="a" cx="42" cy="22" r="6.500"/><circle class="m" cx="42" cy="22" r="3"/>',
    temperature: '<path class="m" d="M21 11a11 11 0 1 1 22 0v25.600a17 17 0 1 1-22 0z"/><circle class="a" cx="32" cy="49" r="11"/><rect class="a" x="28" y="17" width="8" height="30" rx="4"/><path class="ds" d="M52 12h7M52 22h5M52 32h7"/>',
    books: '<path class="m" d="M32 15C25 8 14 8 4 11v41c10-3 21-3 28 4 7-7 18-7 28-4V11C50 8 39 8 32 15z"/><path class="d" d="M32 15v41c-7-7-18-7-28-4V11C14 8 25 8 32 15z"/><path class="as" d="M11 21c5-1 10-1 14 1M11 31c5-1 10-1 14 1M39 22c4-2 9-2 14-1M39 32c4-2 9-2 14-1"/>',
    birthdays: '<path class="a" d="M18 11c0-3 2.500-3.500 3-7 2 2 3.500 4 3.500 7a3.200 3.200 0 1 1-6.500 0zM41 11c0-3 2.500-3.500 3-7 2 2 3.500 4 3.500 7a3.200 3.200 0 1 1-6.500 0zM29.500 8c0-3 2.500-3.500 3-7 2 2 3.500 4 3.500 7a3.200 3.200 0 1 1-6.500 0z"/><path class="d" d="M19 17h5v12h-5zM30 14h5v15h-5zM42 17h5v12h-5z"/><rect class="m" x="6" y="27" width="52" height="32" rx="6"/><path class="a" d="M6 39c6 0 6 6 13 6s6.500-6 13-6 6 6 13 6 7-6 13-6v-6c0-3-3-6-6-6H12c-3 0-6 3-6 6z" /><rect class="i" x="2" y="57" width="60" height="4.500" rx="2.250"/>',
    films: '<rect class="m" x="6" y="25" width="52" height="33" rx="5"/><path class="i" d="M4.500 13.200l50-9c2-.4 3.700 1 4 3l1.300 7.500-52 9.200-1.700-7.600c-.3-1.500-.9-3 -1.600-3.100z" /><path class="m" d="M13 12l9 8.600-7 1.300L6.500 13.400zM27 9.500l9 8.600-7 1.300-9-8.600zM41 7l9 8.600-7 1.300-9-8.600z"/><path class="ds" d="M15 35h34M15 45h20"/>',
    songs: '<rect class="m" x="20" y="4" width="24" height="36" rx="12"/><path class="d" d="M20 20h24v2c0 1-1 2-2 2H22c-1 0-2-1-2-2z"/><path class="as2" d="M12 28c0 13 8 22 20 22s20-9 20-22"/><path class="ms" d="M32 50v9M21 60h22"/>',
    inventions: '<path class="m" d="M32 3C19 3 10 13 10 24c0 8 4 12 8 17 2 2.500 3 5 3 7h22c0-2 1-4.500 3-7 4-5 8-9 8-17C54 13 45 3 32 3z"/><rect class="i" x="22" y="50" width="20" height="5" rx="2.500"/><rect class="i" x="25" y="57" width="14" height="5" rx="2.500"/><path class="as2" d="M32 48V29M25 26l7 7 7-7"/><path class="d" d="M19 25c0-8 6-13 13-14-5 4-9 8-9 16z"/>',
    landmarks: '<path class="a" d="M4 25L32 5l28 20z"/><rect class="m" x="8" y="26" width="48" height="6" rx="1.500"/><rect class="m" x="12" y="32" width="8" height="19"/><rect class="m" x="28" y="32" width="8" height="19"/><rect class="m" x="44" y="32" width="8" height="19"/><rect class="d" x="24" y="51" width="16" height="1"/><rect class="m" x="6" y="51" width="52" height="8" rx="1.500"/>',
    videogames: '<rect class="i" x="28.500" y="16" width="7" height="27"/><circle class="a" cx="32" cy="14" r="11"/><path class="m" d="M8 44h48c2 0 4 2 4 4v8c0 2-2 4-4 4H8c-2 0-4-2-4-4v-8c0-2 2-4 4-4z"/><circle class="d" cx="46" cy="52" r="4"/><rect class="d" x="12" y="50" width="18" height="4" rx="2"/>',
    albumsales: '<circle class="i" cx="32" cy="32" r="28"/><circle class="ms3" cx="32" cy="32" r="21"/><circle class="m" cx="32" cy="32" r="12"/><circle class="a" cx="32" cy="32" r="8"/><circle class="i" cx="32" cy="32" r="2.500"/>',
    gamesales: '<path class="m" d="M17 16h30c9 0 14 8 15 20 1 10-1 18-7 18-7 0-10-11-14-11H23c-4 0-7 11-14 11-6 0-8-8-7-18 1-12 6-20 15-20z"/><rect class="i" x="16.500" y="23" width="6" height="16" rx="1.500"/><rect class="i" x="11.500" y="28" width="16" height="6" rx="1.500"/><circle class="a" cx="44" cy="25" r="4"/><circle class="a" cx="51" cy="32" r="4"/>',
    followers: '<path class="m" d="M12 5h40c4 0 7 3 7 7v28c0 4-3 7-7 7H28L14 60V47h-2c-4 0-7-3-7-7V12c0-4 3-7 7-7z"/><path class="a" d="M32 39S15 30 15 19c0-5 4-8 8-8 4 0 7 2 9 6 2-4 5-6 9-6 4 0 8 3 8 8 0 11-17 20-17 20z"/>',
    streams: '<path class="ms2" d="M9 40v-7C9 18 19 8 32 8s23 10 23 25v7"/><rect class="a" x="4" y="36" width="15" height="24" rx="6"/><rect class="a" x="45" y="36" width="15" height="24" rx="6"/><path class="m" d="M29 25v21c0 3-3 6-6.500 6S17 50 17 46.500 20 41 22.500 41c1 0 2 .2 2.500 .5V25l22-3v20c0 3-3 6-6.500 6S34.500 46 34.500 42.500 37 37 40.500 37c1 0 2 .3 2.500 .6V26.700z" transform="translate(4 -2) scale(.9)"/>',
    population: '<circle class="d" cx="14" cy="24" r="9"/><path class="d" d="M0 52c0-10 6-17 14-17s14 7 14 17z"/><circle class="d" cx="50" cy="24" r="9"/><path class="d" d="M36 52c0-10 6-17 14-17s14 7 14 17z"/><circle class="m" cx="32" cy="20" r="12"/><path class="m" d="M12 58c0-14 9-24 20-24s20 10 20 24z"/><circle class="a" cx="32" cy="46" r="5"/>',
    stadiums: '<path class="a" d="M12 8l10 4-10 4zM42 8l10 4-10 4z"/><path class="is" d="M12 8v15M42 8v15"/><path class="m" d="M4 30c0-8 13-13 28-13s28 5 28 13v14c0 8-13 13-28 13S4 52 4 44z"/><ellipse class="d" cx="32" cy="30" rx="19" ry="7.500"/><ellipse class="a" cx="32" cy="30" rx="11" ry="4"/><path class="ds" d="M13 40v9M24 44v9M40 44v9M51 40v9"/>',
    founded: '<rect class="m" x="8" y="26" width="48" height="33" rx="2"/><path class="a" d="M6 8h52l5 17c0 5-4 8-8 8s-7-2-8-6c-1 4-5 6-8 6s-7-2-7-6c-1 4-4 6-8 6s-7-2-8-6c-1 4-4 6-8 6s-7-3-7-8z"/><path class="m" d="M16 9h8l-2 18c-.5 4-3.500 6-7 6zM40 9h8l5 24c-3.500 0-6.500-2-7-6z" opacity=".5"/><rect class="i" x="36" y="39" width="13" height="20" rx="1.500"/><rect class="d" x="15" y="39" width="15" height="11" rx="1.500"/>',
    caffeine: '<path class="ms" d="M21 15c-3-4 3-6 0-10M33 15c-3-4 3-6 0-10"/><path class="m" d="M7 21h41v18c0 11-9 20-20 20h-1C16 59 7 50 7 39z"/><path class="ms2" d="M48 26h3c11 0 11 18 0 18h-4"/><path class="a" d="M12 26h31v7c-5 3-10 3-15 1s-11-2-16 0z"/>',
    calories: '<path class="a" d="M7 25C7 12 19 5 32 5s25 7 25 20z"/><circle class="m" cx="23" cy="13" r="1.900"/><circle class="m" cx="33" cy="11" r="1.900"/><circle class="m" cx="43" cy="14" r="1.900"/><path class="m" d="M4 30c5 0 5 4 10 4s5-4 9-4 5 4 9 4 5-4 9-4 5 4 10 4 4-4 9-4v5H4z"/><rect class="i" x="5" y="37" width="54" height="9" rx="4.500"/><path class="m" d="M7 48h50v2c0 5-4 9-9 9H16c-5 0-9-4-9-9z"/>',
    duration: '<rect class="m" x="10" y="3" width="44" height="8" rx="3.500"/><rect class="m" x="10" y="53" width="44" height="8" rx="3.500"/><path class="m" d="M15 11h34v5c0 8-11 13-11 16s11 8 11 16v5H15v-5c0-8 11-13 11-16S15 24 15 16z"/><path class="a" d="M22 19h20c-2 5-8 8-10 12-2-4-8-7-10-12zM20 51c1-6 9-10 12-14 3 4 11 8 12 14z"/>',
    preptime: '<circle class="m" cx="32" cy="35" r="25"/><rect class="m" x="26" y="3" width="12" height="7" rx="2.500"/><path class="m" d="M50 11l6 6-4 4-6-6z"/><path class="a" d="M32 16a19 19 0 0 1 19 19H32z"/><path class="is" d="M32 35V19M32 35l10 6"/><circle class="i" cx="32" cy="35" r="3"/>',
    sugar: '<path class="m" d="M32 4C16 4 4 16 4 32s12 28 28 28 28-12 28-28S48 4 32 4zm0 20a8 8 0 1 1 0 16 8 8 0 0 1 0-16z"/><path class="a" d="M32 8C18 8 8 18 8 31c2 3 5 3 7 1s5-3 7 0 5 2 3-2c2-5 9-9 14-6 2 2 5 2 7 0s5 0 7 3c2-1 3-2 3-4C53 15 43 8 32 8z"/><path class="ds2" d="M19 20l3-3M34 13h4M46 22l3 3M14 42l3 2M44 46l4-2M29 52h4"/>',
    water: '<path class="m" d="M32 3s21 21 21 37c0 12-9 21-21 21s-21-9-21-21C11 24 32 3 32 3z"/><path class="a" d="M14 40c4-1 7 2 11 2s7-5 12-5 8 3 12 3c0 10-8 18-17 18s-18-8-18-18z"/><path class="ms" d="M21 42c0-6 3-11 6-15" />',
    tour: '<circle class="m" cx="32" cy="32" r="27"/><path class="a" d="M16 12c6 2 8 1 12 4s-1 9 4 11 8 4 5 9-7 2-10 7-1 11-6 11c-6-4-13-13-14-23-1-7 3-14 9-19zM43 9c6 3 11 8 13 15-4 1-6-2-9-1s-7-1-7-5 2-6 3-9z"/><path class="id" d="M12 46c8-6 20-30 42-28"/>',
    mix: '<rect class="m" x="6" y="6" width="52" height="52" rx="13"/><circle class="a" cx="20" cy="20" r="5.500"/><circle class="a" cx="44" cy="20" r="5.500"/><circle class="a" cx="32" cy="32" r="5.500"/><circle class="a" cx="20" cy="44" r="5.500"/><circle class="a" cx="44" cy="44" r="5.500"/>',
    settle: '<rect class="a" x="22" y="10" width="20" height="50" rx="4"/><rect class="m" x="2" y="26" width="20" height="34" rx="4"/><rect class="m" x="42" y="36" width="20" height="24" rx="4"/><circle class="i" cx="32" cy="22" r="4"/><circle class="i" cx="12" cy="37" r="3.400"/><circle class="i" cx="52" cy="46" r="3.400"/>',
    knowme: '<path class="m" d="M32 57S6 42 6 22C6 12 14 6 22 6c5 0 8 3 10 7 2-4 5-7 10-7 8 0 16 6 16 16 0 20-26 35-26 35z"/><path class="is2" d="M24 23c0-5 4-8 8-8s8 3 8 7c0 7-8 7-8 13"/><circle class="i" cx="32" cy="43" r="3"/>',
    classic: '<path class="ms4" d="M12 60V48c0-10 40-4 40-14s-40-4-40-14V8"/><rect class="a" x="28" y="26" width="30" height="15" rx="5"/><rect class="m" x="2" y="10" width="30" height="15" rx="5"/><rect class="m" x="6" y="42" width="30" height="15" rx="5"/>',
    rush: '<rect class="m" x="28" y="3" width="11" height="7" rx="2.500"/><circle class="m" cx="35" cy="36" r="24"/><path class="a" d="M35 18a18 18 0 1 1-12.700 5.300L35 36z"/><circle class="i" cx="35" cy="36" r="3.200"/><path class="ms" d="M3 24h9M1 36h7M3 48h9"/>',
    higher: '<rect class="m" x="4" y="28" width="26" height="32" rx="7"/><rect class="a" x="34" y="14" width="26" height="46" rx="7"/><path class="is2" d="M47 48V27M39 34l8-8 8 8"/>'
  };
  function art(id, size) {
    const span = document.createElement("span");
    span.className = "ru-art";
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = '<svg viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '">' + (A[id] || A.mix) + "</svg>";
    return span;
  }
  /* Each category's own colours (his note, 9 Nov 2026: "the categories should also have some personality and should
   * not mix with each other"): the window behind the drawing, the drawing's main ink, its accent, and a pattern.
   * [window, main, accent, pattern, shade?, ink?]. Chosen against the subject: gold and green for money, deep navy
   * for the sea, a sky for what's tall. Used everywhere a category appears. */
  const SK = {
    // Sport (10 Nov 2026): the medal, the ball and arrow of a transfer, bat and ball, the basketball, racket and ball, the chequered flag.
    olympics: ["#0B6FD6", "#FFD23F", "#FFFFFF", "rays"],
    transfers: ["#3A1C71", "#FFFFFF", "#FFD23F", "stripes"],
    cricketruns: ["#00796B", "#FFE0A3", "#E53935", "grid"],
    nbapoints: ["#1D2B5E", "#FF8A2B", "#FFFFFF", "checks"],
    tennisprize: ["#C8562B", "#FFFFFF", "#DFFF4F", "grid"],
    f1points: ["#D50000", "#FFFFFF", "#17122B", "stripes"],
    boxoffice: ["#1F2A44", "#FFF8EC", "#E53935", "rays"],
    networth: ["#0E9F6E", "#FFF4D6", "#F5B301", "dots"],
    price: ["#EC2E8C", "#FFFFFF", "#FFD23F", "stripes"],
    area: ["#E3C187", "#FFFDF2", "#D32F2F", "grid"],
    depth: ["#0B3C73", "#FFD23F", "#7FD1FF", "waves"],
    distance: ["#B5CC2E", "#FFFFFF", "#D32F2F", "dots"],
    elevation: ["#5B7FDB", "#FFFFFF", "#FFD23F", "zig"],
    height: ["#35B2EC", "#FFFFFF", "#FFD23F", "grid"],
    weight: ["#455A64", "#ECEFF1", "#FFB300", "stripes"],
    animalweight: ["#F2A65A", "#6B4A2F", "#FFD9A8", "dots"],
    horsepower: ["#8E1B2F", "#FFD23F", "#FFFFFF", "checks"],
    lifespan: ["#5DAE3B", "#F1FFE3", "#FFD23F", "bubbles"],
    melting: ["#37B6C9", "#F06292", "#FFE0A8", "waves"],
    pregnancy: ["#F0A1BC", "#FFFFFF", "#D81B60", "dots"],
    rivers: ["#16735F", "#8FE0FF", "#FFD23F", "zig"],
    space: ["#1A1147", "#FFB74D", "#7FD1FF", "stars"],
    speed: ["#FF6D00", "#FFFFFF", "#FFE082", "stripes"],
    temperature: ["#E53935", "#FFFFFF", "#FFD23F", "rays"],
    books: ["#6D4C41", "#FFF8E1", "#FFB300", "stripes"],
    birthdays: ["#26AFC0", "#FFFFFF", "#FFD23F", "dots"],
    films: ["#F5B700", "#17122B", "#FFFFFF", "checks"],
    songs: ["#D81B60", "#FFFFFF", "#FFD23F", "bubbles"],
    inventions: ["#283593", "#FFF59D", "#FF8F00", "rays"],
    landmarks: ["#C9552B", "#FFF3E0", "#FFD23F", "zig"],
    videogames: ["#7B1FA2", "#FFFFFF", "#F44336", "grid"],
    albumsales: ["#FFAB91", "#17122B", "#FFD23F", "dots"],
    gamesales: ["#1E88E5", "#FFFFFF", "#FFD23F", "checks"],
    followers: ["#B5179E", "#FFFFFF", "#FFC2DD", "bubbles"],
    streams: ["#00A84A", "#FFFFFF", "#1A1147", "stripes"],
    population: ["#00897B", "#FFFFFF", "#FFD23F", "dots"],
    stadiums: ["#2E7D32", "#FFFFFF", "#FFD23F", "stripes"],
    founded: ["#FFA000", "#FFFFFF", "#C62828", "grid"],
    caffeine: ["#4E342E", "#FFF8E1", "#A1887F", "bubbles"],
    calories: ["#E2513A", "#FFF3D6", "#FFC46B", "dots"],
    duration: ["#5E35B1", "#FFFFFF", "#FFCA28", "stripes"],
    preptime: ["#AFB42B", "#FFFFFF", "#E53935", "checks"],
    sugar: ["#CDA8F0", "#D7A86E", "#FF4081", "bubbles"],
    water: ["#29B6F6", "#FFFFFF", "#0277BD", "waves"]
  };
  function skin(id) {
    const k = SK[id] || ["#3B22B0", "#FFFFFF", "#FFD23F", "dots"];
    return { p: k[3], css: "--cc:" + k[0] + ";--am:" + k[1] + ";--aa:" + k[2] + (k[4] ? ";--ad:" + k[4] : "") + (k[5] ? ";--ai:" + k[5] : "") };
  }
  root.TriviwArt = { art: art, has: (id) => !!A[id], skin: skin, skins: SK, paths: A };
})(typeof window !== "undefined" ? window : globalThis);
