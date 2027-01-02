# Ideen-Backlog The Movie Meerkat

Gepflegt vom Ideengeber (eigene Claude-Sitzung, nur Konzepte und Ideen). Der Hauptchat wählt aus dieser Liste, verteilt die Aufgaben an die anderen Sitzungen und startet die Pipeline (`npm run story -- "<Thema>"`).
Die Fakten unten sind Startpunkte, der Faktenprüfer hat das letzte Wort. Was er nicht belegen kann, fliegt raus.

**Zuschauer-Rückmeldung:** Vor neuen Ideen `agents/audience/ideas.md` lesen (schreibt der Analyst täglich aus echten YouTube-Zahlen): mehr von dem, was ankommt.

**Auswahlregeln**
- Film, den Amerikaner kennen (Weltpublikum Englisch), Geschichte mit **einem** starken Rohstoff: Zahl, Unfall, Rettung in letzter Sekunde.
- Gut belegt (Bücher, Making-of, Interviews der Beteiligten). Keine Legenden, keine Tragödien (Todesfälle, Unfälle mit Verletzten) als Pointe. Auch keine Anschläge, Kriege oder Katastrophen (z. B. 9/11) als Thema, schon gar nicht an Feiertagen.
- **Fertige Geschichten bleiben:** Einträge mit „Story von Hand fertig“ in der Spalte „Warum jetzt“ nie ersetzen oder verschieben.
- Jede Idee braucht eine **Requisite, die etwas tut** (ofix, 09.12.): sie sinkt, bricht, fällt, wird gelöscht, nicht nur schwebend.
- **Bekannt schlägt Nische** (Analyst 20.12.): Haushalts-Klassiker wie Home Alone hielten 61 % der Zuschauer, Nischen wie Jodorowsky's Dune bekamen nur 57 Aufrufe. Nur Filme, die fast jeder kennt.
- **Aktualität schlägt Reihenfolge:** Feiertage und Filmstarts zuerst. Im Kino (Dez./Jan.): Jumanji 3 (11.12.), Avengers: Doomsday und Dune: Part Three (18.12.). Startdaten vor der Auswahl kurz prüfen, Kalender schwanken.

## Plan 02.01.–16.01. (2 Videos pro Tag, Sendezeiten 16:00 und 21:00 Wiener Zeit; wird von pipeline/weekplan.ts gepflegt)

| Datum | Zeit | Film | Warum jetzt |
|---|---|---|---|
| 02.01. | 16:00 | Captain America: The First Avenger | Klassiker |
| 02.01. | 21:00 | Guardians of the Galaxy | Starke Story 21:00 |
| 03.01. | 16:00 | Black Panther | Klassiker |
| 03.01. | 21:00 | Thor: Ragnarok | Starke Story 21:00 |
| 04.01. | 16:00 | The Godfather | Klassiker |
| 04.01. | 21:00 | Forrest Gump | Klassiker |
| 05.01. | 16:00 | Titanic | Klassiker |
| 05.01. | 21:00 | Dune: Part Three | Dune: Part Three im Kino |
| 06.01. | 16:00 | The Wizard of Oz | Klassiker |
| 07.01. | 16:00 | The Sound of Music | Klassiker |
| 07.01. | 21:00 | Pulp Fiction | Klassiker |
| 08.01. | 16:00 | The Truman Show | Klassiker |
| 08.01. | 21:00 | Interstellar | Klassiker |
| 09.01. | 16:00 | Jumanji | Jumanji 3 im Kino |
| 09.01. | 21:00 | The Dark Knight | Klassiker |
| 10.01. | 16:00 | The Incredibles | Klassiker |
| 10.01. | 21:00 | Star Wars: A New Hope | Klassiker |
| 11.01. | 16:00 | The Matrix | Klassiker |
| 11.01. | 21:00 | Avengers: Doomsday | Kino-Start |
| 12.01. | 16:00 | Pirates of the Caribbean: The Curse of the Black Pearl | Klassiker |
| 12.01. | 21:00 | The Lord of the Rings: The Fellowship of the Ring | Klassiker |
| 13.01. | 16:00 | Up | Klassiker |
| 14.01. | 16:00 | The Lion King | Klassiker |
| 14.01. | 21:00 | Avatar | Klassiker |
| 16.01. | 16:00 | Finding Nemo | Klassiker |
| 16.01. | 21:00 | Inception | Klassiker |

## Ideenkarten

### 1. Home Alone (1990): Das Studio stieg aus
- **Hook-Idee:** "Home Alone was dropped by its own studio."
- **Kern:** Warner Bros. wollte das Budget nicht erhöhen, John Hughes brachte das Projekt zu 20th Century Fox, dort wurde es der erfolgreichste Live-Action-Comedyfilm seiner Zeit. Bonus: Daniel Stern durfte beim Vogelspinnen-Schrei keinen Ton machen, der Schrei kam später dazu.
- **Requisite:** Drehbuch fliegt aus einem Studio-Tor und wird von einem anderen aufgefangen; Farbeimer schwingt.
- **Thema:** `Home Alone: Warner Bros dropped it over the budget, Fox picked it up and it became a record-breaking hit`

### 2. Toy Story 2 (1999): Der Film wurde gelöscht
- **Hook-Idee:** "Someone deleted Toy Story 2."
- **Kern:** Ein falscher Befehl löschte bei Pixar große Teile der Filmdateien, das Backup war unbrauchbar. Die technische Leiterin Galyn Susman hatte eine Kopie zu Hause, weil sie nach der Geburt ihres Kindes von daheim arbeitete. Der Computer wurde in Decken gewickelt ins Studio gefahren.
- **Requisite:** Figuren verschwinden Stück für Stück aus dem Bild (Löschen), Computer in Decke im Auto.
- **Thema:** `Toy Story 2: a command deleted most of the movie files and a home backup from a working mom saved it`

### 3. Die Hard (1988): Sinatra hatte das erste Recht
- **Hook-Idee:** "Die Hard had to be offered to Frank Sinatra first."
- **Kern:** Die Vorlage war die Fortsetzung eines Romans, den Sinatra 1968 verfilmt hatte, deshalb musste ihm die Rolle zuerst angeboten werden (er war über 70). Bruce Willis galt als TV-Komiker, seine 5-Millionen-Gage war ein Skandal. Bonus: Alan Rickman wurde beim Sturz früher fallen gelassen als angekündigt, der Schreck ist echt.
- **Requisite:** Vertrag wandert von Hand zu Hand, Hochhaus, Sturz auf ein Luftkissen.
- **Thema:** `Die Hard: the role had to be offered to Frank Sinatra first, and Bruce Willis was a risky TV comedian`

### 4. It's a Wonderful Life (1946): Flop, dann Weihnachtsklassiker
- **Hook-Idee:** "It's a Wonderful Life lost money."
- **Kern:** An der Kinokasse ein Verlust. Für den Dreh wurde ein neuer Kunstschnee erfunden (statt Cornflakes), der eine Technik-Auszeichnung bekam. Als 1974 das Urheberrecht nicht verlängert wurde, zeigten TV-Sender ihn gratis jedes Jahr, so wurde er zum Klassiker.
- **Requisite:** Cornflakes-Schnee knirscht, neuer Schnee rieselt; Fernseher in vielen Wohnzimmern.
- **Thema:** `It's a Wonderful Life: a box office flop that became a Christmas classic after its copyright lapsed and TV played it every year`

### 5. Jodorowsky's Dune (1970er): Der größte Film, den es nie gab
- **Hook-Idee:** "Salvador Dalí wanted $100,000 per minute for Dune."
- **Kern:** Alejandro Jodorowsky plante Dune mit Dalí, Mick Jagger, Orson Welles und Pink Floyd. Dalí verlangte, der bestbezahlte Schauspieler der Welt zu sein, die Lösung: nur wenige Minuten im Film. Kein Studio zahlte, das Storyboard-Buch beeinflusste später Alien und andere Filme.
- **Requisite:** dickes Storyboard-Buch, das von Studio zu Studio geht und zugeklappt wird; Stoppuhr für Dalís Minuten.
- **Thema:** `Jodorowsky's Dune: the 1970s Dune that never got made, Dali wanted 100000 dollars per minute`

### 6. Iron Man (2008): Niemand wollte Robert Downey Jr.
- **Hook-Idee:** "Marvel couldn't insure its own Iron Man."
- **Kern:** Downey galt nach Drogenproblemen als nicht versicherbar, Regisseur Jon Favreau kämpfte für ihn. Viele Szenen wurden ohne fertiges Drehbuch improvisiert. Der Erfolg startete das Marvel-Kino-Universum bis zu Avengers: Doomsday.
- **Requisite:** Versicherungsformular mit Stempel „DENIED“, Rüstungsteile fliegen an Tim.
- **Thema:** `Iron Man 2008: Robert Downey Jr was seen as uninsurable and much of the script was improvised`

### 7. Raiders of the Lost Ark (1981): Der berühmteste Schuss war Notlösung
- **Hook-Idee:** "Indiana Jones skipped a fight because of food poisoning."
- **Kern:** Geplant war ein langer Peitschen-gegen-Schwert-Kampf. Harrison Ford war in Tunesien krank, schlug vor, den Gegner einfach zu erschießen. Die Notlösung wurde eine der lustigsten Szenen der Filmgeschichte.
- **Requisite:** Schwert wirbelt, Peitsche, dann ein Plopp, Schwert fällt zu Boden.
- **Thema:** `Raiders of the Lost Ark: the sword fight was replaced by one gunshot because Harrison Ford was sick`

### 8. Jurassic Park (1993): Der Dino-Plan war schon fertig, dann kam der Computer
- **Hook-Idee:** "Jurassic Park's dinosaurs were almost puppets."
- **Kern:** Geplant waren Stop-Motion-Dinos von Phil Tippett. Ein CGI-Test von ILM überzeugte Spielberg. Tippett sagte „I think I'm extinct“, der Satz kam in den Film. Der T-Rex-Roboter zitterte im Regen, weil er sich vollsog, das Team föhnte ihn trocken.
- **Requisite:** Knetfigur wird von Pixel-Dino verdrängt; Föhn am nassen T-Rex.
- **Thema:** `Jurassic Park: stop motion dinosaurs were replaced by CGI and the soaked T-Rex animatronic had to be blow dried`

### 9. Dune (1984): Der Regisseur wollte seinen Namen streichen
- **Hook-Idee:** "Dune's director took his name off the long version."
- **Kern:** David Lynch hatte keinen Final Cut, der Film floppte. Für eine längere TV-Fassung ließ Lynch sich durch das Pseudonym „Alan Smithee“ ersetzen. 40 Jahre später gelang Denis Villeneuve der Stoff.
- **Requisite:** Namensschild wird überklebt; Filmrolle wird zerschnitten.
- **Thema:** `Dune 1984: David Lynch lost control of the cut and replaced his name with Alan Smithee on the TV version`

### 10. E.T. (1982): Die Süßigkeit, die Nein sagte
- **Hook-Idee:** "M&M's said no to E.T."
- **Kern:** Mars lehnte ab, Hershey's sagte mit Reese's Pieces zu, die Verkäufe stiegen nach dem Start stark. Eines der berühmtesten Product Placements.
- **Requisite:** Spur aus Süßigkeiten, die zum Alien führt; Verkaufskurve schießt hoch.
- **Thema:** `E.T.: M&M's turned down the candy trail and Reese's Pieces sales jumped after the movie`

### 11. How the Grinch Stole Christmas (2000): Ein CIA-Trainer für die Maske
- **Hook-Idee:** "The Grinch's makeup needed a CIA expert."
- **Kern:** Jim Carreys Grinch-Maske dauerte pro Drehtag viele Stunden und quälte ihn so, dass Produzent Brian Grazer einen Mann holte, der CIA-Agenten beibrachte, Folter auszuhalten. Rick Baker gewann für die Maske den Oscar.
- **Requisite:** Fellanzug wird Stück für Stück angeklebt, Uhr dreht sich, Stuhl wackelt; am Ende Oscar-Statue.
- **Thema:** `How the Grinch Stole Christmas 2000: Jim Carrey's makeup was so painful the producers hired a CIA torture resistance trainer`

### 12. The Nightmare Before Christmas (1993): Zu unheimlich für Disney
- **Hook-Idee:** "Disney hid its name from Nightmare Before Christmas."
- **Kern:** Disney hielt den Film für zu düster und brachte ihn unter dem Label Touchstone heraus. Stop-Motion: pro Woche entstand nur rund eine Minute Film. Heute verkauft Disney das Merchandise jedes Jahr zu Halloween und Weihnachten.
- **Requisite:** Disney-Schild wird abgehängt und ein anderes aufgehängt; Figur bewegt sich ruckelnd Bild für Bild.
- **Thema:** `The Nightmare Before Christmas: Disney thought it was too dark and released it under Touchstone, stop motion took a week per minute`

### 13. Jumanji: Welcome to the Jungle (2017): Gegen Star Wars gestartet und gewonnen
- **Hook-Idee:** "Jumanji opened against Star Wars. And won."
- **Kern:** Startete fünf Tage nach Star Wars: The Last Jedi, alle erwarteten ein Untergehen. Im Januar 2018 war Jumanji mehrere Wochenenden auf Platz 1 und spielte fast eine Milliarde Dollar ein. Jetzt läuft Jumanji 3.
- **Requisite:** Brettspiel-Würfel rollen, Spielfigur schiebt ein Lichtschwert vom Podest, Ranking-Tafel dreht sich.
- **Thema:** `Jumanji Welcome to the Jungle: it opened right after Star Wars The Last Jedi and still beat it at the box office for weeks`

### 14. Avengers: Endgame (2019): Die Schauspieler kannten ihr eigenes Ende nicht
- **Hook-Idee:** "Endgame's actors got fake scripts."
- **Kern:** Gegen Leaks bekamen viele Schauspieler nur ihre eigenen Seiten oder falsche Szenen, Tom Holland zum Beispiel kannte kaum etwas. Endgame wurde danach der erfolgreichste Film aller Zeiten (bis Avatar zurückkam). Jetzt läuft Avengers: Doomsday.
- **Requisite:** Drehbuchseiten werden geschwärzt und zerschnitten, Tim bekommt nur eine Seite.
- **Thema:** `Avengers Endgame: to stop leaks the actors got fake or partial scripts, Tom Holland barely knew the plot`

### 15. Titanic (1997): Alle sagten den Untergang voraus
- **Hook-Idee:** "Titanic was supposed to sink at the box office."
- **Kern:** Das Budget stieg auf rund 200 Millionen Dollar, der teuerste Film bis dahin. Der Start wurde verschoben, die Presse sprach von einem Flop. James Cameron verzichtete auf seine Gage. Der Film wurde der erfolgreichste aller Zeiten und gewann 11 Oscars.
- **Requisite:** Geldstapel sinkt wie ein Schiff, Zeitungsschlagzeile „FLOP?“ wird zerknüllt.
- **Thema:** `Titanic 1997: the most expensive movie ever was expected to flop, James Cameron gave up his fee, it became the biggest hit of all time`

### 16. Star Wars (1977): Der Deal, den Fox unterschätzte
- **Hook-Idee:** "George Lucas took toys instead of money."
- **Kern:** Statt mehr Regie-Gage sicherte sich Lucas die Rechte an Fortsetzungen und Merchandise. Fox hielt das für wertlos. Die Spielzeuge brachten Milliarden.
- **Requisite:** Geldsack wird abgelehnt, kleine Spielzeugfigur wird angenommen und wächst zu einem Berg.
- **Thema:** `Star Wars 1977: George Lucas took a smaller fee in exchange for sequel and merchandising rights that Fox thought were worthless`

### 17. Shrek (2001): Die Stimme wurde komplett neu aufgenommen
- **Hook-Idee:** "Shrek's voice was recorded twice."
- **Kern:** Mike Myers sprach die Rolle erst fertig ein, wollte dann einen schottischen Akzent. DreamWorks ließ ihn alles neu aufnehmen, Berichten zufolge für Millionen Dollar. Der Akzent wurde Shreks Markenzeichen.
- **Requisite:** Tonband wird gelöscht und neu bespielt, Mikro mit Kilt-Muster, Rechnung wird länger.
- **Thema:** `Shrek: Mike Myers re-recorded the whole role in a Scottish accent after finishing it, costing DreamWorks millions`

### 18. Toy Story (1995): Woody war zu fies
- **Hook-Idee:** "Disney shut down Toy Story."
- **Kern:** Im November 1993 („Black Friday“ bei Pixar) stoppte Disney die Produktion, weil Woody unsympathisch und gemein wirkte. Pixar schrieb die Geschichte in kurzer Zeit um. Der erste komplett am Computer animierte Kinofilm wurde ein Riesenerfolg.
- **Requisite:** Stopp-Schild knallt aufs Drehbuch, Woody-ähnliche Figur (eigene Cowboy-Figur, kein Disney-Design) bekommt ein Lächeln gemalt.
- **Thema:** `Toy Story: Disney stopped production on Black Friday 1993 because Woody was too mean, Pixar rewrote him in weeks`

### 19. Rocky (1976): Stallone verkaufte das Drehbuch nur mit sich
- **Hook-Idee:** "Stallone turned down $300,000. He was broke."
- **Kern:** Das Studio wollte das Drehbuch mit einem Star kaufen. Stallone, fast pleite, lehnte hohe Angebote ab, bis er selbst spielen durfte. Gedreht in rund 28 Tagen, gewann Rocky den Oscar als bester Film.
- **Requisite:** Geldkoffer wird zurückgeschoben, Boxhandschuhe, Treppe mit Jubel oben.
- **Thema:** `Rocky: broke Sylvester Stallone refused to sell his script unless he could star, it was shot in 28 days and won Best Picture`

### 20. Psycho (1960): Hitchcock kaufte die Bücher auf
- **Hook-Idee:** "Hitchcock bought every copy of the book."
- **Kern:** Um das Ende geheim zu halten, ließ Hitchcock möglichst viele Exemplare des Romans aufkaufen. Das Studio wollte nicht zahlen, er finanzierte den Film selbst mit seinem TV-Team. Im Kino durfte niemand nach Beginn hinein.
- **Requisite:** Bücherstapel verschwindet in einem Sack, Kinotür knallt zu, Uhr zeigt Beginn.
- **Thema:** `Psycho: Hitchcock bought up copies of the novel to hide the twist, paid for the film himself and banned late entry`

### 21. Elf (2003): Der berühmte Rülpser ist nicht von Will Ferrell
- **Hook-Idee:** "Will Ferrell's famous Elf burp isn't his."
- **Kern:** Der lange Rülpser im Film wurde von einem Synchronsprecher (Maurice LaMarche) eingesprochen. Viele Szenen in New York drehte das Team mit Will Ferrell im Elfenkostüm zwischen echten Passanten, deren Reaktionen sind echt.
- **Requisite:** Limo-Flasche wird geleert, Mikro hinter einem Vorhang mit zweitem Sprecher, Passanten drehen sich um.
- **Thema:** `Elf: Will Ferrell's famous 12-second burp was dubbed by a voice actor and many New York street scenes caught real reactions`

### 22. The Polar Express (2004): Tom Hanks spielt fast alle
- **Hook-Idee:** "Tom Hanks plays six people in The Polar Express."
- **Kern:** Der Film war einer der ersten Kinofilme komplett mit Performance Capture. Tom Hanks spielte mehrere Rollen, darunter den Schaffner und den Weihnachtsmann. Am Start gab es Kritik an den „toten Augen“, heute läuft er jedes Jahr zu Weihnachten.
- **Requisite:** Anzug mit Leuchtpunkten, Tim wechselt Hüte (Schaffner, Weihnachtsmann), Zugfahrkarte wird gelocht.
- **Thema:** `The Polar Express: one of the first full performance capture movies, Tom Hanks played multiple roles including the conductor and Santa`

### 23. A Christmas Story (1983): Flop, dann 24 Stunden im Fernsehen
- **Hook-Idee:** "A Christmas Story left theaters before Christmas."
- **Kern:** Im Kino lief der Film nur mäßig und war vor Weihnachten aus vielen Kinos verschwunden. Erst im Fernsehen wurde er zum Kult, ein US-Sender zeigt ihn seit Jahren 24 Stunden am Stück an Weihnachten. Die Bein-Lampe wurde zum Verkaufsschlager.
- **Requisite:** Bein-Lampe geht an, Kinoplakat wird abgehängt, Uhr dreht 24 Stunden.
- **Thema:** `A Christmas Story: it left most theaters before Christmas 1983 and only became a classic through TV, now shown in a 24 hour marathon`

### 24. Miracle on 34th Street (1947): Ein Weihnachtsfilm im Mai
- **Hook-Idee:** "Miracle on 34th Street came out in May."
- **Kern:** Studiochef Darryl Zanuck brachte den Film im Mai heraus, weil im Sommer mehr Leute ins Kino gingen. Die Werbung verschwieg deshalb, dass es ein Weihnachtsfilm ist. Die Parade-Szenen wurden bei der echten Macy's-Parade gedreht, mit dem Schauspieler als echtem Weihnachtsmann.
- **Requisite:** Kalenderblatt springt auf Mai, Weihnachtsmütze wird vom Plakat übermalt, Parade-Ballon schwebt vorbei.
- **Thema:** `Miracle on 34th Street: the studio released the Christmas movie in May and hid that it was about Christmas, parade scenes were shot at the real Macy's parade`

### 25. Back to the Future (1985): Der Titel-Fehlschlag
- **Hook-Idee:** "A studio exec tried to rename this film Space Man from Pluto."
- **Kern:** Universal-Chef Sid Sheinberg hielt den Titel 'Back to the Future' für unverkäuflich und verlangte die Umbenennung in 'Space Man from Pluto'. Steven Spielberg bedankte sich sarkastisch für den 'tollen Scherz-Memo', wodurch Sheinberg beschämt nachgab.
- **Requisite:** Ein Memo-Zettel wird zerknüllt und fällt in den Müll.
- **Thema:** `Back to the Future: Universal executive Sid Sheinberg wanted to rename the movie Space Man from Pluto until Steven Spielberg embarrassed him`

### 26. The Matrix (1999): Das 10-Millionen-All-In
- **Hook-Idee:** "They spent their entire $10M budget on just 10 minutes."
- **Kern:** Warner Bros. verweigerte den Wachowskis das geforderte Budget von 80 Millionen Dollar und gab ihnen nur 10 Millionen. Die Regisseure gaben das gesamte Geld für die Eröffnungsszene aus, um das Studio zu überzeugen – und bekamen die restlichen 70 Millionen bewilligt.
- **Requisite:** Ein Koffer voll Geld klappt zu und fällt vom Tisch.
- **Thema:** `The Matrix: The Wachowskis spent their entire $10 million initial budget on the opening sequence to force Warner Bros to approve the rest`

### 27. The Lion King (1994): Das verschmähte B-Projekt
- **Hook-Idee:** "Disney thought this movie would flop and bet on Pocahontas."
- **Kern:** Disney-Führungskräfte hielten Der König der Löwen für ein Risikoprojekt und schickten ihre besten Animatoren zu Pocahontas. Überraschend spielte Der König der Löwen über 900 Millionen Dollar ein und wurde der erfolgreichste Zeichentrickfilm seiner Zeit.
- **Requisite:** Ein Stapel Zeichnungen rutscht ab und stürzt zu Boden.
- **Thema:** `The Lion King: Disney considered it a B-movie project compared to Pocahontas before it became a record-breaking success`

### 28. Avatar (2009): Der Ultimatum-Sieg
- **Hook-Idee:** "James Cameron refused to cut a single minute of Avatar."
- **Kern:** Fox-Studios forderten James Cameron auf, die Laufzeit von Avatar deutlich zu kürzen. Cameron erinnerte die Studiobosse daran, dass Titanic ihr Studiogebäude finanziert hatte, und drohte mit dem Abbruch – das Studio gab nach.
- **Requisite:** Ein lange Kinoschnitt-Folie zerschneidet sich und fällt ab.
- **Thema:** `Avatar: James Cameron shut down studio execs wanting to trim the runtime by reminding them Titanic bought their headquarters`

### 29. Finding Nemo (2003): Die prophezeite Pleite
- **Hook-Idee:** "Execs predicted Finding Nemo would be Pixar’s first flop."
- **Kern:** Nach der ersten internen Testvorführung war die Disney-Führung überzeugt, dass Findet Nemo an den Kinokassen scheitern würde, weil die Handlung zu traurig sei. Der Film brach daraufhin den damaligen Startrekord für Animationsfilme.
- **Requisite:** Ein roter Korrekturstift bricht entzwei.
- **Thema:** `Finding Nemo: Disney executives predicted it would be Pixar's first box office failure after an early test screening`

### 30. The Terminator (1984): Der getauschte Bösewicht
- **Hook-Idee:** "Arnold Schwarzenegger was cast as the hero, not Terminator."
- **Kern:** Arnold Schwarzenegger war ursprünglich für die Rolle des menschlichen Helden Kyle Reese vorgesehen. Beim Mittagessen mit James Cameron sprach er so fasziniert über die Mechanik des Killers, dass Cameron ihn sofort als Terminator besetzte.
- **Requisite:** Ein Drehbuchblatt fängt Feuer und verbrennt.
- **Thema:** `The Terminator: Arnold Schwarzenegger was originally auditioning for Kyle Reese before James Cameron recast him as the villain`

### 31. Ghostbusters (1984): Der 10-Monate-Sprint
- **Hook-Idee:** "Ghostbusters had only 10 months from script to release."
- **Kern:** Columbia Pictures gab dem Team genau zehn Monate Zeit, um das gesamte Drehbuch zu verfassen und Spezialeffekte fertigzustellen. Das Effekt-Team baute den Stay-Puft-Marshmallow-Mann aus echten Schaumstoffschichten, die unter Studioseinwerfern schmolzen.
- **Requisite:** Ein Schaumstoff-Kopf schmilzt langsam zusammen.
- **Thema:** `Ghostbusters: The film went from greenlight to theatres in just 10 months, forcing extreme rush tactics on physical effects`

### 32. The Lord of the Rings: The Fellowship of the Ring (2001): Der Rettungs-Deal
- **Hook-Idee:** "Studio execs wanted to cram all 3 books into one movie."
- **Kern:** Miramax verlangte von Peter Jackson, alle drei Herr-der-Ringe-Bücher in einen einzigen Zweistundenfilm zu stauchen. Jackson weigerte sich, pitchte das Projekt bei New Line Cinema, deren Chef darauf bestand, drei eigene Filme daraus zu machen.
- **Requisite:** Drei Skript-Ordner fallen nacheinander um.
- **Thema:** `The Lord of the Rings: Miramax demanded the trilogy be merged into a single film before New Line Cinema saved the 3-movie plan`

### 33. Forrest Gump (1994): Die privat bezahlte Szene
- **Hook-Idee:** "Tom Hanks paid for Forrest Gump's running scenes himself."
- **Kern:** Paramount verweigerte das Budget für die berühmte Marathon-Laufszene quer durch Amerika. Tom Hanks und Regisseur Robert Zemeckis bezahlten die Drehgenehmigungen aus eigener Tasche und handelten dafür Beteiligungen am Gesamterlös aus.
- **Requisite:** Ein Bündel Geldscheine weht weg und löst sich auf.
- **Thema:** `Forrest Gump: Tom Hanks and Robert Zemeckis personally funded the cross-country running scene when the studio cut the budget`

### 34. The Dark Knight (2008): Die umstrittene Besetzung
- **Hook-Idee:** "Warner Bros feared Heath Ledger as Joker would ruin the film."
- **Kern:** Die Besetzung von Heath Ledger als Joker löste im Internet heftige Kritik aus, und Studiobosse bezweifelten die Entscheidung. Christopher Nolan verteidigte seine Wahl – Ledger gewann posthum den Oscar und verhalf dem Film zu über 1 Milliarde Dollar.
- **Requisite:** Eine weiße Maske bricht entzwei und fällt.
- **Thema:** `The Dark Knight: Warner Bros faced massive fan backlash over casting Heath Ledger as the Joker before his iconic performance`

### 35. Pirates of the Caribbean: The Curse of the Black Pearl (2003): Der fast gefeuerte Pirat
- **Hook-Idee:** "Disney executives thought Johnny Depp was ruining their movie."
- **Kern:** Disney-Vorstand Michael Eisner war entsetzt über Johnny Depps lispelnde Darstellung von Jack Sparrow und befürchtete ein Desaster. Depp weigerte sich, seine Rolle anzupassen, und schuf den erfolgreichsten Charakter der Reihe.
- **Requisite:** Ein Kündigungsschreiben zerreißt und fällt zu Boden.
- **Thema:** `Pirates of the Caribbean: Disney CEO Michael Eisner believed Johnny Depp's eccentric acting choices were ruining the film`

### 36. Men in Black (1997): Der abgelehnte Anruf
- **Hook-Idee:** "Will Smith rejected Men in Black until Spielberg called."
- **Kern:** Will Smith lehnte die Hauptrolle in Men in Black ab, weil er nach Independence Day nicht erneut in einem Science-Fiction-Film mitspielen wollte. Produzent Steven Spielberg rief ihn persönlich an und überredete ihn in einem kurzen Telefonat.
- **Requisite:** Ein Telefonhörer fällt von der Station.
- **Thema:** `Men in Black: Will Smith initially turned down the role to avoid sci-fi typecasting until Steven Spielberg directly phoned him`

### 37. Guardians of the Galaxy (2014): Das belächelte Risiko
- **Hook-Idee:** "Marvel execs thought a talking raccoon film would flop."
- **Kern:** Guardians of the Galaxy galt intern als Marvels größtes Flop-Risiko, da die Figuren weitgehend unbekannt waren. Regisseur James Gunn setzte auf 80er-Jahre-Musik und Humor – der Film spielte überraschend 773 Millionen Dollar ein.
- **Requisite:** Ein Comic-Heft klappt zu und fällt vom Tisch.
- **Thema:** `Guardians of the Galaxy: Marvel expected their first major financial failure due to obscure characters like Rocket Raccoon`

### 38. Spider-Man (2002): Der berühmte Trailer verschwand
- **Hook-Idee:** "Sony deleted this famous Spider-Man trailer after 9/11"
- **Kern:** Nach den Anschlägen vom 11. September 2001 zeigte der erste Teaser-Trailer von Spider-Man einen Hubschrauber, der in einem riesigen Netz zwischen den World Trade Center Twin Towers gefangen war. Sony zog den Trailer sofort weltweit aus den Kinos und von allen Werbetafeln zurück, da das Motiv untragbar geworden war. Der Film selbst musste im Anschluss digital bearbeitet werden, um die Türme aus dem Hintergrund zu entfernen, obwohl der ikonische Moment nie im fertigen Film zu sehen sein sollte.
- **Requisite:** Ein digitaler Kinofilmstreifen, der aus dem Projektor fällt und im Papierkorb gelöscht wird
- **Thema:** `Spider-Man: Sony deleted the Twin Towers teaser trailer after 9/11 and had to completely rebuild the marketing campaign`


### 39. Inception (2010): Das echte Set
- **Hook-Idee:** "Christopher Nolan built a spinning hallway set!"
- **Kern:** Für die berühmte Actionszene im sich drehenden Hotelgang in Inception weigerte sich Christopher Nolan, Computeranimationen zu nutzen. Er ließ einen riesigen, rotierenden Metallzylinder in Originalgröße bauen, in dem die Schauspieler echten Fliehkräften ausgesetzt waren.
- **Requisite:** Der tonnenschwere Metallzylinder sinkt in sich zusammen und blockiert den Gang.
- **Thema:** `Inception: Christopher Nolan built a massive rotating hallway set instead of using CGI`

### 40. The Truman Show (1998): Der echte Regisseur
- **Hook-Idee:** "Jim Carrey worked for scale to make it happen!"
- **Kern:** Jim Carrey wollte unbedingt die dramatische Hauptrolle in The Truman Show spielen. Um das ungewöhnliche Budget des Films zu sichern, verzichtete er auf seine übliche Rekordgage und arbeitete für einen Bruchteil seines Marktwerts, was dem Studio erst grünes Licht gab.
- **Requisite:** Der riesige Scheck mit der Millionensumme zerbricht in zwei Hälften.
- **Thema:** `The Truman Show: Jim Carrey slashed his standard salary to make the unusual film happen`

### 41. Aladdin (1992): Robin Williams' Improvisation
- **Hook-Idee:** "Robin Williams improvised so much they had to redraw!"
- **Kern:** Robin Williams sprach die Rolle des Dschinni in Aladdin und improvisierte während der Aufnahmesessions über 16 Stunden Material. Die Animatoren mussten den Film komplett um seine spontanen Witze herum neu zeichnen, weil seine Auftritte so brillant waren.
- **Requisite:** Ein riesiges Skript-Papier bricht unter dem Gewicht der Witze zusammen.
- **Thema:** `Aladdin: Robin Williams improvised so much dialogue that animators had to redraw scenes`

### 42. Speed (1994): Der echte Sprung
- **Hook-Idee:** "The gap in the highway was completely real!"
- **Kern:** Für den spektakulären Bussprung über die unvollendete Autobahnbrücke in Speed gab es kein funktionierendes Teilstück. Die Crew baute eine echte Rampe, auf der ein unbemannter Bus genau so beschleunigt wurde, dass er die Lücke im realen Asphalt überqueren konnte.
- **Requisite:** Die hölzerne Stützrampe bricht unter dem schweren Bus sofort ein.
- **Thema:** `Speed: The impossible bus jump over the unfinished highway gap was done for real`


### 43. Avengers: Doomsday (2026): Der neue Antagonist
- **Hook-Idee:** "Robert Downey Jr. returns as a villain!"
- **Kern:** Marvel bringt Robert Downey Jr. als Dr. Doom zurück, was die Fangemeinde weltweit schockierte. Die Entscheidung basiert auf der strategischen Neuausrichtung des MCU. Der Casting-Prozess wurde streng geheim gehalten.
- **Requisite:** Eine Maske, die langsam auf ein Gesicht fällt
- **Thema:** `Avengers: Doomsday: Robert Downey Jr. returns as Dr. Doom, shocking fans and shifting the MCU's direction`

### 44. Spider-Man: No Way Home (2021): Das geheime Casting
- **Hook-Idee:** "Three Spider-Men in one movie!"
- **Kern:** Die Produktion hielt die Rückkehr der alten Spider-Men absolut geheim. Die Schauspieler mussten unter strengen Verträgen unterschreiben, nichts zu verraten. Die Dreharbeiten fanden in geschlossenen Sets statt.
- **Requisite:** Ein Drehbuch, das in einen Schredder fällt
- **Thema:** `Spider-Man: No Way Home: The secret casting of three Spider-Men kept under strict wraps`

### 45. The Avengers (2012): Die erste Versammlung
- **Hook-Idee:** "The first time they ever shared a screen!"
- **Kern:** Marvel musste viele verschiedene Verträge koordinieren, um alle Superhelden in einem Film zu vereinen. Es war ein riesiges Risiko für das Studio. Die Chemie zwischen den Schauspielern wurde durch Improvisation gestärkt.
- **Requisite:** Ein Tisch, der unter dem Gewicht von Helmen zusammenbricht
- **Thema:** `The Avengers: Coordinating multiple contracts to bring superheroes together for the first time`

### 46. Captain America: The First Avenger (2011): Der erste Stein
- **Hook-Idee:** "The movie that started the modern era!"
- **Kern:** Dieser Film legte den Grundstein für das gesamte Marvel Cinematic Universe. Die Produktion setzte stark auf Retro-Effekte, um die 1940er Jahre authentisch darzustellen. Die Actionsequenzen wurden präzise choreografiert.
- **Requisite:** Ein Schild, das eine Wand durchschlägt
- **Thema:** `Captain America: The First Avenger: Establishing the visual and narrative foundation of the MCU`

### 47. Black Panther (2018): Ein kulturelles Phänomen
- **Hook-Idee:** "The first superhero movie to be nominated for Best Picture!"
- **Kern:** Der Film setzte neue Maßstäbe für die Darstellung von Kultur und Identität im Kino. Das Design von Wakanda wurde von echten afrikanischen Architekten inspiriert. Der Erfolg führte zu einer globalen Diskussion.
- **Requisite:** Eine Krone, die auf den Boden fällt und zerspringt
- **Thema:** `Black Panther: Breaking boundaries with its cultural impact and Oscar nomination`

### 48. Thor: Ragnarok (2017): Der Genre-Wechsel
- **Hook-Idee:** "From serious drama to cosmic comedy!"
- **Kern:** Regisseur Taika Waititi änderte den Ton der Thor-Reihe komplett in Richtung Comedy. Dies rettete die Figur und machte sie beim Publikum wieder beliebt. Die Farbenpracht des Films war revolutionär für die Reihe.
- **Requisite:** Ein Hammer, der durch den Boden bricht
- **Thema:** `Thor: Ragnarok: Changing the tone to comedy to revitalize a struggling character arc`

### 49. The Godfather (1972): Das Studio wollte Marlon Brando nicht
- **Hook-Idee:** "The studio banned Marlon Brando!"
- **Kern:** Paramount Pictures lehnte Marlon Brando anfangs strikt ab, weil er zu viele Probleme am Set verursachte. Der Regisseur Francis Ford Coppola musste kämpfen, um ihn gegen den Willen des Studios zu besetzen.
- **Requisite:** Ein Drehbuch, das in den Müll fällt
- **Thema:** `The Godfather: Paramount rejected Brando, but Coppola fought for him and created a cinematic icon`

### 50. Dune: Part Three (2025): Denis Villeneuves Perfektionismus
- **Hook-Idee:** "Villeneuve's obsession with detail!"
- **Kern:** Denis Villeneuve bestand darauf, dass jedes Geräusch im Film echt klingen muss. Er ließ Teams Monate damit verbringen, echte Wüstengeräusche aufzunehmen, statt sie digital zu erstellen.
- **Requisite:** Ein Sandglas, das zerbricht
- **Thema:** `Dune: Part Three: Villeneuve's obsession with authentic sound design redefined the movie's atmosphere`

### 51. The Wizard of Oz (1939): Die Farbe des gelben Ziegels
- **Hook-Idee:** "The Yellow Brick Road wasn't yellow!"
- **Kern:** Die gelbe Ziegelstraße im Film war anfangs gar nicht gelb, sondern grau. Sie wurde erst nachträglich mit Farbe bemalt, damit sie im Technicolor-Verfahren richtig leuchtet.
- **Requisite:** Ein Farbeimer, der umkippt
- **Thema:** `The Wizard of Oz: The road was painted yellow to pop in Technicolor`

### 52. The Sound of Music (1965): Julie Andrews' Kampf
- **Hook-Idee:** "The studio didn't want Julie!"
- **Kern:** Das Studio wollte ursprünglich eine bekanntere Schauspielerin für die Hauptrolle. Julie Andrews setzte sich jedoch durch, weil ihr Gesang die einzige Wahl für die Rolle war.
- **Requisite:** Eine Partitur, die zerreißt
- **Thema:** `The Sound of Music: Julie Andrews beat out established stars due to her unique vocal talent`

### 53. Pulp Fiction (1994): Quentins riskante Wette
- **Hook-Idee:** "The studio hated the script!"
- **Kern:** Das Studio hielt das Drehbuch für zu chaotisch und unstrukturiert. Quentin Tarantino bestand jedoch auf der nicht-linearen Erzählweise, die den Film später berühmt machte.
- **Requisite:** Eine Uhr, die zerbricht
- **Thema:** `Pulp Fiction: Tarantino fought for a non-linear plot against studio wishes`

### 54. Interstellar (2014): Christopher Nolans echte Wissenschaft
- **Hook-Idee:** "Interstellar's science was actually real!"
- **Kern:** Christopher Nolan arbeitete mit dem Physiker Kip Thorne zusammen. Sie entwickelten mathematische Formeln, um das Schwarze Loch im Film so wissenschaftlich korrekt wie möglich darzustellen.
- **Requisite:** Ein Tablet, das in ein Loch fällt
- **Thema:** `Interstellar: Nolan used real physics equations to render the most accurate black hole ever`

### 55. Jumanji (1995): Das Brettspiel-Chaos
- **Hook-Idee:** "The board game was a nightmare!"
- **Kern:** Die Produktion des Brettspiels für den Film war extrem aufwendig. Es mussten dutzende verschiedene Versionen gebaut werden, da die Requisiten oft während der Aufnahmen beschädigt wurden.
- **Requisite:** Ein Spielstein, der vom Brett fällt
- **Thema:** `Jumanji: The physical board game prop was so fragile it had to be rebuilt constantly`

### 56. The Incredibles (2004): Pixars Detailverliebtkeit
- **Hook-Idee:** "The Incredibles' clothes were a challenge!"
- **Kern:** Die Designer bei Pixar mussten monatelang daran arbeiten, wie sich der Stoff der Superhelden-Anzüge in der Animation bewegen sollte, damit es realistisch aussieht.
- **Requisite:** Ein Stofffetzen, der weggeweht wird
- **Thema:** `The Incredibles: Pixar spent months simulating fabric physics for the superhero suits`

### 57. Star Wars: A New Hope (1977): George Lucas' Zweifel
- **Hook-Idee:** "Nobody believed in Star Wars!"
- **Kern:** George Lucas wurde von fast jedem Studio abgelehnt. Die Leute hielten die Idee von einem Weltraum-Western für zu kompliziert und nicht marktfähig.
- **Requisite:** Ein Modell-Raumschiff, das zerbricht
- **Thema:** `Star Wars: Lucas was rejected by multiple studios before changing cinema history`

### 58. Up (2009): Ballone im Wind
- **Hook-Idee:** "The secret to the perfect balloons!"
- **Kern:** Die Animatoren mussten tausende echte Fotos von Ballonen studieren, um die physikalisch korrekte Bewegung für die CGI-Szenen zu simulieren.
- **Requisite:** Ein einzelner Ballon, der platzt
- **Thema:** `Up: Pixar used massive amounts of real-world data to animate the house's lift-off`

## Reserve (schon mit Skript getestet)
- **Back to the Future:** Eric Stoltz spielte wochenlang Marty, dann Neustart mit Michael J. Fox.
- **The Lion King:** Bei Disney galt er als B-Film, die Top-Animatoren wählten Pocahontas.

## Weitere Ideen (noch ohne Karte)
Elf (Will Ferrell drehte in echten New Yorker Straßen), A Christmas Story (Flop, dann 24-Stunden-TV-Marathon), The Matrix, The Princess Bride, Ghostbusters, Mrs. Doubtfire.

## Erledigt
- 09.12.: Jaws (Hai kaputt, Fässer) → https://youtube.com/shorts/2H4nPplo1ic
- 11.12.: Home Alone (https://youtube.com/shorts/F_i8q864uE8)
- 12.12.: Toy Story 2 (https://youtube.com/shorts/NEyaS1mSvZc)
- 16.12. 21:00: Die Hard → https://youtube.com/shorts/ipBh1jY4WKw
- 17.12. 18:00: Jodorowsky's Dune → https://youtube.com/shorts/FWSIHOGaJkw
- 18.12. 18:00: Iron Man → https://youtube.com/shorts/ZkG8xAU8xx8
- 19.12. 21:00: It's a Wonderful Life → https://youtube.com/shorts/fLQ0b3GRcDM
- 21.12. 16:00: Raiders of the Lost Ark (1981) → https://youtube.com/shorts/xUOZHwsxtrQ
- 22.12. 21:00: E.T. the Extra-Terrestrial (1982) → https://youtube.com/shorts/YNVSY9iFluk
- 22.12. 16:00: Elf (2003) → https://youtube.com/shorts/vj5E7mqN1N4
- 21.12. 21:00: Jurassic Park (1993) → https://youtube.com/shorts/rSplMamg8io
- 23.12. 16:00: The Polar Express (2004) → https://youtube.com/shorts/tIPXyXsQw4U
- 22.12. 16:00: Elf (2003) → https://youtube.com/shorts/fMtZEv8VHDo
- 22.12. 21:00: E.T. the Extra-Terrestrial (1982) → https://youtube.com/shorts/edgWptqSkzw
- 23.12. 21:00: A Christmas Story (1983) → https://youtube.com/shorts/-faaTaLR-Gg
- 23.12. 12:28: Raiders of the Lost Ark (1981) → https://youtube.com/shorts/_ju13E2FNjU
- 23.12. 16:00: The Polar Express (2004) → https://youtube.com/shorts/d3k--IIu0u0
- 23.12. 21:00: A Christmas Story (1983) → https://youtube.com/shorts/IihuktESfMc
- 24.12. 16:00: How the Grinch Stole Christmas (2000) → https://youtube.com/shorts/5Wp6B_csnqA
- 24.12. 21:00: The Nightmare Before Christmas (1993) → https://youtube.com/shorts/K6pgeP2vFes
- 25.12. 16:00: Miracle on 34th Street (1947) → https://youtube.com/shorts/HVz5zRyFTgI
- 26.12. 16:00: Jumanji: Welcome to the Jungle (2017) → https://youtube.com/shorts/RD4plHZC2Hs
- 28.12. 16:00: Back to the Future (1985) → https://youtube.com/shorts/eptyUFLYPrA
- 02.01. 16:00: Captain America: The First Avenger (2011) → https://youtube.com/shorts/GqgH7pwWqM4
