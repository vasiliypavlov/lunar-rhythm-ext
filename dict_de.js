export const DICT_DE = {
  "meta": {
    "id": "base_default_de",
    "lang": "de-DE",
    "name": "Basisprofil",
    "version": "2.0.0",
    "author": "System Core",
    "description": "Erweitertes Wörterbuch für Produktivität, Aktivitätsrhythmen und Alltagsszenarien ohne Metaphern oder Esoterik.",
    "scope": "personal",
    "tts_prefix": "Tagesrhythmus-Zusammenfassung für heute."
  },
  "profiles": {
    "profile_async": {
      "title": "Introvertierter Rhythmus",
      "short_desc": "Höchste Konzentration in ruhiger Umgebung",
      "full_desc": "Ihre höchste Produktivität liegt in der Erneuerungsphase des Zyklus, wenn äußerer Informationslärm minimal ist."
    },
    "profile_waxing": {
      "title": "Aufbau-Rhythmus",
      "short_desc": "Schrittweiser Anlauf und stetiges Wachstum",
      "full_desc": "Sie erreichen Ihre beste Leistung in der ersten Zyklushälfte, indem Sie Tempo und Ressourcen aufbauen."
    },
    "profile_sync": {
      "title": "Extrovertierter Rhythmus",
      "short_desc": "Leistungsspitze im Einklang mit äußerem Schwung",
      "full_desc": "Ihre persönliche Aktivität fällt mit dem äußeren Zyklushoch zusammen und liefert Kraft für sichtbare Aufgaben."
    },
    "profile_waning": {
      "title": "Optimierungs-Rhythmus",
      "short_desc": "Fokus auf Analyse und Prozessabschluss",
      "full_desc": "Ihre größte Klarheit zeigt sich in der zweiten Zyklushälfte, wenn Ergebnisse strukturiert und abgeschlossen werden."
    }
  },
  "phases": {
    "phase_peak": {
      "title": "Maximale Ressource",
      "badge": "Hoch",
      "tempo": "Hohes Tempo",
      "action": "Schlüsselgespräche, Projektstarts, klare Entscheidungen",
      "tts_summary": "Heute ist die Phase maximaler Ressource. Ideale Zeit für Hauptprioritäten und entschlossenes Handeln."
    },
    "phase_decline": {
      "title": "Ruhiger Rhythmus",
      "badge": "Abstieg",
      "tempo": "Moderates Tempo",
      "action": "Begonnenes abschließen, Analyse, Dokumentation",
      "tts_summary": "Heute gilt ein ruhiger Rhythmus. Drosseln Sie das Tempo, sichern Sie Ergebnisse und schließen Sie Offenes ab."
    },
    "phase_minimum": {
      "title": "Erholungsmodus",
      "badge": "Minimum",
      "tempo": "Niedriges Tempo",
      "action": "Regeneration, leichte Routine, Überlastung vermeiden",
      "tts_summary": "Heute ist Erholungsmodus. Planen Sie keine anspruchsvollen Neustarts und priorisieren Sie Schlaf und Pause."
    },
    "phase_rise": {
      "title": "Tempoaufbau",
      "badge": "Anstieg",
      "tempo": "Wachsendes Tempo",
      "action": "Planung, Informationssammlung, strukturierte Vorbereitung",
      "tts_summary": "Heute ist die Aufbauphase. Gute Zeit für Planung, Datensammlung und einen ruhigen Arbeitsstart."
    }
  },
  "phase_day_notes": {
    "phase_peak": {
      "start": "Frühes Hoch: Bringen Sie Prioritätsprojekte in die aktive Umsetzung und sichern Sie Zusagen.",
      "middle": "Mitte des Hochs: Volle Kraft — lösen Sie komplexe Aufgaben und übernehmen Sie Verantwortung.",
      "end": "Ende des Hochs: Wandeln Sie Schwung in konkrete Resultate um, ohne kurzfristig Neues aufzuladen."
    },
    "phase_decline": {
      "start": "Beginn des Abstiegs: Verlagern Sie den Fokus von Neustarts auf Ausarbeitung und Begleitung.",
      "middle": "Mitte des Abstiegs: Ideale Balance aus ruhiger Konzentration für Berichte, Analyse und Ordnung.",
      "end": "Ende des Abstiegs: Schließen Sie Restpunkte ab, ziehen Sie Zwischenbilanz und senken Sie die Last."
    },
    "phase_minimum": {
      "start": "Beginn des Minimums: Streichen Sie unnötige Meetings, halten Sie nur Basisroutine und schützen Sie Ihren Fokus.",
      "middle": "Mitte des Minimums: Ruhiges Reset-Fenster. Leeren Sie den Kalender und gönnen Sie sich Pausen.",
      "end": "Ende des Minimums: Die Kräfte kehren zurück — skizzieren Sie ohne Eile erste Schritte für kommende Woche."
    },
    "phase_rise": {
      "start": "Beginn des Anstiegs: Wechseln Sie von Ruhe zu Struktur, testen Sie Ideen und sammeln Sie fehlende Fakten.",
      "middle": "Mitte des Anstiegs: Der Arbeitstonus steigt stetig — erweitern Sie Kontakte und praktische Umsetzung.",
      "end": "Ende des Anstiegs: Erreichen Sie volle Kapazität und bereiten Sie die Hauptentscheidungen vor."
    }
  },
  "roles": {
    "role_agile": {
      "title": "Sprint-Modus",
      "short_title": "Sprint",
      "hint": "Fokus auf schnelle Kommunikation, kurze Aufgaben und Flexibilität."
    },
    "role_drive": {
      "title": "Durchbruch-Modus",
      "short_title": "Durchbruch",
      "hint": "Eigeninitiative, direkter Zug zum Ziel und zügige Entscheidungen."
    },
    "role_diplomat": {
      "title": "Dialog-Modus",
      "short_title": "Dialog",
      "hint": "Termine, Partnerschaft, Kompromissfindung und Teamarbeit."
    },
    "role_heavy": {
      "title": "Verantwortungs-Modus",
      "short_title": "Verantwortung",
      "hint": "Systematische Arbeit, Standards, Fristen und große Aufgaben."
    },
    "role_autonomous": {
      "title": "Autonomer Modus",
      "short_title": "Autonom",
      "hint": "Ruhiges Arbeiten, Planung und schonender Umgang mit Kräften."
    }
  },
  "age_classes": {
    "age_18_25": {
      "title": "Hohe Dynamik",
      "modifier_hint": "Schnelle Regeneration. Legen Sie rechtzeitig Pausen ein, um Übermüdung vorzubeugen."
    },
    "age_26_40": {
      "title": "Ausdauer-Balance",
      "modifier_hint": "Hohe soziale Belastung. Teilen Sie Ihre Kräfte gleichmäßig über den Tag ein."
    },
    "age_41_55": {
      "title": "Präzise Prioritäten",
      "modifier_hint": "Stützen Sie sich auf Erfahrung. Wählen Sie gezielte Schritte statt Hektik und schützen Sie Erholung."
    },
    "age_55_plus": {
      "title": "Komfortables Tempo",
      "modifier_hint": "Lebensqualität hat Vorrang. Gleichmäßiger Rhythmus ohne harte Spitzen und achtsamer Einsatz."
    }
  },
  "actors": {
    "actor_moon": {
      "title": "Stimmung & Anpassung",
      "domain": "Befinden, Alltagsaufgaben, Flexibilität im Gespräch"
    },
    "actor_mercury": {
      "title": "Kollegen, Nachrichten & Daten",
      "domain": "Telefonate, Dokumente, Lernen, kurze Wege"
    },
    "actor_venus": {
      "title": "Nahestehende, Partner & Komfort",
      "domain": "Beziehungen, Absprachen, Finanzen, Erholung"
    },
    "actor_mars": {
      "title": "Aktive Aufgaben & Wettbewerb",
      "domain": "Initiative, Debatten, Bewegung, Tempo"
    },
    "actor_jupiter": {
      "title": "Führung, Mentoren & Reichweite",
      "domain": "Karriere, Großprojekte, Weiterbildung, strategisches Wachstum"
    },
    "actor_saturn": {
      "title": "Regeln, Fristen & Kontrolle",
      "domain": "Verantwortung, Ordnung, Prüfungen, Termintreue"
    },
    "actor_outer": {
      "title": "Äußere Umstände & Wandel",
      "domain": "Planänderungen, Überraschungen, tiefgreifende Umstellung"
    }
  },
  "moon_trends": {
    "new": "Neumond",
    "waxing": "Zunehmender Mond",
    "full": "Vollmond",
    "waning": "Abnehmender Mond"
  },
  "moon_phase_names": {
    "new_moon": "Neumond",
    "waxing_crescent": "Zunehmende Sichel",
    "first_quarter": "Erstes Viertel",
    "waxing_gibbous": "Zunehmender Mond",
    "full_moon": "Vollmond",
    "waning_gibbous": "Abnehmender Mond",
    "last_quarter": "Letztes Viertel",
    "waning_crescent": "Abnehmende Sichel"
  },
  "zodiac_names": {
    "Овен": "Widder",
    "Телец": "Stier",
    "Близнецы": "Zwillinge",
    "Рак": "Krebs",
    "Лев": "Löwe",
    "Дева": "Jungfrau",
    "Весы": "Waage",
    "Скорпион": "Skorpion",
    "Стрелец": "Schütze",
    "Козерог": "Steinbock",
    "Водолей": "Wassermann",
    "Рыбы": "Fische"
  },
  "zodiac_short": {
    "Овен": "Wid",
    "Телец": "Sti",
    "Близнецы": "Zwi",
    "Рак": "Kre",
    "Лев": "Löw",
    "Дева": "Jun",
    "Весы": "Waa",
    "Скорпион": "Sko",
    "Стрелец": "Sch",
    "Козерог": "Stb",
    "Водолей": "Was",
    "Рыбы": "Fis"
  },
  "zodiac_hints": {
    "Овен": "schnelle Entscheidungen, Eigeninitiative und Aufgabenstarts",
    "Телец": "Praxisnähe, Finanzen und ruhiges Tempo",
    "Близнецы": "Verhandlungen, Schriftverkehr und Informationsaustausch",
    "Рак": "Wohlbefinden, Familie und innere Balance",
    "Лев": "Präsentationen, Führung und sichtbare Schritte",
    "Дева": "Ordnung, Analyse, Dokumente und Präzisionsarbeit",
    "Весы": "Partnerschaft, Diplomatie und Kompromisssuche",
    "Скорпион": "Tiefenanalyse, Strategie und Ressourcensteuerung",
    "Стрелец": "Reichweitenplanung, Lernen und neue Horizonte",
    "Козерог": "Disziplin, Fristen, Struktur und Systemaufgaben",
    "Водолей": "frische Ideen, Teamarbeit und neue Ansätze",
    "Рыбы": "kreative Aufgaben, Nachdenken und schonendes Tempo"
  },
  "zodiac_elements": {
    "fire": "Feuer",
    "earth": "Erde",
    "air": "Luft",
    "water": "Wasser"
  },
  "zodiac_planets": {
    "sun": "Sonne",
    "moon": "Mond",
    "mercury": "Merkur",
    "venus": "Venus",
    "mars": "Mars",
    "jupiter": "Jupiter",
    "saturn": "Saturn",
    "uranus": "Uranus",
    "neptune": "Neptun",
    "pluto": "Pluto"
  },
  "lunar_days": {
    "1": "Tag der strategischen Planung. Formulieren Sie Monatsziele, ohne sofort hektisch zu starten.",
    "2": "Tag der Ressourcensammlung und praktischen Vorbereitung. Budgets prüfen, Listen schreiben, Werkzeuge bereitlegen.",
    "3": "Tag des kraftvollen Starts. Vom Nachdenken zur konkreten Tat übergehen und Prioritäten vertreten.",
    "4": "Tag abgewogener Entscheidungen und Risikoprüfung. Pläne an reale Ressourcen anpassen, Impulse bremsen.",
    "5": "Tag konsequenter Festigung. Begonnenes ausarbeiten, Zusagen einhalten und Kurs beibehalten.",
    "6": "Tag konstruktiver Kommunikation und Ideenaustausch. Ideal für sanfte Abstimmungen, Gespräche und Lernen.",
    "7": "Tag klarer Worte und präziser Formulierungen. Präsentationen halten, verhandeln und Zusagen schriftlich fixieren.",
    "8": "Tag der Erneuerung und flexiblen Neuausrichtung. Überholte Routinen anpassen und neue Formate testen.",
    "9": "Tag erhöhter Vorsicht bei Informationen. Fakten doppelt prüfen, fremde Konflikte meiden, nicht emotional entscheiden.",
    "10": "Tag stabiler Aufbauarbeit. Kraft in Familie, Teamaufgaben und langfristige Vorhaben investieren.",
    "11": "Tag hoher Konzentration und Willenskraft. Komplexe Aufgaben konsequent bis zu einem klaren Abschluss führen.",
    "12": "Tag der Diplomatie und gegenseitigen Unterstützung. Ruhiger Ton, Zuhören und Hilfsbereitschaft bringen beste Resultate.",
    "13": "Tag der Erfahrungsanalyse und Fehlerkorrektur. Alte Ideen neu prüfen und Pläne verfeinern.",
    "14": "Einer der produktivsten Tage des Zyklus. Ideal für mutige Schritte, Projektstarts und wichtige Gespräche.",
    "15": "Tag der Selbstkontrolle bei hoher Intensität. Fokus auf Wesentlichem halten, Grenzen wahren, ruhig bleiben.",
    "16": "Tag des Gleichgewichts und ruhigen Takts. Schreibtisch aufräumen, Dateien sortieren und Gedanken ordnen.",
    "17": "Tag lebendigen Austauschs und positiver Kooperation. Gut für Brainstorming, lockere Treffen und Kreatives.",
    "18": "Tag objektiven Feedbacks. Beobachten, wie Gewohnheiten und Tonfall auf andere wirken, und Details justieren.",
    "19": "Tag der Informationshygiene und Altlastenbereinigung. Kleine Pflichten schließen, Lärm filtern, Verträge prüfen.",
    "20": "Tag der Klarheit und Überwindung von Zweifeln. Stark für bewusste Entscheidungen und Abbau von Ballast.",
    "21": "Tag von Teamgeist und mutiger Initiative. Menschen um ein gemeinsames Ziel sammeln und Pläne vorantreiben.",
    "22": "Tag tiefer Analyse und Weiterbildung. Komplexe Daten auswerten, Fachliteratur lesen, neue Wege finden.",
    "23": "Tag klarer Grenzen und entschlossener Bereinigung. Überflüssiges streichen und zähe Streitpunkte klären.",
    "24": "Tag ruhiger Basisarbeit. Praktische Aufgaben, Reparaturen, Haushaltsordnung und Kernprozesse stärken.",
    "25": "Tag gelassener Beobachtung und Genauigkeit. Nichts überstürzen — nur sicher Geprüftes umsetzen.",
    "26": "Tag der Aufmerksamkeitsökonomie und Stille. Leerlauf meiden, Kalkulationen prüfen, Zeit schützen.",
    "27": "Tag der Synthese und intuitiven Ordnung. Verstreute Fakten zu einem Gesamtbild fügen und Recherchen schließen.",
    "28": "Tag der Wertschätzung und klaren Bilanz. Monatserfolge festhalten und letzte Feinheiten ruhig abschließen.",
    "29": "Tag des Abschlusses und Nullpunkts. Nichts Neues starten — Aufräumen, Ruhe und früher Schlaf sind ideal.",
    "30": "Tag des sanften Übergangs vor dem neuen Zyklus. Terminplan leeren, kleine Reibungen loslassen und erholen."
  },
  "aspect_dynamics": {
    "applying": "Der Einfluss nimmt zu — bestes Zeitfenster für vorausschauendes Handeln.",
    "exact": "Der Höhepunkt liegt genau heute — handeln Sie besonders bewusst.",
    "separating": "Der Höhepunkt ist überschritten, die Lage beruhigt sich — Ergebnisse sichern."
  },
  "maneuvers": {
    "edge_conjunction": {
      "title": "Volle Konzentration",
      "valence": "neutral",
      "advice": "Maximaler Fokus auf diesem Feld. Schrittweise vorgehen und nicht verzetteln."
    },
    "edge_sextile": {
      "title": "Günstige Gelegenheit",
      "valence": "positive",
      "advice": "Vorteilhaftes Fenster für Initiative. Machen Sie den ersten Schritt im Gespräch oder Projekt."
    },
    "edge_trine": {
      "title": "Leichtes Zusammenspiel",
      "valence": "positive",
      "advice": "Abläufe gelingen reibungslos. Nutzen Sie die Zeit für ruhige Abstimmung."
    },
    "edge_square": {
      "title": "Risiko von Hektik und Reibung",
      "valence": "warning",
      "advice": "Kleinere Reibungen möglich. Details prüfen, Tempo rausnehmen und scharfe Debatten meiden."
    },
    "edge_opposition": {
      "title": "Gegenpole, Balance suchen",
      "valence": "warning",
      "advice": "Grenzen wahren und Kompromiss suchen. Nicht um jeden Preis auf dem eigenen Standpunkt beharren."
    }
  },
  "actor_maneuver_matrix": {
    "actor_moon": {
      "edge_conjunction": "Die innere Wahrnehmung ist geschärft. Richten Sie den Tagesplan am realen Energiepegel aus.",
      "edge_sextile": "Alltagsabläufe laufen flexibel. Guter Moment, Termine günstig anzupassen.",
      "edge_trine": "Ausgeglichene, tragfähige Stimmung. Ruhige Familiengespräche gelingen problemlos.",
      "edge_square": "Stimmung kann schneller schwanken. Keine vorschnellen Alltagsentscheidungen, Puffer einplanen.",
      "edge_opposition": "Eigene Bedürfnisse kollidieren mit Erwartungen anderer. Grenzen ruhig benennen und Balance halten."
    },
    "actor_mercury": {
      "edge_conjunction": "Nachrichten, Anrufe und Ideen erreichen einen Höhepunkt. Wichtige Gedanken sofort notieren.",
      "edge_sextile": "Gutes Fenster für kurze Gespräche, Anträge und schnelle Kontakte.",
      "edge_trine": "Gedanken lassen sich klar formulieren. Ideal für Berichte, Lernen und Textabstimmung.",
      "edge_square": "Erhöhte Gefahr von Tippfehlern, Terminverwechslung und Unschärfen. Vor dem Senden gegenlesen.",
      "edge_opposition": "Im Dialog prallen gegensätzliche Ansichten aufeinander. Lieber nachfragen statt streiten."
    },
    "actor_venus": {
      "edge_conjunction": "Komfort, Ästhetik und herzliche Kontakte stehen vorn. Qualitätszeit für Erholung einplanen.",
      "edge_sextile": "Eine freundliche Geste schafft rasch Vertrauen und vorteilhafte Bedingungen.",
      "edge_trine": "Harmonische Zeit für kluge Käufe, Budgetabstimmung, Partnergespräche und Vertrauensaufbau.",
      "edge_square": "Mögliche Unzufriedenheit oder Impulskäufe. Größere Ausgaben auf morgen verschieben.",
      "edge_opposition": "Erwartungen Nahestehender und eigene Pläne weichen ab. Ruhig und ohne Vorwürfe vermitteln."
    },
    "actor_mars": {
      "edge_conjunction": "Starker Schub an Entschlossenheit. Energie gezielt in eine fordernde Aufgabe oder Sport lenken.",
      "edge_sextile": "Mutige Initiative bringt sichtbaren Fortschritt. Wichtige Anrufe nicht aufschieben.",
      "edge_trine": "Handlungen gelingen präzise und wirksam ohne Verkrampfung. Ideal für zügigen Abschluss.",
      "edge_square": "Erhöhtes Risiko für Härte, Eile und unnötigen Wettkampf. Vor Reaktionen durchatmen.",
      "edge_opposition": "Interessenkonflikt verlangt Klarheit ohne Aggression. Streit auf Fakten und Kriterien lenken."
    },
    "actor_jupiter": {
      "edge_conjunction": "Chancen für Wachstum und Rückhalt von Entscheidern entstehen. Große Ideen präsentieren.",
      "edge_sextile": "Ein guter Rat oder günstiger Zufall erweitert den Rahmen des aktuellen Projekts.",
      "edge_trine": "Positiver Hintergrund für Karrieregespräche, Weiterbildung und strategische Entwicklung.",
      "edge_square": "Neigung zur Selbstüberschätzung oder zu vielen Zusagen. Fristen und Budget realistisch prüfen.",
      "edge_opposition": "Eigene Ziele treffen auf äußere Regeln oder Leitungsvorgaben. Umfang mit Zahlen belegen."
    },
    "actor_saturn": {
      "edge_conjunction": "Höchste Verlässlichkeit und Disziplin sind gefragt. Systematik schlägt heute Improvisation.",
      "edge_sextile": "Guter Tag für Ordnung, Regelabstimmung und ruhige Arbeit bei Prüfungen.",
      "edge_trine": "Konsequenz und Erfahrung liefern belastbare Ergebnisse. Plan Schritt für Schritt abarbeiten.",
      "edge_square": "Strenge Fristen, Kontrollen oder Qualitätsauflagen möglich. Regeln genau einhalten.",
      "edge_opposition": "Äußerer Druck oder Kritik zeigt Schwachstellen im System. Ruhig beheben ohne Trotz."
    },
    "actor_outer": {
      "edge_conjunction": "Das äußere Umfeld verlangt rasches Umdenken bei Routinen. Flexibilität ist wichtiger als Starrheit.",
      "edge_sextile": "Ein unerwartetes Angebot oder frischer Blick zeigt einen originellen Ausweg aus der Routine.",
      "edge_trine": "Tiefere Prozessänderungen laufen organisch ab. Gute Zeit für moderne Werkzeuge.",
      "edge_square": "Plötzliche Planwechsel möglich. Reserveplan bereithalten und ruhig bleiben.",
      "edge_opposition": "Äußerer Wandel drängt zum Abschied von ineffektiven Mustern. Klaren Kopf bewahren."
    }
  },
  "lifestyle_tips": {
    "phase_peak": {
      "morning": [
        "Trinken Sie nach dem Aufwachen ein Glas Wasser und notieren Sie drei Hauptziele.",
        "Gehen Sie in der ersten Stunde zehn Minuten ans helle Tageslicht, um den Rhythmus zu festigen.",
        "Starten Sie mit kurzer Schulter- und Rückenmobilisation vor dem Blick in Arbeitsschats."
      ],
      "day": [
        "Wasser trinken und alle neunzig Minuten kurz dehnen.",
        "In fokussierten 45-Minuten-Blöcken mit fünf Minuten Augenpause arbeiten.",
        "Nach dem Mittagessen zehn Minuten spazieren, um die Konzentration wachzuhalten."
      ],
      "evening": [
        "Anspruchsvolle Aufgaben spätestens zwei Stunden vor dem Schlaf beenden.",
        "Drei Tagesergebnisse notieren und die Arbeitsliste gedanklich schließen.",
        "Deckenlicht 90 Minuten vor dem Schlaf dimmen und ruhige Lektüre wählen."
      ]
    },
    "phase_decline": {
      "morning": [
        "Ohne Hektik starten: Zimmer lüften und offene Aufgaben sortieren.",
        "In Ruhe frühstücken ohne Nachrichten oder E-Mails am Tisch.",
        "Die ersten dreißig Minuten einer klaren Aufgabe widmen, die sich leicht abschließen lässt."
      ],
      "day": [
        "Gute Zeit für Ordnung, Postfachbereinigung und ruhigen Projektabschluss.",
        "Auf Nacken- und Sitzhaltung achten und mittags sanft dehnen.",
        "Stilles Wasser oder ungesüßten warmen Tee statt weiterer Stimulanzien wählen."
      ],
      "evening": [
        "Einen ruhigen Spaziergang ohne Smartphone machen.",
        "Warm duschen und den Schreibtisch für morgen früh freiräumen.",
        "Telefon eine Stunde vor dem Schlafengehen auf lautlos stellen."
      ]
    },
    "phase_minimum": {
      "morning": [
        "Den Morgen leicht halten: warmes Wasser und ein ruhiges Frühstück geben Stabilität.",
        "Fünfzehn Minuten extra für sanftes Aufwachen ohne sofortige Nachrichten einplanen.",
        "Eine ruhige Atemübung mit langem Ausatmen zum Spannungsabbau durchführen."
      ],
      "day": [
        "Schonendes Tempo wahren. Extra-Kaffee durch Wasser oder Kräutertee ersetzen.",
        "Unnötige Calls streichen und den Augen fünfzehn Minuten Pause ohne Bildschirm gönnen.",
        "In Ruhe zu Mittag essen, fern von Arbeitschats und Videos."
      ],
      "evening": [
        "Vierzig Minuten früher schlafen gehen und Bildschirme eine Stunde vorher weglegen.",
        "Schlafzimmer lüften und das Telefon außerhalb der Reichweite laden.",
        "Vor dem Schlaf ein paar sanfte Lockerungsübungen für Schultern und unteren Rücken machen."
      ]
    },
    "phase_rise": {
      "morning": [
        "Morgenlicht, ein Glas Wasser und leichte Bewegung helfen beim sanften Einstieg.",
        "Wochenplan prüfen und eine Schlüsselaufgabe für den Vormittag wählen.",
        "Fünf Minuten Gelenkmobilisation einbauen und bequeme Kleidung wählen."
      ],
      "day": [
        "Gute Phase für Recherche, Lernen und Projektvorbereitung.",
        "Mittags kurz an die frische Luft gehen, um die Aufmerksamkeit aufzufrischen.",
        "Über den Tag verteilt Wasser trinken und den Arbeitsplatz gut beleuchten."
      ],
      "evening": [
        "Ein Abendspaziergang ordnet Gedanken und bereitet auf morgen vor.",
        "Einen kurzen Drei-Punkte-Plan für morgen skizzieren und den Arbeitstag abschließen.",
        "Abends dreißig Minuten einem ruhigen Hobby ohne Arbeitsbenachrichtigungen widmen."
      ]
    }
  },
  "day_themes": {
    "Овен": {
      "title": "Direkter Start",
      "focus": "Ein zügiger erster Schritt zählt heute mehr als überlange Vorbereitung."
    },
    "Телец": {
      "title": "Stabiles Tempo",
      "focus": "Stetige Ergebnisse bringen heute mehr als ein Sprint; bleiben Sie geerdet."
    },
    "Близнецы": {
      "title": "Informationsfluss",
      "focus": "Viele Kontakte und kurze Aufgaben; achten Sie besonders auf kleine Zusagen."
    },
    "Рак": {
      "title": "Achtsamer Fokus",
      "focus": "Ruhiges Arbeiten ohne Hektik; Familie, Zuhause und Wohlbefinden stehen vorn."
    },
    "Лев": {
      "title": "Eigener Beitrag",
      "focus": "Am besten gelingen Aufgaben, bei denen Ihre Eigenleistung klar sichtbar wird."
    },
    "Дева": {
      "title": "Präzision & Ordnung",
      "focus": "Detailprüfung, Checklisten und Routine leisten heute mehr als unnötiges Risiko."
    },
    "Весы": {
      "title": "Abstimmung",
      "focus": "Wichtige Entscheidungen hängen heute von Absprachen ab; suchen Sie faire Kompromisse."
    },
    "Скорпион": {
      "title": "Tiefe & Kontrolle",
      "focus": "Günstig für Ursachenanalyse und Ressourcensteuerung; Oberflächliches reicht nicht."
    },
    "Стрелец": {
      "title": "Erweiterung",
      "focus": "Lernen, Unterwegssein und frische Kontakte erweitern den Rahmen Ihrer Aufgabe."
    },
    "Козерог": {
      "title": "Disziplin",
      "focus": "Fristen, klare Struktur und Systemtreue zählen heute mehr als spontane Impulse."
    },
    "Водолей": {
      "title": "Frischer Ansatz",
      "focus": "Unkonventionelle Ideen und Flexibilität wirken besser als starre Schablonen."
    },
    "Рыбы": {
      "title": "Ruhiger Fokus",
      "focus": "Kreatives Nachdenken und Erholung wiegen heute schwerer als Zusatzpflichten."
    }
  },
  "phase_variants": {
    "phase_peak": [
      "Heute ist Phase maximaler Ressource: ideale Zeit für Top-Prioritäten und entschlossenes Handeln.",
      "Heute haben Sie starken Arbeitstonus: konzentrieren Sie sich auf das Wesentliche ohne Verzettelung.",
      "Heute ist die Leistungsfähigkeit hoch: schaffen Sie mehr als üblich bei klarem Blick auf Fristen."
    ],
    "phase_decline": [
      "Heute gilt ein ruhiger Rhythmus: Tempo drosseln, Ergebnisse sichern und Laufendes abschließen.",
      "Heute passt moderate Last: Begonnenes fertigzustellen bringt mehr als neue Baustellen.",
      "Heute zählt der Abschluss: Details prüfen und offene Prozesse sauber beenden."
    ],
    "phase_minimum": [
      "Heute ist Erholungsmodus: keine harten Neustarts planen, Zeit für Schlaf und Pause reservieren.",
      "Heute braucht es ein schonendes Maß: Kräfte sparen und Unnötiges aus dem Plan streichen.",
      "Heute hilft ein leichter Zeitplan: Basisroutine halten und rechtzeitig ausruhen."
    ],
    "phase_rise": [
      "Heute ist Aufbauphase: gute Zeit für Planung, Datensammlung und einen geordneten Einstieg.",
      "Heute steht Vorbereitung vorn: Fakten sammeln und sichere Basis für nächste Schritte legen.",
      "Heute steigt der Tonus allmählich: mit klarer Schrittfolge starten statt Tempo erzwingen."
    ]
  },
  "role_tone": {
    "role_agile": {
      "phase_peak": "Voller Sprint-Takt: kurze Aufgabenfolgen mit regelmäßigem Blick auf das Hauptziel.",
      "phase_decline": "Leicht erhöhtes Tempo: kurze Restpunkte klären, ohne neue Zweige aufzumachen.",
      "phase_minimum": "Nur kurze, leichte Aufgabenpakete ohne Hektik oder Zusatzdruck.",
      "phase_rise": "Bauen Sie Schwung in kurzen Etappen auf, ohne sich zu verzetteln."
    },
    "role_drive": {
      "phase_peak": "Volle Eigeninitiative: Priorität übernehmen und Entscheidungen direkt voranbringen.",
      "phase_decline": "Dosierte Initiative: einen wichtigen Schritt setzen und unnötige Debatten meiden.",
      "phase_minimum": "Behutsame Initiative: kleine, sichere Schritte ohne abrupte Belastung.",
      "phase_rise": "Die Initiative wächst stetig: mit einem klaren, machbaren ersten Schritt beginnen."
    },
    "role_diplomat": {
      "phase_peak": "Aktive Verhandlungen: Kernpunkte abstimmen und Beteiligte auf ein Ziel ausrichten.",
      "phase_decline": "Ein gezieltes Gespräch und ruhige Klärung der letzten Details.",
      "phase_minimum": "Abstimmungen kurz und sachlich halten, lange Diskussionen vertagen.",
      "phase_rise": "Der Dialog nimmt Fahrt auf: kommende Pläne frühzeitig abgleichen."
    },
    "role_heavy": {
      "phase_peak": "Systematisches Arbeiten unter Volllast: Checklisten, Standards und Fristen nutzen.",
      "phase_decline": "Geordneter Prüfblock: Unterlagen kontrollieren und bestehende Pflichten abschließen.",
      "phase_minimum": "Ruhige Ordnung im Bestehenden halten, ohne schwere neue Zusagen einzugehen.",
      "phase_rise": "Strukturierte Vorarbeit: Rahmen aufbauen und Ausgangsdaten prüfen."
    },
    "role_autonomous": {
      "phase_peak": "Tiefe Einzelarbeit an Ihrer wichtigsten Aufgabe ohne Unterbrechungen.",
      "phase_decline": "Ein ruhiger Konzentrationsblock ohne unnötige Telefonate.",
      "phase_minimum": "Ruhiger, unaufgeregter Eigenrhythmus bei minimalen äußeren Anforderungen.",
      "phase_rise": "Stille Startvorbereitung und geordnetes Sortieren eigener Ideen."
    }
  },
  "window_focus": {
    "morning": [
      "Setzen Sie eine klare Hauptpriorität für heute",
      "Sammeln Sie die Kernfakten für Ihre wichtigste Aufgabe",
      "Kalender prüfen und Überflüssiges streichen",
      "Eine kleine organisatorische Sache direkt klären"
    ],
    "day": [
      "Kernzeitblock fest für die Prioritätsaufgabe reservieren",
      "Geplante Telefonate und Abstimmungen durchführen",
      "Unterlagen, Zahlen und laufende Fristen prüfen",
      "Eine praktische Aufgabe mit aktivem Einsatz lösen"
    ],
    "evening": [
      "Tagesbilanz ziehen und wichtigste Erkenntnisse festhalten",
      "Kleine Restpunkte schließen und Kurzplan für morgen notieren",
      "Ruhige Zeit für Zuhause und nahestehende Menschen einplanen",
      "In ruhige Erholung ohne Arbeitsbildschirme wechseln"
    ]
  },
  "ui_labels": {
    "app_title": "Tagesrhythmus",
    "app_subtitle": "Lunar Rhythm Navigator",
    "lunar_day_short": "M.T.",
    "lunar_day_full": "Mondtag",
    "moon_age_unit": "T.",
    "label_moonrise": "Aufgang",
    "label_moonset": "Untergang",
    "hero_moon_aria": "Mondphase",
    "hero_illumination_title": "Mondbeleuchtung",
    "hero_trend_title": "Mondzyklus-Trend",
    "hero_alarm_title": "Mondwecker",
    "hero_alarm_aria": "Wecker ausschalten und vorlesen",
    "btn_copy_prompt_title": "Prompt für externes KI-Modell kopieren",
    "btn_copy_prompt_aria": "KI-Prompt",
    "prompt_copied_toast": "Prompt kopiert",
    "btn_speak_briefing": "Bericht vorlesen",
    "btn_stop_speech": "Sprachausgabe stoppen",
    "nav_today": "Heute",
    "nav_reminders": "Erinnerungen",
    "nav_settings": "Einstellungen",
    "label_today": "Heute",
    "btn_back_today": "Heute",
    "timeline_aria": "Mondtage-Zeitleiste",
    "timeline_has_reminder": "Erinnerung vorhanden",
    "day_note_title": "Notiz",
    "day_note_placeholder": "Erinnerung für diesen Tag hinzufügen...",
    "btn_save": "Speichern",
    "btn_save_without_note": "Ohne Notiz speichern",
    "btn_cancel": "Abbrechen",
    "btn_close": "Schließen",
    "btn_speak": "Vorlesen",
    "btn_toggle_on": "Ein",
    "btn_toggle_off": "Aus",
    "btn_delete": "Löschen",
    "btn_clear": "Leeren",
    "btn_test_voice": "Stimme testen",
    "btn_download_template": "Vorlage laden",
    "btn_upload_dict": "Wörterbuch laden",
    "btn_add_reminder": "Neu",
    "tab_by_lunar_day": "Nach Mondtag",
    "tab_by_date": "Nach Datum",
    "reminders_heading": "Mondwecker",
    "label_lunar_day_range": "Mondtag-Nummer (1–30)",
    "label_repeat_monthly": "Jeden Mondmonat wiederholen",
    "label_calendar_date": "Kalenderdatum",
    "label_reminder_text": "Notiztext",
    "placeholder_reminder_text": "Was an diesem Tag wichtig ist...",
    "label_every_month": "monatlich",
    "label_nearest": "Nächster",
    "label_select_date_preview": "Datum wählen, um Mondtag und Phase zu berechnen.",
    "label_phase_prefix": "Phase",
    "reminders_empty": "Noch keine Erinnerungen. Fügen Sie einen Mondwecker oder eine Datumsnotiz hinzu.",
    "card_calendar_kicker": "Mondkalender",
    "card_moon_sign_label": "Mondzeichen",
    "card_transition_label": "Mondtag-Wechsel um",
    "card_course_kicker": "Tageskurs",
    "card_day_of_prefix": "Tag",
    "card_day_of_sep": "von",
    "card_focus_kicker": "Fokus & Mondtag",
    "card_weekly_bg": "Wochenhintergrund",
    "card_exact_peak_badge": "exakter Höhepunkt",
    "card_moon_in_sign": "Mond im Zeichen",
    "card_sign_mood": "Zeichen-Ton",
    "card_recovery_kicker": "Modus & Erholung",
    "valence_positive": "Günstig",
    "valence_warning": "Achtung",
    "valence_neutral": "Akzent",
    "today_course_heading": "Tageskurs",
    "today_guest_heading": "Mond-Tageskurs",
    "label_personal_resource": "Ihre Ressource",
    "label_calendar_backdrop": "Kalender-Hintergrund",
    "label_sky_backdrop": "Hauptakzente",
    "day_status_favorable": "Günstig",
    "day_status_caution": "Mit Vorsicht",
    "day_status_refrain": "Besser zurückhalten",
    "slot_morning": "Morgen",
    "slot_day": "Tag",
    "slot_evening": "Abend",
    "slot_morning_title": "🌅 Morgen",
    "slot_day_title": "☀️ Tag",
    "slot_evening_title": "🌙 Abend",
    "settings_rhythm_title": "Persönlicher Rhythmus",
    "settings_rhythm_desc": "Ohne Geburtsdatum arbeitet die App als präziser Mondkalender. Geben Sie Ihr Geburtsdatum für persönliche Phasen und Aspekte ein.",
    "label_birth_date": "Geburtsdatum",
    "placeholder_birth_date": "TT.MM.JJJJ",
    "btn_pick_date": "Datum im Kalender wählen",
    "label_birth_time": "Geburtszeit",
    "title_birth_time": "Geburtszeit (optional, Standard 12:00)",
    "label_birth_lunar_age": "Mondalter bei Geburt",
    "settings_notif_title": "Meldungen & Checkpoints",
    "settings_notif_daily_desc": "Tagesberichte",
    "settings_notif_alarm_push": "Popup-Benachrichtigungen für Wecker",
    "settings_notif_alarm_loud": "Lauter Weckermodus",
    "settings_voice_title": "Vorlesestimme (Speech Synthesis)",
    "settings_voice_desc": "Die Sprache wird automatisch nach meta.lang des aktiven Wörterbuchs gewählt, oder wählen Sie eine Stimme:",
    "label_voice_auto": "Auto",
    "settings_dict_title": "Wörterbücher & Themen",
    "label_builtin_lang": "Sprache von Oberfläche & Basiswörterbuch",
    "dict_mode_default": "Basiswörterbuch",
    "dict_mode_custom": "Benutzerdefiniert",
    "label_dict_lang": "Sprache",
    "dict_ai_hint": "Sie können die JSON-Basisvorlage herunterladen und jedes KI-Modell bitten, sie in Ihre Wunschsprache zu übersetzen (z. B. Italienisch mit \"it-IT\" in meta.lang) oder im gewünschten Stil (Gartenbau, Sport, Angeln) umzuschreiben – bei strikter Beibehaltung der Schlüsselstruktur.",
    "btn_copy_raw_data": "Raw Data kopieren (JSON)",
    "raw_data_copied_toast": "Raw Data kopiert ✓",
    "msg_upload_custom_first": "Bitte laden Sie zuerst ein eigenes .json-Wörterbuch hoch.",
    "msg_dict_loaded": "Wörterbuch geladen",
    "msg_dict_error": "Dateifehler",
    "reminder_prefix_tts": "Erinnerung für den aktuellen Mondtag.",
    "reminder_prefix_solar_tts": "Erinnerung für heute.",
    "reminder_prefix_date_tts": "Erinnerung für {date}.",
    "reminder_prefix_lunar_other_tts": "Erinnerung für {lunar}.",
    "alarm_ring_title": "Wecker",
    "alarm_ring_empty": "Geplante Erinnerung",
    "btn_alarm_speak": "Vorlesen",
    "btn_alarm_snooze": "Schlummern (10 Min.)",
    "btn_alarm_dismiss": "Ausschalten",
    "harmony_bridge_minimum": "Das äußere Umfeld bringt Dynamik, doch Ihr persönlicher Takt steht auf Erholung — nutzen Sie diesen Impuls nur zum ruhigen Abschließen laufender Dinge ohne Neustarts.",
    "harmony_bridge_decline": "Das äußere Umfeld bringt Dynamik, doch Ihr persönlicher Takt geht in einen ruhigen Abstieg — lenken Sie den Schwung auf den Abschluss begonnener Aufgaben und Ordnung.",
    "ai_forecast_title": "Astrologische Tagesprognose",
    "settings_location_title": "Beobachter-Koordinaten",
    "settings_location_desc": "Standardmäßig werden die Koordinaten ohne GPS aus Ihrer Zeitzone abgeleitet. Geben Sie Breiten- und Längengrad manuell für exakten Mondauf- und -untergang ein.",
    "label_observer_lat": "Breitengrad",
    "placeholder_observer_lat": "Breitengrad",
    "label_observer_lon": "Längengrad",
    "placeholder_observer_lon": "Längengrad",
    "location_status_auto": "Aktiv: Auto",
    "location_status_manual": "Aktiv: Manuell",
    "location_status_incomplete": "Bitte beide Werte eingeben: Breite (−90…90) und Länge (−180…180).",
    "btn_import_reminders": "Laden",
    "btn_export_reminders": "Speichern",
    "msg_reminders_export_empty": "Die Erinnerungsliste ist leer — nichts zu speichern.",
    "msg_reminders_exported": "In Downloads gespeichert",
    "msg_reminders_exported_docs": "In Dokumente gespeichert",
    "msg_reminders_exported_shared": "Datei geteilt",
    "msg_reminders_export_cancelled": "Speichern abgebrochen",
    "msg_reminders_export_clipboard": "Kein Speicherzugriff — .ics-Text in die Zwischenablage kopiert.",
    "msg_reminders_exported_external": "Im App-Ordner gespeichert (Files)",
    "reminders_backup_toggle": "Text-Backup / .ics einfügen",
    "reminders_backup_title": "Backup (.ics / .json)",
    "reminders_backup_placeholder": "Exportiertes .ics erscheint hier, oder .ics / .json-Text zum Wiederherstellen einfügen...",
    "btn_copy_backup": "Kopieren",
    "btn_import_from_text": "Aus Text laden",
    "msg_backup_copied": ".ics-Text in Zwischenablage kopiert",
    "msg_reminders_imported": "Erinnerungen hinzugefügt",
    "msg_reminders_skipped_dups": "Duplikate übersprungen",
    "msg_reminders_none_added": "Keine neuen Erinnerungen gefunden (bereits vorhanden).",
    "msg_reminders_import_empty": "Keine gültigen Erinnerungen in der Datei gefunden (.ics / .json).",
    "msg_reminders_import_error": "Dateiimport-Fehler",
    "hero_personal_trend_title": "Persönlicher Rhythmusvektor",
    "settings_appearance_title": "Erscheinungsbild",
    "label_theme": "Design",
    "theme_dark": "Dunkel",
    "theme_light": "Hell",
    "label_font_size": "Schriftgröße",
    "font_size_normal": "Normal",
    "font_size_large": "Größer",
    "font_size_xlarge": "Sehr groß",
    "label_phase_colors": "Farbanzeige Kalender & Kopfzeile",
    "phase_colors_on": "Ein",
    "phase_colors_off": "Aus",
    "settings_help_title": "Hilfe & Theorie",
    "settings_help_desc": "Interaktiver Leitfaden: Mondbahn und Phasen, Auf- und Untergang, Mondtag-Versatz, persönlicher Rhythmus und wissenschaftlicher Hinweis.",
    "btn_open_help": "Hilfe öffnen",
    "solar_day_unit": "Std.",
    "solar_day_short": "Tag",
    "solar_night_short": "Nacht",
    "solar_polar_day_label": "Polartag",
    "solar_polar_night_short": "Polarnacht",
    "solar_transit_label": "Süd",
    "hero_sun_aria": "Sonnenmodus: tippen zum Wechseln zum Mond",
    "hero_toggle_to_solar_title": "Tippen für Sonnenmodus",
    "hero_solar_share_title": "Tageslichtanteil und Sonnenhöhe",
    "solar_trend_growing": "Tageslicht nimmt zu",
    "solar_trend_shrinking": "Tageslicht nimmt ab",
    "solar_trend_solstice_max": "Tageslicht-Maximum",
    "solar_trend_solstice_min": "Tageslicht-Minimum",
    "settings_support_title": "Projekt & Unterstützung",
    "settings_support_desc": "Der Quellcode ist auf GitHub verfügbar. Wenn Ihnen die App im Alltag hilft, können Sie die Weiterentwicklung unterstützen.",
    "btn_github_repo": "GitHub-Repository",
    "support_donate_label": "Projekt unterstützen",
    "support_copied_toast": "Kopiert ✓",
    "timeline_view_line": "Leiste",
    "timeline_view_grid": "Raster",
    "label_lunar_time_slider": "Zeit im Mondtag",
    "label_lunar_time_slider_day": "Zeit im {day}. Mondtag",
    "label_calendar_time": "Weckzeit",
    "label_reminder_color": "Farbmarkierung",
    "btn_edit": "Bearbeiten",
    "btn_repeat_toggle": "Jeden Mondmonat wiederholen",
    "color_none": "Ohne Farbe",
    "color_gold": "Gold",
    "color_green": "Grün",
    "color_blue": "Blau",
    "color_rose": "Rosa",
    "color_purple": "Violett",
    "sort_by_date": "Nach Datum",
    "sort_by_phase": "Nach Phase",
    "sort_by_color": "Nach Farbe",
    "phase_group_new": "Neumond",
    "phase_group_waxing": "Zunehmender Mond",
    "phase_group_full": "Vollmond",
    "phase_group_waning": "Abnehmender Mond",
    "phase_group_solar_morning": "Morgen · Aufgang",
    "phase_group_solar_noon": "Mittag · Kulmination",
    "phase_group_solar_evening": "Abend · Untergang",
    "phase_group_solar_night": "Nacht & Dämmerung",
    "phase_group_solar_year_rise": "Aufbau (0°–90°)",
    "phase_group_solar_year_peak": "Gipfel (90°–180°)",
    "phase_group_solar_year_decline": "Rückgang (180°–270°)",
    "phase_group_solar_year_minimum": "Minimum (270°–360°)",
    "phase_group_date": "Kalenderdatum",
    "date_group_undated": "Ohne Datum",
    "btn_add_dict": "Wörterbuch hinzufügen",
    "dict_role_primary": "Haupt",
    "dict_role_addon": "Tab",
    "dict_scope_personal": "Persönlich (Geburtsdatum)",
    "dict_scope_general": "Allgemein",
    "dict_enabled_on": "Ein",
    "dict_enabled_off": "Aus",
    "btn_remove_dict": "Entfernen",
    "dict_library_empty": "Noch keine zusätzlichen Wörterbücher.",
    "solar_vernal_equinox": "Frühlings-Tagundnachtgleiche",
    "solar_summer_solstice": "Sommersonnenwende",
    "solar_autumnal_equinox": "Herbst-Tagundnachtgleiche",
    "solar_winter_solstice": "Wintersonnenwende",
    "solar_days_since_event": "T. seit",
    "btn_back_today_title": "Zurück zu heute",
    "btn_export_bundle": "Paket exportieren",
    "msg_bundle_exported_dir": "Paket im Ordner gespeichert",
    "msg_bundle_exported_files": "Paket exportiert (4 Dateien)",
    "msg_bundle_aborted": "Paket-Export abgebrochen.",
    "tab_mode_moon": "Mond",
    "tab_mode_sun": "Sonne",
    "tab_mode_date": "Datum",
    "tab_solar_daily": "Tagesphasen",
    "tab_solar_year": "Eklipt. Länge",
    "label_solar_daily_slider": "Sonnentagesphase",
    "label_solar_repeat_daily": "Täglich wiederholen",
    "label_solar_lon_slider": "Ekliptikale Sonnenlänge",
    "label_solar_repeat_yearly": "Jedes Sonnenjahr wiederholen",
    "label_solar_year_time": "Weckzeit",
    "badge_repeat_daily": "Täglich",
    "badge_repeat_yearly": "Jährlich",
    "hero_solar_personal_trend_title": "Persönlicher Sonnenrhythmus (Solar)",
    "solar_slot_signal_prefix": "Signal",
    "solar_slot_unavailable_white_night": "Weiße Nächte: Diese Phase tritt heute auf Ihrer Breite nicht ein.",
    "solar_slot_unavailable_polar_night": "Polarwinter: Die Sonne erreicht diese Höhe nicht.",
    "solar_slot_next_available": "Nächstes Datum",
    "solar_slot_astro_night_title": "1. Astronomische Nacht",
    "solar_slot_astro_night_desc": "Völlige Dunkelheit: ideal für Sternbeobachtung und Tiefschlaf.",
    "solar_slot_astro_twilight_title": "2. Astronomische Dämmerung",
    "solar_slot_astro_twilight_desc": "Morgenfenster: schwacher Lichtschein am Horizont.",
    "solar_slot_nautical_twilight_title": "3. Nautische Dämmerung",
    "solar_slot_nautical_twilight_desc": "Morgenfenster: Umrisse erkennbar, helle Sterne noch sichtbar.",
    "solar_slot_blue_hour_morning_title": "4. Blaue Stunde (Morgen)",
    "solar_slot_blue_hour_morning_desc": "Bürgerliche Dämmerung: tiefblauer Himmel vor Sonnenaufgang.",
    "solar_slot_sunrise_title": "5. Sonnenaufgang",
    "solar_slot_sunrise_desc": "Erscheinen des oberen Sonnenrands am Horizont.",
    "solar_slot_golden_hour_morning_title": "6. Goldene Stunde (Morgen)",
    "solar_slot_golden_hour_morning_desc": "Weiches warmes Licht: optimal für Cortisol und zirkadiane Taktung.",
    "solar_slot_solar_noon_title": "7. Sonnenmittag",
    "solar_slot_solar_noon_desc": "Maximale Sonnenhöhe des Tages (ein 90°-Zenit tritt nur in den Tropen auf).",
    "solar_slot_golden_hour_evening_title": "8. Goldene Stunde (Abend)",
    "solar_slot_golden_hour_evening_desc": "Warmes Abendlicht kurz vor Sonnenuntergang.",
    "solar_slot_sunset_title": "9. Sonnenuntergang",
    "solar_slot_sunset_desc": "Verschwinden der Sonnenscheibe unter dem Horizont.",
    "solar_slot_blue_hour_evening_title": "10. Blaue Stunde & Dämmerung (Abend)",
    "solar_slot_blue_hour_evening_desc": "Übergang zur Nacht: Signal für weniger Licht und Melatonin.",
    "solar_wheel_vernal_equinox": "Frühlings-Tagundnachtgleiche",
    "solar_wheel_beltane": "Beltane",
    "solar_wheel_summer_solstice": "Sommersonnenwende",
    "solar_wheel_lughnasadh": "Lughnasadh",
    "solar_wheel_autumnal_equinox": "Herbst-Tagundnachtgleiche",
    "solar_wheel_samhain": "Samhain",
    "solar_wheel_winter_solstice": "Wintersonnenwende",
    "solar_wheel_imbolc": "Imbolc",
    "solar_season_rise": "Aufbau / Frühlingswachstum",
    "solar_season_peak": "Gipfel / Sommerhöhepunkt",
    "solar_season_decline": "Rückgang / Herbsternte",
    "solar_season_minimum": "Minimum / Winterruhe",
    "solar_personal_rise_short": "Aufb",
    "solar_personal_peak_short": "Gipf",
    "solar_personal_decline_short": "Rück",
    "solar_personal_min_short": "Min",
    "solar_personal_rise_full": "Persönlicher Aufbau",
    "solar_personal_peak_full": "Persönlicher Gipfel",
    "solar_personal_decline_full": "Persönlicher Rückgang",
    "solar_personal_min_full": "Persönliches Minimum",
    "solar_equinox_day_tpl": "Tag {day}",
    "solar_sector_day_tpl": "Tag {day} von {total}",
    "solar_personal_phase_rise_line": "Aufbau (+{deg}°) / Initiative",
    "solar_personal_phase_peak_line": "Gipfel (+{deg}°) / Umsetzung",
    "solar_personal_phase_decline_line": "Rückgang (+{deg}°) / Optimierung",
    "solar_personal_phase_min_line": "Minimum (+{deg}°) / Erholung",
    "solar_year_need_birth": "Geburtsdatum in Einstellungen angeben, um Solar-Marken zu sehen.",
    "speedometer_minimum": "Minimum",
    "speedometer_rise": "Aufbau",
    "speedometer_peak": "Gipfel",
    "speedometer_decline": "Rückgang",
    "horizon_rise_short": "Aufg.",
    "horizon_culm_short": "Süd",
    "horizon_set_short": "Unterg.",
    "light_dir_up": "steigend",
    "light_dir_down": "fallend",
    "light_alarm_default_title": "Licht ({body}) · {time}",
    "light_alarm_added": "Lichtwecker für {time} ({alt})",
    "light_alarm_removed": "Lichtwecker entfernt",
    "light_alarm_sun_meta": "Sonnenlicht · {alt} ({dir})",
    "light_alarm_moon_meta": "Mondlicht · {alt} ({dir})",
    "light_bar_title": "24h-Helligkeit: Leiste antippen für Lichtwecker, Marker antippen zum Löschen",
    "reminders_filter_lunar": "Mond",
    "reminders_filter_solar": "Sonne",
    "reminders_filter_date": "Datum",
    "reminders_empty_lunar": "Noch keine Mondwecker. Tippen Sie auf «+ Hinzufügen».",
    "reminders_empty_solar": "Noch keine Sonnen- oder Lichtwecker. Tippen Sie auf «+ Hinzufügen» oder auf die Lichtleiste.",
    "reminders_empty_date": "Noch keine Erinnerungen. Fügen Sie einen Wecker oder eine Datumsnotiz hinzu.",
    "solar_noon_alt_prefix": "max.",
    "hero_no_moonrise": "kein Aufgang",
    "hero_no_moonset": "kein Untergang",
    "label_checkpoint_auto_solar": "Nach Sonne",
    "label_checkpoint_auto_solar_sunrise": "Sonnenaufgang · «Nach Sonne» deaktivieren für manuelle Zeit",
    "label_checkpoint_auto_solar_noon": "Sonnenmittag · «Nach Sonne» deaktivieren für manuelle Zeit",
    "label_checkpoint_auto_solar_sunset": "Sonnenuntergang · «Nach Sonne» deaktivieren für manuelle Zeit",
    "lunar_day_new_moon": "Neumond",
    "lunar_day_full_moon": "Vollmond",
    "phase_day_short_unit": "Tag"
  },
  "help": {
    "page_title": "Dynamisches Handbuch · Lunar Rhythm Navigator",
    "back_btn": "← Zurück zur App",
    "footer_lead": "Anschauliche Himmelsmechanik: Die Tabs oben zeigen die reale Bewegung von Mond und Sonne am Himmel und relativ zu Ihrem Horizont.",
    "guest_mode": "Gastmodus",
    "coords_manual": "Koord.",
    "coords_auto": "Auto-Zeitzone",
    "tab_orbital": "Umlaufbahn & Phasen",
    "tab_horizon": "Auf- & Untergang",
    "tab_days": "Mondtage",
    "tab_personal": "Persönlicher Rhythmus",
    "tab_profiles": "Rhythmus-Profile",
    "tab_science": "Wissenschaft",
    "orbital_title": "Geometrie des Systems",
    "orbital_desc": "Die Sonne steht links fest, die Erde im Zentrum. Der Mond kreist gegen den Uhrzeigersinn. Elongation ist der Winkel zwischen den Richtungen zu Sonne und Mond.",
    "label_illum": "Beleuchtung:",
    "label_trend": "Trend:",
    "trend_waxing": "↗ zunehmend",
    "trend_waning": "↘ abnehmend",
    "trend_extremum": "Extremum",
    "label_elongation": "Elongation (Winkel)",
    "btn_play": "▶ Zyklus animieren",
    "btn_pause": "⏸ Pause",
    "btn_today": "Heute",
    "phase_sky_new_moon": "Nahe der Sonne, unsichtbar",
    "phase_sky_waxing_crescent": "Abends im Westen",
    "phase_sky_first_quarter": "Aufgang mittags, Untergang mitternachts",
    "phase_sky_waxing_gibbous": "Nachmittags und fast die ganze Nacht",
    "phase_sky_full_moon": "Aufgang bei Sonnenuntergang, Untergang bei Sonnenaufgang",
    "phase_sky_waning_gibbous": "Nachts und morgens im Westen",
    "phase_sky_last_quarter": "Aufgang mitternachts, Untergang mittags",
    "phase_sky_waning_crescent": "Morgens im Osten",
    "canvas_sun": "SONNE",
    "canvas_earth": "ERDE",
    "canvas_moon": "Mond",
    "horizon_title": "Blick von der Erde für Ihre Koordinaten",
    "horizon_desc": "Verschieben Sie die Tageszeit, um zu sehen, wie der Mond im Osten (links) aufgeht, über Süden zieht und im Westen (rechts) untergeht. Die Bögen folgen der realen Geometrie für die Breite des Beobachters.",
    "label_time_of_day": "Tageszeit",
    "label_phase_angle": "Phase (Elongation)",
    "horizon_today_prefix": "Heute",
    "horizon_rise_word": "Aufgang",
    "horizon_set_word": "Untergang",
    "horizon_tip": "Der Mond geht jeden Tag auf und unter, jedoch zu wechselnden Zeiten. Bei 0° (Neumond) geht er mit der Sonne auf und bleibt unsichtbar. Bei 180° (Vollmond) geht er bei Sonnenuntergang auf.",
    "canvas_east": "OSTEN",
    "canvas_west": "WESTEN",
    "canvas_moon_below": "Mond unter dem Horizont",
    "days_title": "Kalendertag vs. Mondtag",
    "days_desc": "Im Mittel geht der Mond etwa 50 Minuten später auf, doch die Verschiebung ist nicht konstant: sie reicht von wenigen Minuten bis anderthalb Stunden. Lunartage (Mondaufgang bis Mondaufgang) decken sich deshalb nicht mit Kalendertagen (Mitternacht bis Mitternacht). Der 1. Lunartag beginnt beim Neumond und endet beim ersten Mondaufgang, ist also kurz.",
    "label_cycle_day": "Zyklustag (ab Neumond)",
    "days_hint": "Balken = Lunartag von Mondaufgang zu Mondaufgang, Punkt = Mondaufgang, Raute = Neumond. Die Kalenderachse unten zeigt, in welchen Kalendertagen gar kein Mondaufgang liegt oder gleich zwei. Die Länge eines Lunartags schwankt zwischen 23 und 26 Stunden, deshalb ist auch die Verschiebung des Mondaufgangs nicht konstant.",
    "canvas_day_prefix": "Tag",
    "canvas_rise_prefix": "Aufg. ~",
    "personal_title": "Zwei Bezugspunkte",
    "personal_desc": "Der Mond am Himmel ist für alle gleich, doch Ihr Geburtsdatum setzt eine persönliche Verschiebung im 29,5-Tage-Zyklus. Unten sehen Sie Ihre Kurve und die Gegenphase.",
    "personal_profile_prefix": "Dein Profil",
    "personal_demo_note": "Gastmodus (kein Geburtsdatum — Demo-Wert 5.0 T.)",
    "label_current_cycle_day": "Aktueller Zyklustag",
    "label_user_a_birth": "Du (Mondalter bei Geburt)",
    "label_user_a_demo": "Nutzer A (Mondalter bei Geburt)",
    "label_user_b_anti": "Nutzer B (Gegenphase)",
    "canvas_user_a_short": "A",
    "canvas_user_b_short": "B",
    "canvas_cycle_days": "Zyklustage",
    "profiles_title": "4 Basis-Rhythmusprofile",
    "profiles_desc": "Anhand des Mondalters bei der Geburt ordnet die Engine eines von vier Basisprofilen zu:",
    "your_profile_badge": "Dein Profil",
    "profile_range_async": "≤ 3,7 oder ≥ 25,8 T. (Neumond)",
    "profile_range_waxing": "3,7–11,1 T. (Zunehmender Mond)",
    "profile_range_sync": "11,1–18,5 T. (Vollmond)",
    "profile_range_waning": "> 18,5 T. (Abnehmender Mond)",
    "modes_title": "Fünf angewandte Tagesmodi",
    "modes_desc": "Für die tägliche Kommunikations- und Arbeitsdynamik bewertet das Modell Transitaspekte in fünf Praxismodi:",
    "modes_decay_note": "Eine 2-Tage-Abklinghistorie mit Wiederholungsstrafe verhindert, dass Hinweise tagelang auf demselben Modus stehen bleiben.",
    "colors_title": "Phasenfarben & Tagesnuancen",
    "colors_desc": "Die Farbe im Kalender und in der Kopfzeile bleibt stets in der Farbfamilie Ihrer aktuellen Phase, die Nuance zeigt den Tagescharakter:",
    "colors_base_lead": "Hauptfarbe (Grundton).",
    "colors_base_text": "Zeigt die Zyklusphase selbst: Rot — Minimum, Gelb — Aufbau, Grün — Gipfel, Blau — Rückgang.",
    "colors_bright_lead": "Satter (heller) Farbton.",
    "colors_bright_text": "Unterstützender Tag innerhalb der Phase: harmonische Aspekte und aktive Mondtage stärken die Kraft.",
    "colors_soft_lead": "Dunkler (gedeckter) Farbton.",
    "colors_soft_text": "Zurückhaltender Tag in derselben Phase: gespannter Hintergrund, Phasenstart oder ruhigere Mondtage raten zu Augenmaß.",
    "practice_title": "Praktische Arbeit mit dieser App",
    "practice_step1_title": "1. Himmelsphase und persönlichen Zyklus trennen",
    "practice_step1_body": "Nutzen Sie die echte Mondphase für den Schlafschutz: 3–5 Nächte vor Vollmond abends Licht dimmen und späten Koffein- sowie Bildschirmkonsum begrenzen. Nutzen Sie Ihre persönliche Phase (Anlauf → Peak → Abstieg → Minimum) für Aufgaben: Starts auf Anlauf und Peak, Routine und Abschlüsse auf Abstieg, Erholung auf Minimum.",
    "practice_step2_title": "2. Mondtage nach Tagesfenstern lesen",
    "practice_step2_body": "Verlassen Sie sich nicht blind auf eine Tagesnummer — prüfen Sie die Übergangszeit (Mondaufgang) und welches Zeitfenster (09:00, 14:00, 20:00) betroffen ist. Standardmäßig werden Koordinaten ohne GPS aus Ihrer Zeitzone geschätzt; exakte Werte lassen sich in den Einstellungen eintragen.",
    "practice_step3_title": "3. Modell 1–2 Monate kalibrieren",
    "practice_step3_body": "Die App liefert eine strukturierte Rhythmus-Hypothese, kein starres Naturgesetz. Notieren Sie über ein bis zwei Mondmonate Tage hoher Klarheit, Müdigkeit und Schlafqualität, um die Treffsicherheit für Ihren Alltag zu prüfen.",
    "science_ok_badge": "Durch Studien belegt",
    "science_light_title": "Nachtlicht und zirkadiane Rhythmen",
    "science_light_intro": "Vor dem elektrischen Licht war Mondlicht die einzige helle nächtliche Lichtquelle. Die Physiologie reagiert direkt auf Licht:",
    "science_light_p1": "3–5 Nächte vor Vollmond leuchtet der helle Mond früh abends und verschiebt das Einschlafen nach hinten.",
    "science_light_p2": "Studien zeigen im Schnitt 20–25 Minuten weniger Schlaf und geringeren Tiefschlafanteil (in Städten oft durch Kunstlicht und Bildschirme überdeckt).",
    "science_light_sources": "Quellen: Casiraghi et al., Science Advances (2021); Cajochen et al., Current Biology (2013).",
    "science_myth_badge": "Verbreiteter Mythos",
    "science_gravity_title": "Gravitation und «Körpergezeiten»",
    "science_gravity_p1": "Ozeangezeiten entstehen nur durch die planetare Ausdehnung großer Wassermassen.",
    "science_gravity_p2": "Im Maßstab eines menschlichen Körpers ist der Gezeitengradient des Mondes winzig — schwächer als die Anziehung eines nahen Gebäudes oder Autos.",
    "science_gravity_conclusion": "Fazit: Der physische Faktor ist Nachtlicht und Schlafrhythmus, nicht «Wasseranziehung».",
    "science_disclaimer_title": "Ehrlicher Hinweis zum Geburtsdatum",
    "science_disclaimer_body": "In der modernen Biologie gibt es keinen Beleg dafür, dass die Mondphase bei der Geburt Hormon- oder Energiezyklen Erwachsener programmiert. Hier dient das Geburtsdatum als praktischer Taktanker im 29,5-Tage-Plan, nicht als physikalisches Gesetz.",
    "canvas_south": "SÜD",
    "canvas_moon_hidden": "Mond (unsichtbar)",
    "canvas_culmination_prefix": "Süd ~",
    "canvas_set_prefix": "Unterg. ~",
    "canvas_timeline_24h": "Über Horizont (24 Std.)",
    "label_earth_view": "Erdansicht",
    "canvas_rise_exact_prefix": "Aufg. ",
    "canvas_culmination_exact_prefix": "Süd ",
    "canvas_set_exact_prefix": "Unterg. ",
    "canvas_sun_below": "Sonne unter Horizont",
    "horizon_live_mode": "Live (heute)",
    "horizon_model_mode": "Modell ~",
    "horizon_sun_label": "Sonne",
    "horizon_date_label": "Beobachtungsdatum",
    "horizon_fact_label": "Fakt",
    "horizon_next_event_label": "Nächstes Ereignis",
    "horizon_after_label": "in",
    "horizon_before_label": "vor",
    "horizon_no_more_events": "heute keine weiteren Ereignisse",
    "horizon_transit_word": "Kulmination",
    "horizon_below": "unter dem Horizont",
    "horizon_behind": "hinter uns (Norden)",
    "horizon_elong_word": "Elongation",
    "horizon_drift_title": "Tägliche Verschiebung des Mondaufgangs, Min/Tag",
    "horizon_phase_hint": "Der Phasenregler wählt das nächstgelegene Datum mit dieser Elongation: Der Himmel wird immer nach echten Daten gezeigt, ein gemitteltes Modell gibt es hier nicht.",
    "horizon_drift_tomorrow": "Morgen",
    "horizon_drift_avg": "Mittel",
    "horizon_drift_range": "Spanne",
    "horizon_drift_unit": "Min/Tag",
    "horizon_lunar_link_label": "Lunartag",
    "horizon_lunar_link_note": "Ein Lunartag endet beim nächsten Mondaufgang.",
    "coord_north": "N",
    "coord_east": "O",
    "dur_h": "Std",
    "dur_m": "Min",
    "days_summary_label": "Lunartag",
    "days_from_label": "von",
    "days_to_label": "bis",
    "days_duration_label": "Dauer",
    "days_step_label": "Verschiebung pro Tag",
    "days_today_prefix": "Heute",
    "days_today_is_selected": "Dieser Tag ist oben dargestellt.",
    "days_today_other": "Schieben Sie den Regler darauf.",
    "days_explain_label": "Verschiebung pro Tag in diesem Zyklus",
    "days_explain_avg": "im Mittel",
    "days_explain_cause": "Der Mond umkreist die Erde ungleichförmig (am Perigäum schneller), und seine Deklination ändert sich ungleichförmig: an den Stillständen bleibt der Mondaufgang fast stehen und springt dann anderthalb Stunden vor.",
    "days_no_rise": "kein Aufgang",
    "days_two_rises": "2 Aufgänge",
    "days_today": "heute",
    "days_legend": "Balken = Lunartag, Punkt = Mondaufgang, Raute = Neumond",
    "days_day_word": "Tag",
    "horizon_later_than": "nach der Sonne",
    "horizon_earlier_than": "vor der Sonne",
    "horizon_tomorrow_word": "morgen",
    "days_new_moon": "Neumond",
    "horizon_twilight_label": "Dämmerung (Sonne unter −6°)",
    "horizon_next_rise": "Nächster Mondaufgang:",
    "canvas_you": "Sie",
    "horizon_col_rise": "Aufgang",
    "horizon_col_culm": "Kulmination",
    "horizon_col_set": "Untergang",
    "horizon_summary_card_title": "Übersicht für das gewählte Datum",
    "horizon_next_card_title": "Nächstes Ereignis",
    "horizon_lunar_card_title": "Bezug zum Lunartag",
    "horizon_tip_card_title": "Vergleich von Sonne und Mond",
    "horizon_drift_tomorrow_label": "Morgen",
    "horizon_drift_avg_label": "7-Tage-Mittel",
    "horizon_drift_range_label": "Spanne",
    "days_selected_card_title": "Ausgewählter Lunartag",
    "days_today_card_title": "Aktueller Lunartag",
    "days_explain_card_title": "Warum die Verschiebung im Zyklus schwankt",
    "days_selected_badge": "Im Diagramm",
    "phase_short_new_moon": "neumond",
    "phase_short_waxing_crescent": "zunehmende sichel",
    "phase_short_first_quarter": "erstes viertel",
    "phase_short_waxing_gibbous": "zunehmend",
    "phase_short_full_moon": "vollmond",
    "phase_short_waning_gibbous": "abnehmend",
    "phase_short_last_quarter": "letztes viertel",
    "phase_short_waning_crescent": "abnehmende sichel",
    "horizon_diff_prefix": "",
    "days_legend_bar": "Lunartag",
    "days_legend_rise": "Aufgang",
    "days_selected_heading_tpl": "Ausgewählter {day}. Lunartag",
    "days_today_heading_tpl": "Heute: {day}. Lunartag",
    "tab_sun": "Sonne",
    "sun_live_title": "Aktuelle Sonnenposition",
    "sun_live_lon": "Sonnenlänge (λ☉)",
    "sun_live_season": "Astronomische Phase",
    "sun_live_solar_return": "Persönliches Solar",
    "sun_live_solar_delta": "ab Geburts-Sonne",
    "sun_daily_title": "10 tägliche Sonnenphasen (nach Höhe h)",
    "sun_daily_desc": "Berechnet nach der geometrischen Höhe des Sonnenzentrums (Auf-/Untergang nutzen 0° Oberrand mit Refraktion). Außerhalb der Tropen heißt das Tagesmaximum Sonnenmittag (Kulmination), nicht Zenit.",
    "sun_daily_1": "1. Astronomische Nacht (h < −18°) — volle Dunkelheit für Sterne und Tiefschlaf.",
    "sun_daily_2": "2. Astronomische Dämmerung (−18° … −12°) — schwacher Schimmer am Horizont.",
    "sun_daily_3": "3. Nautische Dämmerung (−12° … −6°) — Umrisse erkennbar, helle Sterne sichtbar.",
    "sun_daily_4": "4. Blaue Stunde / Bürgerliche Dämmerung (−6° … −4°) — tiefblauer Himmel vor Sonnenaufgang.",
    "sun_daily_5": "5. Sonnenaufgang (0°) — Erscheinen des oberen Sonnenrands.",
    "sun_daily_6": "6. Goldene Morgenstunde (0° … +6°) — warmes Licht für morgendliches Cortisol.",
    "sun_daily_7": "7. Sonnenmittag / Kulmination — maximale Sonnenhöhe des Tages.",
    "sun_daily_8": "8. Goldene Abendstunde (+6° … 0°) — weiches Abendlicht vor Untergang.",
    "sun_daily_9": "9. Sonnenuntergang (0°) — Untergang unter dem Horizont.",
    "sun_daily_10": "10. Abendliche blaue Stunde & Dämmerung (0° … −6°) — Übergang zur Nacht und Melatonin.",
    "sun_seasons_title": "Klassische 4-Phasen-Teilung (λ☉)",
    "sun_season_1": "Phase 1: Aufbau / Frühling (0°–90°, Tagundnachtgleiche ~20. März). Rasch längere Tage und Wachstum.",
    "sun_season_2": "Phase 2: Gipfel / Sommer (90°–180°, Sonnenwende ~21. Juni). Längste Tage und maximale Sonnenenergie.",
    "sun_season_3": "Phase 3: Rückgang / Herbst (180°–270°, Tagundnachtgleiche ~22.–23. Sept.). Kürzere Tage, Ernte und Konsolidierung.",
    "sun_season_4": "Phase 4: Minimum / Winter (270°–360°, Sonnenwende ~21.–22. Dez.). Kürzeste Tage; Ruhe und Regeneration.",
    "sun_wheel_title": "8-Phasen-Jahresrad",
    "sun_wheel_desc": "Zwischenpunkte alle 45° (~45 Tage): 315° Imbolc (Feb), 45° Beltane (Mai), 135° Lughnasadh (Aug) und 225° Samhain (Nov).",
    "sun_solar_return_title": "Persönlicher 4-Phasen-Solarzyklus (Solar Return)",
    "sun_solar_return_desc": "Mit Geburtsdatum zählt das Jahr ab Ihrer Geburts-Sonnenposition — genau das zeigt die Anzeige oben rechts im Sonnenmodus:",
    "sun_sr_1": "Persönlicher Aufbau (0°–90°, Monate 0–3): Neustarts und hohe Initiative.",
    "sun_sr_2": "Persönlicher Gipfel (90°–180°, Monate 3–6): maximale Umsetzung.",
    "sun_sr_3": "Persönlicher Rückgang (180°–270°, Monate 6–9): Optimierung und Auswertung.",
    "sun_sr_4": "Persönliches Minimum (270°–360°, Monate 9–12): Abschluss und Erholung.",
    "natal_profile_note_tpl": "Ihre Daten: {birth} · Geburts-Mondalter: {age} T.",
    "sun_today_window": "Heute",
    "sun_now_badge": "Jetzt",
    "sun_altitude_now": "Sonnenhöhe",
    "sun_sr_guest_title": "Persönliches Solar nicht eingerichtet",
    "sun_sr_guest_body": "Geben Sie Ihr Geburtsdatum in den App-Einstellungen ein, um Ihren persönlichen Jahreszyklus zu sehen.",
    "sun_sr_dynamic_tpl": "Ihre Geburts-Sonne: {natalDeg}° (nächste Wiederkehr ~{nextDate}). Aktuell: {phase} ({deltaDeg}°).",
    "personal_guide": {
      "synergy_title": "Gesamtsinn",
      "guest_age_hint": "Geben Sie in den Einstellungen Ihr Geburtsdatum ein, um die zweite Ebene — Ihren Altersfokus und das Zusammenspiel — freizuschalten.",
      "profiles": {
        "profile_async": {
          "title": "Introvertierter Rhythmus",
          "intro": "Eine Art, den Tag zu gestalten und Kraft von innen heraus zu regenerieren statt im äußeren Trubel.",
          "bullets": [
            {
              "lead": "Ruhiges Tempo.",
              "text": "Verzicht auf künstliche Hektik, ständiges Multitasking und unaufhörliche Ergebnisjagd."
            },
            {
              "lead": "Energieschutz.",
              "text": "Bewusstes Reduzieren unnötiger Sozialkontakte, leerer Meetings und von Informationsrauschen."
            },
            {
              "lead": "Tiefe statt Breite.",
              "text": "Vorzug für ungestörte, fokussierte Arbeit und echte Gespräche statt oberflächlichem Smalltalk."
            }
          ]
        },
        "profile_waxing": {
          "title": "Aufbau-Rhythmus",
          "intro": "Schrittweise Schwung holen: erst ein stabiles Fundament legen und dann gezielt in die volle Belastung gehen.",
          "bullets": [
            {
              "lead": "Sanfter Start.",
              "text": "Vorhaben gelingen besser ohne abrupte Sprünge, indem Ideen Schritt für Schritt praktisch geprüft werden."
            },
            {
              "lead": "Wachsende Kraft.",
              "text": "Die Leistung steigt verlässlich, wenn neue Aufgaben erst dazukommen, sobald Begonnenes trägt."
            },
            {
              "lead": "Stärke in der Vorarbeit.",
              "text": "Fakten sammeln, Abläufe vorbereiten und frühe Entwürfe wirken nachhaltiger als spontane Hauruck-Aktionen."
            }
          ]
        },
        "profile_sync": {
          "title": "Extrovertierter Rhythmus",
          "intro": "Im Gleichschritt mit äußerer Dynamik handeln: Impulse der Umgebung aufnehmen und in sichtbare Schritte umsetzen.",
          "bullets": [
            {
              "lead": "Austausch als Motor.",
              "text": "Teamarbeit, lebendige Gespräche und gemeinsame Ziele laden schneller auf als lange Isolation."
            },
            {
              "lead": "Hochphasen nutzen.",
              "text": "Wichtige Verhandlungen, Starts und klare Entscheidungen laufen am leichtesten bei hohem Gesamt-Schwung."
            },
            {
              "lead": "Gezielte Ruhe.",
              "text": "Nach kontaktstarken Tagen sorgt bewusste Stille dafür, dass gemeinsamer Aufbruch nicht in Erschöpfung kippt."
            }
          ]
        },
        "profile_waning": {
          "title": "Optimierungs-Rhythmus",
          "intro": "Gesammelte Erfahrung in Klarheit verwandeln: Ballast abwerfen, Offenes abschließen und Ergebnisse sichern.",
          "bullets": [
            {
              "lead": "Scharfer Blick.",
              "text": "Eine natürliche Stärke darin, Reibungspunkte früh zu erkennen und überladene Pläne zu verschlanken."
            },
            {
              "lead": "Vollenden statt verzetteln.",
              "text": "Liegengebliebenes sauber abzuschließen gibt mehr Kraft zurück als der Start immer neuer Baustellen."
            },
            {
              "lead": "Bewusste Pause.",
              "text": "Regelmäßige Rückschau lässt Sie leicht in den nächsten Zyklus gehen, ohne veraltete Pflichten mitzuschleppen."
            }
          ]
        }
      },
      "age_classes": {
        "age_18_25": {
          "title": "Hohe Dynamik",
          "intro": "Eine Phase schneller Erholung und mutigen Ausprobierens, solange kurze Pausen die hohen Reserven schützen.",
          "bullets": [
            {
              "lead": "Rasche Erholung.",
              "text": "Der Körper steckt Tempowechsel gut weg, sofern dichte Phasen kein Dauerzustand ohne Pause werden."
            },
            {
              "lead": "Breite Erfahrung.",
              "text": "Offene Experimente und neue Formate liefern schnelles Feedback für den eigenen Arbeitsrhythmus."
            },
            {
              "lead": "Rechtzeitig bremsen.",
              "text": "Kurze geplante Pausen vor der Müdigkeit schützen die Kraft besser als gelegentliches Ausschlafen."
            }
          ]
        },
        "age_26_40": {
          "title": "Ausdauer-Balance",
          "intro": "Gleichmäßiger Schritt auf langer Strecke, wenn berufliche, familiäre und persönliche Rollen zusammenkommen.",
          "bullets": [
            {
              "lead": "Kräfteeinteilung.",
              "text": "Verlässliche Erfolge entstehen aus dem Wechsel von Fokus und echter Regeneration statt Einzel-Sprints."
            },
            {
              "lead": "Klare Grenzen.",
              "text": "Dringendes von Wichtigem zu trennen verhindert, dass Energie in fremden Wünschen verpufft."
            },
            {
              "lead": "Wochenstruktur.",
              "text": "Wenige tragende Tagesziele wirken stabiler als der Versuch, alles gleichzeitig zu erledigen."
            }
          ]
        },
        "age_41_55": {
          "title": "Präzise Prioritäten",
          "intro": "Die Fähigkeit, treffsicher das Wesentliche zu wählen und alles Nebensächliche konsequent wegzulassen.",
          "bullets": [
            {
              "lead": "Strenge Auswahl.",
              "text": "Aufmerksamkeit fließt nur in Ziele, Projekte oder Menschen, die wirklich Substanz haben."
            },
            {
              "lead": "Klar Nein sagen.",
              "text": "Aufgedrängte Aufgaben und fremde Erwartungen ablehnen, um den Fokus auf eigenen Werten zu halten."
            },
            {
              "lead": "Hohe Wirkung.",
              "text": "Weniger Handlungen bringen stärkere Resultate, weil die Kraft exakt am richtigen Hebel ansetzt."
            }
          ]
        },
        "age_55_plus": {
          "title": "Komfortables Tempo",
          "intro": "Bewusster Vorrang für Lebensqualität, innere Ruhe und stabiles Wohlbefinden ohne unnötigen Druck.",
          "bullets": [
            {
              "lead": "Ruhiger Fluss.",
              "text": "Verlässliche Abläufe und weiche Übergänge halten den Geist wacher als ständiger Termindruck."
            },
            {
              "lead": "Geschonte Reserven.",
              "text": "Ohne zehrende Extreme zwischen Überlastung und Tief bleiben Spannkraft und Tagesfreude stabil."
            },
            {
              "lead": "Eigenes Maß.",
              "text": "Zeit gehört Dingen, die echtes Interesse nähren, Freude schenken und stimmig sind."
            }
          ]
        }
      },
      "synergies": {
        "profile_async__age_18_25": "Diese Kombination lenkt schnelle Regeneration nicht in hektischen Aktionismus, sondern in starke eigene Vorhaben. Ruhige Tiefe baut Können auf, während andere Kraft im Lärm verlieren.",
        "profile_async__age_26_40": "Die innere Ruhe schützt bei hoher sozialer Belastung vor Ausbrennen, und die Ausdauer-Balance hält Kontakte und Kraft auf lange Sicht im Gleichgewicht.",
        "profile_async__age_41_55": "Beide Prinzipien greifen als ein System ineinander: Der introvertierte Rhythmus schafft Stille und Denkraum, und präzise Prioritäten lassen darin Ihre wahren Ziele klar hervortreten und alle gesparte Kraft dorthin fließen.",
        "profile_async__age_55_plus": "Ideal für ruhige, hohe Lebensqualität: wenig Außenlärm und ein sanftes Tempo schenken viel wache Aufmerksamkeit für Herzensprojekte und nahe Menschen.",
        "profile_waxing__age_18_25": "Junge Energie drängt auf schnellen Erfolg, doch der Aufbau-Rhythmus formt daraus stabiles Wachstum. Schrittweises Steigern vermeidet unnötige Rückschläge.",
        "profile_waxing__age_26_40": "Kraft Stufe für Stufe aufzubauen passt ideal zur Langstrecke dieses Alters: Aufgaben wachsen genau im Takt Ihrer realen Belastbarkeit.",
        "profile_waxing__age_41_55": "Geduldige Vorbereitung trifft auf treffsichere Zielwahl. Statt zehn halber Anfänge führen Sie ein bis zwei wirklich wichtige Vorhaben zur Reife.",
        "profile_waxing__age_55_plus": "Ruhiger Aufbau im komfortablen Tempo nimmt jeden Zeitdruck heraus: Jeder Tag bringt einen stimmigen Schritt voran ohne Überanstrengung.",
        "profile_sync__age_18_25": "Maximale Ausstrahlung nach außen und Mut im Kontakt. Planen Sie nach intensiven Ereignissen kurze Ruhefenster ein, damit Tempo Wachstum bleibt.",
        "profile_sync__age_26_40": "Offenheit für äußere Impulse stärkt Verhandlungen und Teamarbeit, während kluge Kräfteeinteilung vor Überhitzung in Hochphasen schützt.",
        "profile_sync__age_41_55": "Sie schöpfen weiter Kraft aus starken Menschen und Ereignissen, doch präzise Prioritäten filtern leere Betriebsamkeit heraus — im Fokus bleiben nur Schlüsselmomente.",
        "profile_sync__age_55_plus": "Lebhaftes Interesse an der Welt verbindet sich mit weisem Tempo: Sie wählen herzliche, gehaltvolle Begegnungen zur passenden Zeit.",
        "profile_waning__age_18_25": "Ein früher Sinn fürs Wesentliche bewahrt vor Verzettelung: Sie erkennen rasch, was trägt, beenden Überflüssiges früh und sparen Schwung fürs Wichtige.",
        "profile_waning__age_26_40": "Struktur und Konsequenz im Abschließen machen diese Jahre besonders ertragreich: Chaos wird zu klaren Abläufen mit mehr Freiraum.",
        "profile_waning__age_41_55": "Doppelter Qualitätsfilter: Überflüssiges aussortieren verbindet sich mit einem klaren Nein nach außen — maximale Wirkung aus gezieltem Einsatz.",
        "profile_waning__age_55_plus": "Stimmiges Zusammenspiel von Ordnung und Gelassenheit: Abgeschlossenes bindet keine Kraft mehr, sodass Raum für Klarheit und freien Genuss bleibt."
      }
    }
  },
  "sky_backdrop": {
    "sun_roles": {
      "Овен": "direkten Start und klare Eigeninitiative",
      "Телец": "Praxisnähe, Ressourcen und ruhiges Tempo",
      "Близнецы": "Ideenaustausch, Lernen und flexible Kontakte",
      "Рак": "Zuhause, Nähe und Schutz der eigenen Ruhe",
      "Лев": "sichtbare Führung, Klarheit und Präsenz",
      "Дева": "Ordnung, Detailgenauigkeit und Disziplin",
      "Весы": "Partnerschaft, Ausgleich und stimmige Absprachen",
      "Скорпион": "Tiefenanalyse, Fokus und Ressourcenstrategie",
      "Стрелец": "Lernen, Strategie und neue Horizonte",
      "Козерог": "Fristen, Struktur und Verlässlichkeit",
      "Водолей": "frische Methoden, Teamarbeit und Flexibilität",
      "Рыбы": "Reflexion, Intuition und schonende Einteilung"
    },
    "moon_roles": {
      "Овен": "schnelle Entscheidungen und Schwung für den ersten Schritt",
      "Телец": "Beständigkeit, Komfort und greifbare Alltagsergebnisse",
      "Близнецы": "regen Austausch, kurze Telefonate und flinken Aufgabenwechsel",
      "Рак": "behutsamen Ton, Sinn fürs Private und feines Gespür",
      "Лев": "klaren Auftritt, Offenheit und sichtbare Eigeninitiative",
      "Дева": "Faktenprüfung, Checklisten und sorgfältige Routine",
      "Весы": "diplomatischen Dialog, Kompromisse und Ausgleich im Miteinander",
      "Скорпион": "ruhige Konzentration, Ausblenden von Nebensachen und Tiefe",
      "Стрелец": "weiten Blick, Lernfreude und Vorwärtsdrang",
      "Козерог": "Disziplin, klare Grenzen und Verlass auf den Zeitplan",
      "Водолей": "eigenständiges Denken, frische Einfälle und Abstand zu starren Mustern",
      "Рыбы": "ruhiges Tempo, Vorstellungskraft und Achtsamkeit für das Befinden"
    },
    "element_pairs": {
      "fire_fire": "Sonnen-Feuer und Mond-Feuer verstärken den Antrieb: viel Tatkraft, aber Überstürzung vermeiden.",
      "fire_earth": "Sonnen-Feuer trifft auf Mond-Erde: mutige Vorhaben lassen sich sauber in konkrete Schritte übersetzen.",
      "fire_air": "Sonnen-Feuer und Mond-Luft beschleunigen den Austausch: Ideen und Anstöße finden rasch Echo.",
      "fire_water": "Sonnen-Feuer und Mond-Wasser bringen unterschiedliche Tempi: äußeres Drängen am eigenen Gefühl prüfen.",
      "earth_fire": "Sonnen-Erde trifft auf Mond-Feuer: ein solides Fundament bekommt frischen Funken für stockende Aufgaben.",
      "earth_earth": "Sonnen-Erde und Mond-Erde geben maximale Stabilität: ideal für saubere Zahlen und verlässliche Resultate.",
      "earth_air": "Sonnen-Erde und Mond-Luft verbinden Plan und Gespräch: Details prüfen und Abläufe abstimmen.",
      "earth_water": "Sonnen-Erde und Mond-Wasser stützen einander: ruhige Produktivität verbindet sich mit Selbstfürsorge.",
      "air_fire": "Sonnen-Luft entfacht Mond-Feuer: klare Gedanken gehen zügig in offene Gespräche und Taten über.",
      "air_earth": "Sonnen-Luft wird durch Mond-Erde geerdet: aus vielen Ideen lässt sich leicht das Praxistaugliche wählen.",
      "air_air": "Sonnen-Luft und Mond-Luft beschleunigen den Informationsfluss: Absprachen festhalten, um Fokus zu wahren.",
      "air_water": "Sonnen-Luft und Mond-Wasser sprechen verschiedene Sprachen: Logik und Stimmung nicht voreilig mischen.",
      "water_fire": "Sonnen-Wasser trifft auf Mond-Feuer: innere Anliegen suchen ein mutiges, aber maßvolles Handeln.",
      "water_earth": "Sonnen-Wasser stützt sich auf Mond-Erde: feine Beobachtungen gewinnen klare Form und Ordnung.",
      "water_air": "Sonnen-Wasser und Mond-Luft klären Eindrücke durch ruhige Gespräche und sachlichen Abstand.",
      "water_water": "Sonnen-Wasser und Mond-Wasser vertiefen die Empfänglichkeit: Ruhe schützen und Reizüberflutung meiden."
    },
    "angles": {
      "conjunction": {
        "label": "Konjunktion",
        "note": "Startpunkt des Zyklus: Vorhaben ruhig und ohne Hektik sammeln."
      },
      "harmony": {
        "label": "Harmonie",
        "note": "Monatsenergie und Tagesrhythmus greifen ohne Reibung ineinander."
      },
      "tension": {
        "label": "Spannung",
        "note": "Reibung zwischen Fernziel und Tagestempo rät zur Detailprüfung."
      },
      "opposition": {
        "label": "Opposition",
        "note": "Gegensätzliche Impulse verlangen Ausgleich und ruhige Grenzen."
      }
    },
    "personal_bridges": {
      "minimum_active": "In Ihrer persönlichen Ruhephase dem äußeren Tempo nicht hinterherlaufen — ruhig beobachten und Kräfte schonen.",
      "decline_active": "In Ihrer Abbauphase diesen äußeren Schwung nur für laufende Abschlüsse nutzen, ohne neue Pflichten.",
      "warning_tension": "Bei einem gespannten persönlichen Aspekt vor schnellen Zusagen innehalten und Details prüfen."
    },
    "lead_tpl": "Der globale Monatstrend setzt auf {sunRole}. Zugleich legt der Rhythmus dieser Tage Wert auf {moonRole}.",
    "ingress_shift_tpl": "Ab {time} wechselt der Mond nach {nextSign}: {nextPair}"
  }
};
