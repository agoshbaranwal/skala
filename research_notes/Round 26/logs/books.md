# books (Books by year), Round 26 (O9b)

65 cards before, 84 after. Range 1516 (Utopia) to 2011 (Sapiens).

## What I changed and why
- Scope added: "First published as a book" (audit A: the deck mixed magazine years and book years). New scope string needs translations.
- Crime and Punishment moves from 1866 (magazine) to 1867 (its separate edition, infobox "1866; separate edition 1867"), so every card uses the book year. Twenty Thousand Leagues checked: book form 1870, as on the card.
- India had 5 tiles it rates 1. Added 11 Indian books, each year read on its page: Gitanjali 1910 (the Bengali book), Devdas 1917, Malgudi Days 1943, My Experiments with Truth 1927 (first volume; it ran weekly from 1925), The Discovery of India 1946, Wings of Fire 1999, 2 States 2009 (all rated in 1, eu 3, us 3), and Five Point Someone 2004, The God of Small Things 1997, A Suitable Boy 1993, The Guide 1958 (rated in 2).
- Added 5 tiles every region knows: The Adventures of Sherlock Holmes 1892, Romeo and Juliet 1597 (first quarto), Hamlet 1603 (Q1), Macbeth 1623 (First Folio), The Ugly Duckling 1843.
- Added 3 for Europe: Asterix the Gaul 1961 (album; serial 1959-60), the first Tintin book 1930 (book form; serial 1929-30), Momo 1973.
- Same year, different regions, as the brief allows (the checker accepts each, and the engine never deals both in one game): Malgudi Days and The Little Prince (1943), Wings of Fire and The Gruffalo (1999), The Guide and Things Fall Apart (1958), The God of Small Things and Harry Potter (1997).

## Card ids
- New: books-66 (Crime and Punishment, 1867) and books-67 to books-85.
- Changed: none.
- Removed: books-21 (Crime and Punishment at 1866; back as books-66).

## Checks
- `check-decks.mjs --facts`: ok. A python3 check found kr in/eu/us in 1..3 on every card.
- Simulated 400 games per region and level with the engine's own dealing (and the build's kn step): no tile from another region dealt, and no two tiles with the same year in one game. India's Easy games: 21% of tiles rated 1 there before, 56% now.

## Unsure
- India has 17 tiles rated 1, not 20. Few books are known to almost every Indian adult. The ones I'd rate 1 that are missing have no clean date (the Panchatantra), are religious (the epics, Amar Chitra Katha), or are grim (Train to Pakistan). Five Point Someone could be rated 1; I rated it 2.
- The God of Small Things shares 1997 with Harry Potter, which every region knows. The rule allows it, since their home regions differ ("in" against "in,eu,us"), but India can be dealt either one.
- Faust left out: its first print was the 1790 Fragment, Part One came in 1808.
- Plays count as books here (their first printed edition); there are now three Shakespeare plays.
- Gitanjali uses the 1910 Bengali book. The English Song Offerings, which won the Nobel, came in 1912.
