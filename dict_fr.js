export const DICT_FR = {
  "meta": {
    "id": "base_default_fr",
    "lang": "fr-FR",
    "name": "Profil de Base",
    "version": "2.0.0",
    "author": "System Core",
    "description": "Dictionnaire étendu de productivité, de rythmes d'activité et de scénarios quotidiens sans métaphores ni ésotérisme.",
    "scope": "personal",
    "tts_prefix": "Synthèse du rythme du jour."
  },
  "profiles": {
    "profile_async": {
      "title": "Rythme Introverti",
      "short_desc": "Pic de concentration dans un cadre calme",
      "full_desc": "Votre productivité maximale survient durant la phase de renouveau du cycle, lorsque le bruit informationnel externe est minimal."
    },
    "profile_waxing": {
      "title": "Rythme d'Accumulation",
      "short_desc": "Montée en puissance progressive et croissance",
      "full_desc": "Vous atteignez votre meilleure efficacité dans la première moitié du cycle en développant rythme et ressources."
    },
    "profile_sync": {
      "title": "Rythme Extraverti",
      "short_desc": "Pic d'activité aligné sur l'élan extérieur",
      "full_desc": "Votre énergie personnelle coïncide avec le pic du cycle externe, offrant un élan maximal pour les tâches visibles."
    },
    "profile_waning": {
      "title": "Rythme d'Optimisation",
      "short_desc": "Priorité à l'analyse et à la clôture",
      "full_desc": "Votre plus grande clarté apparaît dans la seconde moitié du cycle, idéale pour structurer et finaliser les acquis."
    }
  },
  "phases": {
    "phase_peak": {
      "title": "Ressource Maximale",
      "badge": "Pic",
      "tempo": "Rythme élevé",
      "action": "Négociations clés, lancements de projets, décisions nettes",
      "tts_summary": "Aujourd'hui est la phase de ressource maximale. Moment idéal pour les priorités clés et l'action décisive."
    },
    "phase_decline": {
      "title": "Rythme Calme",
      "badge": "Déclin",
      "tempo": "Rythme modéré",
      "action": "Finalisation des tâches, analyse, documentation",
      "tts_summary": "Aujourd'hui suit un rythme calme. Réduisez la cadence, consignez les résultats et bouclez les dossiers en cours."
    },
    "phase_minimum": {
      "title": "Mode Repos",
      "badge": "Minimum",
      "tempo": "Rythme bas",
      "action": "Récupération, routine légère, éviter la surcharge",
      "tts_summary": "Aujourd'hui est en mode repos. Évitez les nouveaux démarrages exigeants et privilégiez le sommeil et la récupération."
    },
    "phase_rise": {
      "title": "Montée en Cadence",
      "badge": "Essor",
      "tempo": "Rythme croissant",
      "action": "Planification, collecte d'informations, préparation",
      "tts_summary": "Aujourd'hui est la phase d'essor. Bon créneau pour planifier, réunir des données et entrer doucement dans le rythme."
    }
  },
  "phase_day_notes": {
    "phase_peak": {
      "start": "Début du pic : passez les projets prioritaires en phase active et consolidez les accords.",
      "middle": "Milieu du pic : ressource au plus haut — traitez les tâches complexes et prenez les responsabilités clés.",
      "end": "Fin du pic : transformez l'élan en résultats concrets sans ajouter d'engagements de dernière minute."
    },
    "phase_decline": {
      "start": "Début du déclin : passez du lancement de nouveautés au suivi et au peaufinage de l'existant.",
      "middle": "Milieu du déclin : équilibre optimal de concentration calme pour bilans, analyses et rangement.",
      "end": "Fin du déclin : bouclez les derniers détails, dressez un bilan intermédiaire et allégez la charge."
    },
    "phase_minimum": {
      "start": "Début du minimum : supprimez les réunions superflues, gardez la routine de base et préservez votre attention.",
      "middle": "Milieu du minimum : fenêtre calme de réinitialisation. Libérez l'agenda et multipliez les pauses.",
      "end": "Fin du minimum : l'énergie revient — esquissez sans hâte les premières étapes de la semaine à venir."
    },
    "phase_rise": {
      "start": "Début de l'essor : passez du repos à la structure, testez vos idées et collectez les données manquantes.",
      "middle": "Milieu de l'essor : le tonus augmente régulièrement — élargissez vos contacts et l'action pratique.",
      "end": "Fin de l'essor : atteignez la pleine capacité opérationnelle et préparez les décisions de la phase suivante."
    }
  },
  "roles": {
    "role_agile": {
      "title": "Mode Sprint",
      "short_title": "Sprint",
      "hint": "Priorité aux échanges rapides, tâches courtes et agilité."
    },
    "role_drive": {
      "title": "Mode Percée",
      "short_title": "Percée",
      "hint": "Initiative personnelle, élan direct et décisions rapides."
    },
    "role_diplomat": {
      "title": "Mode Dialogue",
      "short_title": "Dialogue",
      "hint": "Réunions, partenariats, recherche de compromis et travail d'équipe."
    },
    "role_heavy": {
      "title": "Mode Haute Responsabilité",
      "short_title": "Responsabilité",
      "hint": "Travail méthodique, règles, échéances et livrables majeurs."
    },
    "role_autonomous": {
      "title": "Mode Autonome",
      "short_title": "Autonome",
      "hint": "Travail au calme, planification et gestion économe de l'énergie."
    }
  },
  "age_classes": {
    "age_18_25": {
      "title": "Haute Dynamique",
      "modifier_hint": "Récupération rapide. Prenez des pauses à temps pour éviter l'épuisement."
    },
    "age_26_40": {
      "title": "Équilibre d'Endurance",
      "modifier_hint": "Forte sollicitation sociale. Répartissez vos efforts régulièrement sur la journée."
    },
    "age_41_55": {
      "title": "Précision des Priorités",
      "modifier_hint": "Appuyez-vous sur l'expérience. Privilégiez les actions ciblées à la précipitation et protégez le repos."
    },
    "age_55_plus": {
      "title": "Rythme Confortable",
      "modifier_hint": "La qualité de vie prime. Rythme fluide sans à-coups et gestion attentive de votre énergie."
    }
  },
  "actors": {
    "actor_moon": {
      "title": "Humeur et Adaptation",
      "domain": "bien-être, affaires courantes, souplesse dans les échanges"
    },
    "actor_mercury": {
      "title": "Collègues, Messages et Données",
      "domain": "appels, documents, apprentissage, courts trajets"
    },
    "actor_venus": {
      "title": "Proches, Partenaires et Confort",
      "domain": "relations personnelles, accords, finances, détente"
    },
    "actor_mars": {
      "title": "Tâches Actives et Compétition",
      "domain": "initiative, débats, activité physique, rapidité"
    },
    "actor_jupiter": {
      "title": "Direction, Mentors et Envergure",
      "domain": "carrière, grands projets, formation, croissance stratégique"
    },
    "actor_saturn": {
      "title": "Règles, Échéances et Contrôle",
      "domain": "responsabilité, ordre, vérifications, respect du planning"
    },
    "actor_outer": {
      "title": "Événements Externes et Changements",
      "domain": "changements de plans, imprévus, refonte en profondeur"
    }
  },
  "moon_trends": {
    "new": "Nouvelle Lune",
    "waxing": "Lune Croissante",
    "full": "Pleine Lune",
    "waning": "Lune Décroissante"
  },
  "moon_phase_names": {
    "new_moon": "Nouvelle Lune",
    "waxing_crescent": "Premier Croissant",
    "first_quarter": "Premier Quartier",
    "waxing_gibbous": "Lune Gibbeuse Croissante",
    "full_moon": "Pleine Lune",
    "waning_gibbous": "Lune Gibbeuse Décroissante",
    "last_quarter": "Dernier Quartier",
    "waning_crescent": "Dernier Croissant"
  },
  "zodiac_names": {
    "Овен": "Bélier",
    "Телец": "Taureau",
    "Близнецы": "Gémeaux",
    "Рак": "Cancer",
    "Лев": "Lion",
    "Дева": "Vierge",
    "Весы": "Balance",
    "Скорпион": "Scorpion",
    "Стрелец": "Sagittaire",
    "Козерог": "Capricorne",
    "Водолей": "Verseau",
    "Рыбы": "Poissons"
  },
  "zodiac_short": {
    "Овен": "Bél",
    "Телец": "Tau",
    "Близнецы": "Gém",
    "Рак": "Can",
    "Лев": "Lion",
    "Дева": "Vie",
    "Весы": "Bal",
    "Скорпион": "Sco",
    "Стрелец": "Sag",
    "Козерог": "Cap",
    "Водолей": "Ver",
    "Рыбы": "Poi"
  },
  "zodiac_hints": {
    "Овен": "les décisions rapides, l'initiative personnelle et le lancement de tâches",
    "Телец": "le sens pratique, les finances et un rythme posé",
    "Близнецы": "les négociations, les messages et l'échange d'informations",
    "Рак": "le confort, la vie familiale et l'équilibre intérieur",
    "Лев": "les présentations, le leadership et les démarches visibles",
    "Дева": "l'ordre, l'analyse, les dossiers et le travail de précision",
    "Весы": "le partenariat, la diplomatie et la recherche de compromis",
    "Скорпион": "l'analyse approfondie, la stratégie et la gestion des ressources",
    "Стрелец": "la planification d'envergure, l'étude et les nouveaux horizons",
    "Козерог": "la discipline, les délais, la structure et les tâches méthodiques",
    "Водолей": "les idées neuves, le travail d'équipe et le renouveau des méthodes",
    "Рыбы": "les tâches créatives, la réflexion et un rythme ménagé"
  },
  "zodiac_elements": {
    "fire": "Feu",
    "earth": "Terre",
    "air": "Air",
    "water": "Eau"
  },
  "zodiac_planets": {
    "sun": "Soleil",
    "moon": "Lune",
    "mercury": "Mercure",
    "venus": "Vénus",
    "mars": "Mars",
    "jupiter": "Jupiter",
    "saturn": "Saturne",
    "uranus": "Uranus",
    "neptune": "Neptune",
    "pluto": "Pluton"
  },
  "lunar_days": {
    "1": "Jour de planification stratégique. Formulez vos grands objectifs du mois sans précipiter les lancements.",
    "2": "Jour d'accumulation de ressources et de préparation pratique. Vérifiez budgets, listes et outils.",
    "3": "Jour de départ énergique. Passez de la réflexion à l'action concrète et affirmez vos priorités.",
    "4": "Jour de décisions mesurées et d'évaluation des risques. Confrontez vos plans au réel et évitez l'impulsivité.",
    "5": "Jour de consolidation régulière. Peaufinez l'existant, tenez parole et gardez le cap choisi.",
    "6": "Jour de communication constructive et de partage d'idées. Bon créneau pour accords souples et apprentissage.",
    "7": "Jour de parole claire et de formulations nettes. Présentez, négociez et consignez les accords par écrit.",
    "8": "Jour de renouveau et d'ajustement souple. Corrigez les routines datées et testez de nouveaux formats.",
    "9": "Jour de prudence face aux informations. Vérifiez les faits, évitez les conflits d'autrui et les choix à chaud.",
    "10": "Jour d'effort constructif durable. Orientez vos forces vers la famille, l'équipe et le long terme.",
    "11": "Jour de haute concentration et de volonté. Si vous attaquez une tâche difficile, menez-la à un palier net.",
    "12": "Jour de diplomatie et d'entraide. Un ton posé, l'écoute et le soutien aux collègues donnent le meilleur fruit.",
    "13": "Jour d'analyse d'expérience et de correction d'erreurs. Revenez sur d'anciennes idées et ajustez vos plans.",
    "14": "L'un des jours les plus productifs du cycle. Idéal pour les pas décisifs, lancements et grandes discussions.",
    "15": "Jour de maîtrise de soi sous forte intensité. Gardez le cap sur l'essentiel et tenez vos limites.",
    "16": "Jour d'équilibre et de rythme apaisé. Rangez votre bureau, classez vos fichiers et clarifiez vos pensées.",
    "17": "Jour d'échanges vivants et de coopération positive. Adapté au remue-méninges et aux tâches créatives.",
    "18": "Jour de retour objectif. Observez l'impact de vos habitudes sur l'entourage et ajustez les détails.",
    "19": "Jour d'hygiène informationnelle et de tri. Soldez les petites dettes, coupez le bruit et vérifiez les contrats.",
    "20": "Jour de clarté et de dépassement des doutes. Excellent pour un choix engagé et pour alléger ce qui freine.",
    "21": "Jour d'esprit d'équipe et d'initiatives audacieuses. Fédérez autour d'un but commun et avancez avec ambition.",
    "22": "Jour d'analyse profonde et d'étude. Traitez des données complexes et cherchez des solutions originales.",
    "23": "Jour de limites fermes et de désencombrement. Coupez le superflu et réglez les désaccords qui traînent.",
    "24": "Jour d'appui pratique solide. Traitez les réparations, l'organisation domestique et les processus de fond.",
    "25": "Jour d'observation posée et d'exactitude. Ne forcez rien — n'agissez que là où vous êtes pleinement sûr.",
    "26": "Jour d'économie d'attention et de calme. Évitez le bavardage, vérifiez les devis et protégez votre temps.",
    "27": "Jour de synthèse et d'ordre intuitif. Reliez les faits épars en une vue d'ensemble et bouclez vos recherches.",
    "28": "Jour de gratitude et de bilan lucide. Résumez les acquis du mois et terminez calmement les finitions.",
    "29": "Jour d'achèvement et de remise à zéro. Ne lancez rien de neuf — rangez, restez au calme et dormez tôt.",
    "30": "Jour de clôture douce avant le nouveau cycle. Allégez l'agenda, laissez passer les petits accrocs et reposez-vous."
  },
  "aspect_dynamics": {
    "applying": "L'influence monte en puissance — meilleur créneau pour anticiper.",
    "exact": "Le pic tombe aujourd'hui même — agissez avec une attention consciente.",
    "separating": "Le pic est passé et la situation se stabilise — figez les acquis."
  },
  "maneuvers": {
    "edge_conjunction": {
      "title": "Engagement total",
      "valence": "neutral",
      "advice": "Concentration maximale dans ce domaine. Agissez par étapes sans vous disperser."
    },
    "edge_sextile": {
      "title": "Opportunité favorable",
      "valence": "positive",
      "advice": "Créneau propice à l'initiative. Faites le premier pas dans un échange ou une tâche."
    },
    "edge_trine": {
      "title": "Accord fluide",
      "valence": "positive",
      "advice": "Les démarches avancent sans résistance. Profitez-en pour coordonner calmement."
    },
    "edge_square": {
      "title": "Risque de hâte et de friction",
      "valence": "warning",
      "advice": "Petits blocages possibles. Revérifiez les détails, ralentissez et évitez les débats vifs."
    },
    "edge_opposition": {
      "title": "Points de vue opposés, équilibre à trouver",
      "valence": "warning",
      "advice": "Préservez vos limites et cherchez un compromis sans vouloir imposer à tout prix."
    }
  },
  "actor_maneuver_matrix": {
    "actor_moon": {
      "edge_conjunction": "Votre ressenti intérieur est aiguisé. Adaptez votre programme à votre niveau réel d'énergie.",
      "edge_sextile": "Le quotidien s'ajuste avec souplesse. Bon moment pour réorganiser votre emploi du temps.",
      "edge_trine": "L'ambiance émotionnelle est stable et bienveillante. Les discussions familiales passent en douceur.",
      "edge_square": "L'humeur peut varier vite. Évitez les décisions hâtives et gardez une marge entre deux tâches.",
      "edge_opposition": "Vos besoins se heurtent aux attentes d'autrui. Posez vos limites calmement et cherchez l'équilibre."
    },
    "actor_mercury": {
      "edge_conjunction": "Messages, appels et idées culminent. Notez l'essentiel par écrit pour ne rien perdre dans la hâte.",
      "edge_sextile": "Bon créneau pour négociations courtes, démarches administratives et contacts ciblés.",
      "edge_trine": "Les idées s'expriment avec clarté. Parfait pour rédiger des bilans, étudier et relire des textes.",
      "edge_square": "Risque accru de coquilles, confusion de dates ou formules floues. Relisez avant d'envoyer.",
      "edge_opposition": "Des logiques opposées peuvent émerger. Posez des questions de clarification plutôt que débattre."
    },
    "actor_venus": {
      "edge_conjunction": "Confort, esthétique et relations chaleureuses priment. Accordez-vous du repos de qualité.",
      "edge_sextile": "Un geste attentionné ou un ton cordial noue vite le contact et débloque des conditions favorables.",
      "edge_trine": "Moment harmonieux pour achats réfléchis, accords budgétaires et confiance partagée.",
      "edge_square": "Insatisfaction possible ou achats impulsifs. Reportez les dépenses importantes à demain.",
      "edge_opposition": "Vos plans et ceux des proches peuvent diverger. Négociez en douceur sans reproches."
    },
    "actor_mars": {
      "edge_conjunction": "Forte poussée de détermination. Canalisez cet élan dans une tâche exigeante ou du sport.",
      "edge_sextile": "Une initiative audacieuse et un premier pas rapide paient vite. Passez l'appel décisif.",
      "edge_trine": "L'action est précise et efficace sans crispation. Idéal pour boucler ce qui demande du rythme.",
      "edge_square": "Risque élevé de brusquerie, hâte ou rivalité inutile. Respirez avant de répondre aux critiques.",
      "edge_opposition": "Des intérêts divergents exigent de la fermeté sans agressivité. Revenez aux faits et critères."
    },
    "actor_jupiter": {
      "edge_conjunction": "Des perspectives d'évolution et des appuis influents se dessinent. Présentez vos projets d'ampleur.",
      "edge_sextile": "Un conseil avisé ou un concours de circonstances élargit le cadre de votre projet actuel.",
      "edge_trine": "Contexte porteur pour entretiens de carrière, formation et croissance stratégique sans frein.",
      "edge_square": "Tendance à surestimer vos forces ou multiplier les promesses. Vérifiez délais et budgets.",
      "edge_opposition": "Vos ambitions rencontrent des règles externes ou la direction. Chiffrez concrètement l'envergure."
    },
    "actor_saturn": {
      "edge_conjunction": "Rigueur et fiabilité maximales exigées. Aujourd'hui la discipline l'emporte sur l'improvisation.",
      "edge_sextile": "Bonne journée pour renforcer l'ordre, valider des protocoles et gérer les contrôles.",
      "edge_trine": "Constance et expérience donnent un résultat solide. Suivez le plan étape par étape.",
      "edge_square": "Échéances strictes ou contrôles qualité probables. Respectez les règles sans raccourcis.",
      "edge_opposition": "Une pression ou critique révèle des points faibles du système. Corrigez-les posément."
    },
    "actor_outer": {
      "edge_conjunction": "Le contexte extérieur invite à revoir vite vos habitudes. L'adaptabilité vaut mieux que la rigidité.",
      "edge_sextile": "Une proposition inattendue ou un regard neuf ouvre une issue originale hors de la routine.",
      "edge_trine": "Des évolutions profondes de méthode se font naturellement. Bon moment pour moderniser vos outils.",
      "edge_square": "Imprévus de planning possibles. Gardez un plan B et restez serein.",
      "edge_opposition": "Les circonstances poussent à quitter des habitudes inefficaces. Gardez l'esprit clair."
    }
  },
  "lifestyle_tips": {
    "phase_peak": {
      "morning": [
        "Buvez un verre d'eau au réveil et notez vos trois priorités du jour.",
        "Exposez-vous dix minutes à la lumière du jour dans l'heure suivant le lever.",
        "Faites quelques étirements d'épaules et du dos avant d'ouvrir les messageries."
      ],
      "day": [
        "Hydratez-vous et étirez-vous brièvement toutes les quatre-vingt-dix minutes.",
        "Travaillez par blocs de quarante-cinq minutes suivis de cinq minutes de pause visuelle.",
        "Marchez dix minutes après le déjeuner pour garder l'esprit alerte."
      ],
      "evening": [
        "Terminez les tâches exigeantes au moins deux heures avant le coucher.",
        "Notez trois acquis du jour et refermez votre liste de travail avant le repos.",
        "Tamisez les lumières vives quatre-vingt-dix minutes avant de dormir."
      ]
    },
    "phase_decline": {
      "morning": [
        "Démarrez sans hâte : aérez la pièce et passez en revue les tâches ouvertes.",
        "Prenez un petit-déjeuner calme sans consulter actualités ni e-mails à table.",
        "Consacrez les trente premières minutes à une tâche simple à mener jusqu'au bout."
      ],
      "day": [
        "Bon moment pour ranger vos dossiers, traiter les courriels et conclure calmement.",
        "Surveillez votre posture et détendez la nuque à la mi-journée.",
        "Préférez l'eau pure ou une tisane tiède plutôt qu'un stimulant supplémentaire."
      ],
      "evening": [
        "Faites une promenade paisible sans téléphone.",
        "Prenez une douche tiède et dégagez votre bureau pour demain matin.",
        "Passez votre téléphone en mode silencieux une heure avant de dormir."
      ]
    },
    "phase_minimum": {
      "morning": [
        "Allégez la matinée : eau tiède et petit-déjeuner calme donnent un ton stable.",
        "Accordez-vous quinze minutes supplémentaires pour émerger avant d'ouvrir les messages.",
        "Pratiquez une respiration lente avec longue expiration pour relâcher la tension."
      ],
      "day": [
        "Gardez un rythme protecteur. Remplacez un café en trop par de l'eau ou une infusion.",
        "Allégez l'agenda des appels non essentiels et reposez vos yeux quinze minutes sans écran.",
        "Déjeunez au calme, loin des discussions professionnelles et des vidéos."
      ],
      "evening": [
        "Couchez-vous quarante minutes plus tôt et éloignez les écrans une heure avant le sommeil.",
        "Aérez la chambre et laissez le téléphone charger hors de portée de main.",
        "Faites quelques étirements doux des épaules et des lombaires avant de dormir."
      ]
    },
    "phase_rise": {
      "morning": [
        "Lumière matinale, verre d'eau et mobilisation douce facilitent la reprise du rythme.",
        "Parcourez votre plan hebdomadaire et choisissez une tâche clé avant midi.",
        "Faites cinq minutes d'échauffement articulaire et portez une tenue confortable."
      ],
      "day": [
        "Créneau favorable pour la recherche, l'apprentissage et la préparation de projets.",
        "Sortez prendre l'air quelques minutes à la mi-journée pour rafraîchir votre attention.",
        "Buvez par petites gorgées tout au long de la journée dans un espace bien éclairé."
      ],
      "evening": [
        "Une marche en plein air aide à structurer vos idées pour demain.",
        "Esquissez un plan court en trois points pour demain et clôturez la journée.",
        "Accordez trente minutes le soir à un loisir calme sans notifications."
      ]
    }
  },
  "day_themes": {
    "Овен": {
      "title": "Démarrage direct",
      "focus": "Faire un premier pas rapide compte plus aujourd'hui que trop peaufiner la préparation."
    },
    "Телец": {
      "title": "Rythme stable",
      "focus": "La régularité rapporte plus qu'un sprint brutal ; restez ancré sans vous disperser."
    },
    "Близнецы": {
      "title": "Flux d'informations",
      "focus": "Nombreux échanges et tâches courtes ; suivez de près vos petits engagements."
    },
    "Рак": {
      "title": "Attention ménagée",
      "focus": "Travail calme sans hâte ; priorité au foyer, aux proches et au confort personnel."
    },
    "Лев": {
      "title": "Apport personnel",
      "focus": "Vous réussissez là où votre initiative personnelle et un résultat visible comptent."
    },
    "Дева": {
      "title": "Précision et ordre",
      "focus": "Vérifications, listes et routine régulière payent mieux que la prise de risque."
    },
    "Весы": {
      "title": "Concertation",
      "focus": "Les choix clés dépendent d'un accord aujourd'hui ; cherchez un terrain d'entente."
    },
    "Скорпион": {
      "title": "Profondeur et maîtrise",
      "focus": "Propice à l'analyse de fond et aux ressources ; les réponses superficielles ne suffisent pas."
    },
    "Стрелец": {
      "title": "Élargissement",
      "focus": "Formation, déplacements et nouveaux contacts aident à élargir la portée du travail."
    },
    "Козерог": {
      "title": "Discipline",
      "focus": "Délais, structure et méthode pèsent plus lourd aujourd'hui que les élans spontanés."
    },
    "Водолей": {
      "title": "Approche neuve",
      "focus": "Les solutions originales et la souplesse fonctionnent mieux que les cadres rigides."
    },
    "Рыбы": {
      "title": "Calme créatif",
      "focus": "La réflexion posée et la récupération comptent plus aujourd'hui que de nouveaux engagements."
    }
  },
  "phase_variants": {
    "phase_peak": [
      "Aujourd'hui est la phase de ressource maximale : créneau idéal pour vos priorités et une action nette.",
      "Votre tonus est au plus haut : concentrez-vous sur l'essentiel sans disperser votre attention.",
      "Capacité de réalisation élevée aujourd'hui : avancez davantage tout en gardant le cap sur vos délais."
    ],
    "phase_decline": [
      "Rythme calme aujourd'hui : ralentissez la cadence, consignez les résultats et bouclez l'en-cours.",
      "Charge modérée conseillée : achever l'existant rapporte plus que lancer de nouveaux chantiers.",
      "Journée orientée clôture : vérifiez les détails et menez les dossiers actifs à leur terme."
    ],
    "phase_minimum": [
      "Mode repos aujourd'hui : évitez les démarrages exigeants et préservez du temps pour dormir et récupérer.",
      "Journée à ménager : vos réserves sont mesurées, allégez votre agenda du superflu.",
      "Mieux vaut simplifier le programme, garder une routine légère et vous reposer à temps."
    ],
    "phase_rise": [
      "Phase d'essor aujourd'hui : bon moment pour planifier, réunir des données et entrer doucement en action.",
      "Priorité à la préparation : collectez les faits et posez des bases solides pour la suite.",
      "L'élan monte progressivement : commencez par une structure étape par étape sans forcer la cadence."
    ]
  },
  "role_tone": {
    "role_agile": {
      "phase_peak": "Cadence sprint à plein régime : séquences courtes avec retour régulier sur l'objectif clé.",
      "phase_decline": "Rythme un peu vif : réglez les petits reliquats sans ouvrir de nouvelles pistes.",
      "phase_minimum": "Uniquement de courtes séries légères, sans précipitation ni pression inutile.",
      "phase_rise": "Prenez de l'élan par courtes touches sans éparpiller votre attention."
    },
    "role_drive": {
      "phase_peak": "Initiative maximale : prenez la priorité en main et faites avancer les décisions.",
      "phase_decline": "Initiative mesurée : posez un acte décisif et évitez les débats superflus.",
      "phase_minimum": "Initiative posée : petits pas sûrs sans à-coups ni surcharge.",
      "phase_rise": "L'initiative monte régulièrement : démarrez par un premier pas clair et accessible."
    },
    "role_diplomat": {
      "phase_peak": "Négociations actives : alignez les termes clés et fédérez autour du résultat.",
      "phase_decline": "Un échange ciblé et un recalage calme des derniers détails.",
      "phase_minimum": "Gardez la coordination brève et neutre, sans longues discussions.",
      "phase_rise": "Le dialogue prend forme : partagez vos plans et accordez les attentes tôt."
    },
    "role_heavy": {
      "phase_peak": "Travail méthodique à plein rendement : appuyez-vous sur listes, normes et échéances.",
      "phase_decline": "Bloc ordonné de révision : contrôlez les dossiers et bouclez les engagements.",
      "phase_minimum": "Maintenez un ordre calme dans l'existant sans ajouter de lourdes obligations.",
      "phase_rise": "Préparation structurée : organisez votre cadre et vérifiez les données de départ."
    },
    "role_autonomous": {
      "phase_peak": "Travail de fond en solo sur votre livrable majeur, sans interruptions.",
      "phase_decline": "Un créneau calme de concentration sans appels superflus.",
      "phase_minimum": "Rythme solitaire doux et posé avec un minimum de sollicitations.",
      "phase_rise": "Préparation silencieuse avant lancement et mise en ordre sereine des idées."
    }
  },
  "window_focus": {
    "morning": [
      "Fixez une priorité claire pour la journée",
      "Rassemblez les faits clés de votre tâche principale",
      "Relisez votre planning et retirez le superflu",
      "Réglez un petit point d'organisation simple"
    ],
    "day": [
      "Consacrez votre créneau central à la tâche prioritaire",
      "Traitez les appels et validations prévus",
      "Vérifiez documents, chiffres et délais en cours",
      "Avancez sur une tâche concrète demandant une action directe"
    ],
    "evening": [
      "Faites le bilan du jour et notez l'essentiel",
      "Clôturez les petits points ouverts et préparez demain",
      "Accordez un moment calme au foyer et aux proches",
      "Passez à un repos tranquille loin des écrans professionnels"
    ]
  },
  "ui_labels": {
    "app_title": "Rythme du Jour",
    "app_subtitle": "Lunar Rhythm Navigator",
    "lunar_day_short": "j.l.",
    "lunar_day_full": "jour lunaire",
    "moon_age_unit": "j.",
    "label_moonrise": "Lever",
    "label_moonset": "Coucher",
    "hero_moon_aria": "Phase de la Lune",
    "hero_illumination_title": "Illumination lunaire",
    "hero_trend_title": "Tendance du cycle lunaire",
    "hero_alarm_title": "Réveil lunaire",
    "hero_alarm_aria": "Couper et lire le réveil",
    "btn_copy_prompt_title": "Copier le prompt pour un modèle IA externe",
    "btn_copy_prompt_aria": "Prompt IA",
    "prompt_copied_toast": "Prompt copié",
    "btn_speak_briefing": "Lire la synthèse",
    "btn_stop_speech": "Arrêter la lecture",
    "nav_today": "Aujourd'hui",
    "nav_reminders": "Rappels",
    "nav_settings": "Paramètres",
    "label_today": "Aujourd'hui",
    "btn_back_today": "Aujourd'hui",
    "timeline_aria": "Frise des jours lunaires",
    "timeline_has_reminder": "Contient un rappel",
    "day_note_title": "Note",
    "day_note_placeholder": "Ajouter un rappel pour ce jour...",
    "btn_save": "Enregistrer",
    "btn_save_without_note": "Enregistrer sans note",
    "btn_cancel": "Annuler",
    "btn_close": "Fermer",
    "btn_speak": "Lire",
    "btn_toggle_on": "Activer",
    "btn_toggle_off": "Couper",
    "btn_delete": "Supprimer",
    "btn_clear": "Effacer",
    "btn_test_voice": "Tester la voix",
    "btn_download_template": "Télécharger le modèle",
    "btn_upload_dict": "Importer un dictionnaire",
    "btn_add_reminder": "Ajouter",
    "tab_by_lunar_day": "Par jour lunaire",
    "tab_by_date": "Par date",
    "reminders_heading": "Réveil Lunaire",
    "label_lunar_day_range": "Numéro du jour lunaire (1–30)",
    "label_repeat_monthly": "Répéter chaque mois lunaire",
    "label_calendar_date": "Date du calendrier",
    "label_reminder_text": "Texte de la note",
    "placeholder_reminder_text": "Ce qu'il est important de faire ou retenir ce jour...",
    "label_every_month": "chaque mois",
    "label_nearest": "Prochain",
    "label_select_date_preview": "Choisissez une date pour calculer le jour lunaire et la phase.",
    "label_phase_prefix": "Phase",
    "reminders_empty": "Aucun rappel pour le moment. Ajoutez un réveil lunaire ou une note datée.",
    "card_calendar_kicker": "Calendrier Lunaire",
    "card_moon_sign_label": "Signe Lunaire",
    "card_transition_label": "Changement de jour lunaire à",
    "card_course_kicker": "Cap du Jour",
    "card_day_of_prefix": "jour",
    "card_day_of_sep": "sur",
    "card_focus_kicker": "Focus et Jour Lunaire",
    "card_weekly_bg": "Toile de Fond Hebdo",
    "card_exact_peak_badge": "pic exact",
    "card_moon_in_sign": "Lune en",
    "card_sign_mood": "Ton du signe",
    "card_recovery_kicker": "Rythme et Récupération",
    "valence_positive": "Favorable",
    "valence_warning": "Vigilance",
    "valence_neutral": "Accent",
    "today_course_heading": "Cap du jour",
    "today_guest_heading": "Cap lunaire du jour",
    "label_personal_resource": "Votre Ressource",
    "label_calendar_backdrop": "Contexte du Calendrier",
    "label_sky_backdrop": "Temps forts",
    "day_status_favorable": "Favorable",
    "day_status_caution": "Avec prudence",
    "day_status_refrain": "Mieux vaut s'abstenir",
    "slot_morning": "Matin",
    "slot_day": "Jour",
    "slot_evening": "Soir",
    "slot_morning_title": "🌅 Matin",
    "slot_day_title": "☀️ Jour",
    "slot_evening_title": "🌙 Soir",
    "settings_rhythm_title": "Rythme Personnel",
    "settings_rhythm_desc": "Sans date de naissance, l'extension agit comme un calendrier lunaire précis. Indiquez votre date de naissance pour calculer vos phases et aspects.",
    "label_birth_date": "Date de naissance",
    "placeholder_birth_date": "jj.mm.aaaa",
    "btn_pick_date": "Choisir une date dans le calendrier",
    "label_birth_time": "Heure de naissance",
    "title_birth_time": "Heure de naissance (facultative, 12:00 par défaut)",
    "label_birth_lunar_age": "âge lunaire natal",
    "settings_notif_title": "Notifications et jalons",
    "settings_notif_daily_desc": "Synthèses quotidiennes",
    "settings_notif_alarm_push": "Notifications contextuelles de réveil",
    "settings_notif_alarm_loud": "Mode réveil sonore",
    "settings_voice_title": "Voix de lecture (Speech Synthesis)",
    "settings_voice_desc": "La langue est choisie automatiquement via meta.lang du dictionnaire actif, ou sélectionnez une voix :",
    "label_voice_auto": "Auto",
    "settings_dict_title": "Dictionnaires et thèmes",
    "label_builtin_lang": "Langue de l'interface et du dictionnaire de base",
    "dict_mode_default": "Dictionnaire de base",
    "dict_mode_custom": "Personnalisé",
    "label_dict_lang": "Langue",
    "dict_ai_hint": "Vous pouvez télécharger le modèle JSON de base et demander à n'importe quelle IA de le traduire dans votre langue (par exemple en italien en indiquant \"it-IT\" dans meta.lang) ou de le réécrire dans le style souhaité (jardinage, sport, pêche), tout en conservant strictement la structure des clés.",
    "btn_copy_raw_data": "Copier les Raw Data (JSON)",
    "raw_data_copied_toast": "Raw Data copiées ✓",
    "msg_upload_custom_first": "Veuillez d'abord importer un dictionnaire .json personnalisé.",
    "msg_dict_loaded": "Dictionnaire chargé",
    "msg_dict_error": "Erreur de fichier",
    "reminder_prefix_tts": "Rappel pour le jour lunaire en cours.",
    "reminder_prefix_solar_tts": "Rappel pour aujourd'hui.",
    "reminder_prefix_date_tts": "Rappel pour le {date}.",
    "reminder_prefix_lunar_other_tts": "Rappel pour {lunar}.",
    "alarm_ring_title": "Réveil",
    "alarm_ring_empty": "Rappel programmé",
    "btn_alarm_speak": "Lire",
    "btn_alarm_snooze": "Répéter (10 min)",
    "btn_alarm_dismiss": "Désactiver",
    "harmony_bridge_minimum": "Le contexte extérieur apporte du dynamisme, mais votre rythme personnel vise la récupération — utilisez cet élan uniquement pour clore les tâches en cours sans nouveau départ.",
    "harmony_bridge_decline": "Le contexte extérieur apporte du dynamisme, mais votre rythme personnel est en déclin calme — orientez cet élan vers l'achèvement et la mise en ordre.",
    "ai_forecast_title": "Prévision astrologique du jour",
    "settings_location_title": "Coordonnées de l'observateur",
    "settings_location_desc": "Par défaut, les coordonnées sont déduites de votre fuseau horaire sans GPS. Saisissez la latitude et la longitude manuellement pour le lever/coucher exact de la Lune.",
    "label_observer_lat": "Latitude",
    "placeholder_observer_lat": "Latitude",
    "label_observer_lon": "Longitude",
    "placeholder_observer_lon": "Longitude",
    "location_status_auto": "Actuel : Auto",
    "location_status_manual": "Actuel : Manuel",
    "location_status_incomplete": "Saisissez les deux valeurs : latitude (−90…90) et longitude (−180…180).",
    "btn_import_reminders": "Charger",
    "btn_export_reminders": "Sauver",
    "msg_reminders_export_empty": "La liste est vide — rien à enregistrer.",
    "msg_reminders_exported": "Enregistré dans Téléchargements",
    "msg_reminders_exported_docs": "Enregistré dans Documents",
    "msg_reminders_exported_shared": "Fichier partagé",
    "msg_reminders_export_cancelled": "Enregistrement annulé",
    "msg_reminders_export_clipboard": "Pas d'accès au stockage — texte .ics copié dans le presse-papiers.",
    "msg_reminders_exported_external": "Enregistré dans le dossier de l’app (Files)",
    "reminders_backup_toggle": "Sauvegarde texte / coller .ics",
    "reminders_backup_title": "Sauvegarde (.ics / .json)",
    "reminders_backup_placeholder": "Le .ics exporté apparaît ici, ou collez du texte .ics / .json pour restaurer...",
    "btn_copy_backup": "Copier",
    "btn_import_from_text": "Charger depuis texte",
    "msg_backup_copied": "Texte .ics copié dans le presse-papiers",
    "msg_reminders_imported": "Rappels ajoutés",
    "msg_reminders_skipped_dups": "doublons ignorés",
    "msg_reminders_none_added": "Aucun nouveau rappel trouvé (tous existent déjà).",
    "msg_reminders_import_empty": "Aucun rappel valide trouvé dans le fichier (.ics / .json).",
    "msg_reminders_import_error": "Erreur lors du chargement",
    "hero_personal_trend_title": "Vecteur du rythme personnel",
    "settings_appearance_title": "Apparence",
    "label_theme": "Thème",
    "theme_dark": "Sombre",
    "theme_light": "Clair",
    "label_font_size": "Taille de police",
    "font_size_normal": "Normal",
    "font_size_large": "Grand",
    "font_size_xlarge": "Très grand",
    "label_phase_colors": "Couleur calendrier et en-tête",
    "phase_colors_on": "Activée",
    "phase_colors_off": "Désactivée",
    "settings_help_title": "Aide et théorie",
    "settings_help_desc": "Guide interactif : orbite et phases lunaires, lever et coucher, décalage des jours lunaires, rythme personnel et note scientifique.",
    "btn_open_help": "Ouvrir l’aide",
    "solar_day_unit": "h",
    "solar_day_short": "jour",
    "solar_night_short": "nuit",
    "solar_polar_day_label": "Jour polaire",
    "solar_polar_night_short": "nuit polaire",
    "solar_transit_label": "Midi",
    "hero_sun_aria": "Mode solaire : appuyer pour passer à la Lune",
    "hero_toggle_to_solar_title": "Appuyer pour passer en mode solaire",
    "hero_solar_share_title": "Part de jour et hauteur du Soleil",
    "solar_trend_growing": "La durée du jour augmente",
    "solar_trend_shrinking": "La durée du jour diminue",
    "solar_trend_solstice_max": "Maximum de lumière du jour",
    "solar_trend_solstice_min": "Minimum de lumière du jour",
    "settings_support_title": "Projet et soutien",
    "settings_support_desc": "Le code source est ouvert sur GitHub. Si l’application vous aide à organiser votre rythme, vous pouvez soutenir son développement.",
    "btn_github_repo": "Dépôt GitHub",
    "support_donate_label": "Soutenir le projet",
    "support_copied_toast": "Copié ✓",
    "timeline_view_line": "Ligne",
    "timeline_view_grid": "Grille",
    "label_lunar_time_slider": "Heure dans le jour lunaire",
    "label_lunar_time_slider_day": "Heure dans le {day} jour lunaire",
    "label_calendar_time": "Heure d’alerte",
    "label_reminder_color": "Étiquette couleur",
    "btn_edit": "Modifier",
    "btn_repeat_toggle": "Répéter chaque mois lunaire",
    "color_none": "Sans couleur",
    "color_gold": "Or",
    "color_green": "Vert",
    "color_blue": "Bleu",
    "color_rose": "Rose",
    "color_purple": "Violet",
    "sort_by_date": "Par date",
    "sort_by_phase": "Par phase",
    "sort_by_color": "Par couleur",
    "phase_group_new": "Nouvelle Lune",
    "phase_group_waxing": "Lune croissante",
    "phase_group_full": "Pleine Lune",
    "phase_group_waning": "Lune décroissante",
    "phase_group_solar_morning": "Matin · Lever",
    "phase_group_solar_noon": "Midi · Culmination",
    "phase_group_solar_evening": "Soir · Coucher",
    "phase_group_solar_night": "Nuit et crépuscule",
    "phase_group_solar_year_rise": "Élan (0°–90°)",
    "phase_group_solar_year_peak": "Pic (90°–180°)",
    "phase_group_solar_year_decline": "Déclin (180°–270°)",
    "phase_group_solar_year_minimum": "Minimum (270°–360°)",
    "phase_group_date": "Date du calendrier",
    "date_group_undated": "Sans date",
    "btn_add_dict": "Ajouter un dictionnaire",
    "dict_role_primary": "Principal",
    "dict_role_addon": "Onglet",
    "dict_scope_personal": "Personnel (date de naiss.)",
    "dict_scope_general": "Calendrier général",
    "dict_enabled_on": "Oui",
    "dict_enabled_off": "Non",
    "btn_remove_dict": "Retirer",
    "dict_library_empty": "Aucun dictionnaire supplémentaire ajouté.",
    "solar_vernal_equinox": "Équinoxe de printemps",
    "solar_summer_solstice": "Solstice d’été",
    "solar_autumnal_equinox": "Équinoxe d’automne",
    "solar_winter_solstice": "Solstice d’hiver",
    "solar_days_since_event": "j depuis",
    "btn_back_today_title": "Revenir à aujourd’hui",
    "btn_export_bundle": "Exporter le pack",
    "msg_bundle_exported_dir": "Pack enregistré dans le dossier",
    "msg_bundle_exported_files": "Pack exporté (4 fichiers)",
    "msg_bundle_aborted": "Export du pack annulé.",
    "tab_mode_moon": "Lune",
    "tab_mode_sun": "Soleil",
    "tab_mode_date": "Date",
    "tab_solar_daily": "Phases du jour",
    "tab_solar_year": "Longitude écliptique",
    "label_solar_daily_slider": "Phase solaire du jour",
    "label_solar_repeat_daily": "Répéter chaque jour",
    "label_solar_lon_slider": "Longitude écliptique du Soleil",
    "label_solar_repeat_yearly": "Répéter chaque année solaire",
    "label_solar_year_time": "Heure d’alerte",
    "badge_repeat_daily": "Quotidien",
    "badge_repeat_yearly": "Annuel",
    "hero_solar_personal_trend_title": "Rythme solaire personnel (Révolution solaire)",
    "solar_slot_signal_prefix": "Signal",
    "solar_slot_unavailable_white_night": "Nuits blanches : cette phase ne survient pas aujourd’hui à votre latitude.",
    "solar_slot_unavailable_polar_night": "Hiver polaire : le Soleil reste sous cette hauteur.",
    "solar_slot_next_available": "Prochaine date",
    "solar_slot_astro_night_title": "1. Nuit astronomique",
    "solar_slot_astro_night_desc": "Obscurité totale : idéal pour observer les étoiles et dormir profondément.",
    "solar_slot_astro_twilight_title": "2. Crépuscule astronomique",
    "solar_slot_astro_twilight_desc": "Matin : faible lueur à l’horizon.",
    "solar_slot_nautical_twilight_title": "3. Crépuscule nautique",
    "solar_slot_nautical_twilight_desc": "Matin : silhouettes visibles et étoiles brillantes.",
    "solar_slot_blue_hour_morning_title": "4. Heure bleue matinale",
    "solar_slot_blue_hour_morning_desc": "Crépuscule civil : ciel bleu profond avant le lever.",
    "solar_slot_sunrise_title": "5. Lever du Soleil",
    "solar_slot_sunrise_desc": "Apparition du bord supérieur du disque solaire.",
    "solar_slot_golden_hour_morning_title": "6. Heure dorée matinale",
    "solar_slot_golden_hour_morning_desc": "Lumière douce et chaude : idéale pour le cortisol matinal et le rythme circadien.",
    "solar_slot_solar_noon_title": "7. Midi solaire",
    "solar_slot_solar_noon_desc": "Hauteur maximale du Soleil (le zénith exact à 90° n’existe qu’entre les tropiques).",
    "solar_slot_golden_hour_evening_title": "8. Heure dorée vespérale",
    "solar_slot_golden_hour_evening_desc": "Lumière chaude du soir avant le coucher.",
    "solar_slot_sunset_title": "9. Coucher du Soleil",
    "solar_slot_sunset_desc": "Disparition du disque solaire sous l’horizon.",
    "solar_slot_blue_hour_evening_title": "10. Heure bleue et crépuscule du soir",
    "solar_slot_blue_hour_evening_desc": "Transition vers la nuit : signal pour tamiser la lumière et produire la mélatonine.",
    "solar_wheel_vernal_equinox": "Équinoxe de printemps",
    "solar_wheel_beltane": "Beltane",
    "solar_wheel_summer_solstice": "Solstice d’été",
    "solar_wheel_lughnasadh": "Lughnasadh",
    "solar_wheel_autumnal_equinox": "Équinoxe d’automne",
    "solar_wheel_samhain": "Samhain",
    "solar_wheel_winter_solstice": "Solstice d’hiver",
    "solar_wheel_imbolc": "Imbolc",
    "solar_season_rise": "Élan / Croissance printanière",
    "solar_season_peak": "Pic / Culmination estivale",
    "solar_season_decline": "Déclin / Récolte d’automne",
    "solar_season_minimum": "Minimum / Repos hivernal",
    "solar_personal_rise_short": "Élan",
    "solar_personal_peak_short": "Pic",
    "solar_personal_decline_short": "Décl",
    "solar_personal_min_short": "Min",
    "solar_personal_rise_full": "Élan Personnel",
    "solar_personal_peak_full": "Pic Personnel",
    "solar_personal_decline_full": "Déclin Personnel",
    "solar_personal_min_full": "Minimum Personnel",
    "solar_equinox_day_tpl": "Jour {day}",
    "solar_sector_day_tpl": "jour {day} sur {total}",
    "solar_personal_phase_rise_line": "Élan (+{deg}°) / Initiative",
    "solar_personal_phase_peak_line": "Pic (+{deg}°) / Réalisation",
    "solar_personal_phase_decline_line": "Déclin (+{deg}°) / Optimisation",
    "solar_personal_phase_min_line": "Minimum (+{deg}°) / Récupération",
    "solar_year_need_birth": "Renseignez votre date de naissance dans Paramètres pour voir les repères Solaires.",
    "speedometer_minimum": "Minimum",
    "speedometer_rise": "Montée",
    "speedometer_peak": "Pic",
    "speedometer_decline": "Déclin",
    "horizon_rise_short": "lever",
    "horizon_culm_short": "sud",
    "horizon_set_short": "coucher",
    "light_dir_up": "montant",
    "light_dir_down": "descendant",
    "light_alarm_default_title": "Lumière ({body}) · {time}",
    "light_alarm_added": "Alarme lumière à {time} ({alt})",
    "light_alarm_removed": "Alarme lumière supprimée",
    "light_alarm_sun_meta": "Lumière solaire · {alt} ({dir})",
    "light_alarm_moon_meta": "Lumière lunaire · {alt} ({dir})",
    "light_bar_title": "Éclairement 24 h : touchez la barre pour créer une alarme ou un repère pour supprimer",
    "reminders_filter_lunar": "Lune",
    "reminders_filter_solar": "Soleil",
    "reminders_filter_date": "Date",
    "reminders_empty_lunar": "Aucune alarme lunaire. Touchez « + Ajouter ».",
    "reminders_empty_solar": "Aucune alarme solaire ou lumineuse. Touchez « + Ajouter » ou la barre de lumière.",
    "reminders_empty_date": "Aucun rappel pour le moment. Ajoutez une alarme ou une note de date.",
    "solar_noon_alt_prefix": "max",
    "hero_no_moonrise": "sans lever",
    "hero_no_moonset": "sans coucher",
    "label_checkpoint_auto_solar": "Au Soleil",
    "label_checkpoint_auto_solar_sunrise": "Lever du Soleil · décochez « Au Soleil » pour régler manuellement",
    "label_checkpoint_auto_solar_noon": "Midi solaire · décochez « Au Soleil » pour régler manuellement",
    "label_checkpoint_auto_solar_sunset": "Coucher du Soleil · décochez « Au Soleil » pour régler manuellement",
    "lunar_day_new_moon": "nouvelle lune",
    "lunar_day_full_moon": "pleine lune",
    "phase_day_short_unit": "jour"
  },
  "help": {
    "page_title": "Guide Dynamique · Lunar Rhythm Navigator",
    "back_btn": "← Retour à l’application",
    "footer_lead": "Mécanique céleste visuelle : les onglets ci-dessus montrent le mouvement réel de la Lune et du Soleil dans le ciel et par rapport à votre horizon.",
    "guest_mode": "Mode invité",
    "coords_manual": "Coords",
    "coords_auto": "Auto fuseau",
    "tab_orbital": "Orbite & phases",
    "tab_horizon": "Lever & coucher",
    "tab_days": "Jours lunaires",
    "tab_personal": "Rythme personnel",
    "tab_profiles": "Profils de rythme",
    "tab_science": "Science",
    "orbital_title": "Géométrie du système",
    "orbital_desc": "Le Soleil reste fixe à gauche et la Terre au centre. La Lune orbite dans le sens antihoraire. L’élongation est l’angle entre les directions du Soleil et de la Lune.",
    "label_illum": "Éclairement :",
    "label_trend": "Tendance :",
    "trend_waxing": "↗ croissante",
    "trend_waning": "↘ décroissante",
    "trend_extremum": "extrémum",
    "label_elongation": "Élongation (Angle)",
    "btn_play": "▶ Animer le cycle",
    "btn_pause": "⏸ Pause",
    "btn_today": "Aujourd’hui",
    "phase_sky_new_moon": "Près du Soleil, invisible",
    "phase_sky_waxing_crescent": "Le soir à l’ouest",
    "phase_sky_first_quarter": "Lever à midi, coucher à minuit",
    "phase_sky_waxing_gibbous": "L’après-midi et presque toute la nuit",
    "phase_sky_full_moon": "Lever au coucher du Soleil, coucher à l’aube",
    "phase_sky_waning_gibbous": "La nuit et le matin à l’ouest",
    "phase_sky_last_quarter": "Lever à minuit, coucher à midi",
    "phase_sky_waning_crescent": "Le matin à l’est",
    "canvas_sun": "SOLEIL",
    "canvas_earth": "TERRE",
    "canvas_moon": "Lune",
    "horizon_title": "Vue depuis la Terre pour vos coordonnées",
    "horizon_desc": "Déplacez l'heure pour voir la Lune se lever à l'est (gauche), passer au sud et se coucher à l'ouest (droite). Les arcs suivent la géométrie réelle pour la latitude de l'observateur.",
    "label_time_of_day": "Heure du jour",
    "label_phase_angle": "Phase (Élongation)",
    "horizon_today_prefix": "Aujourd’hui",
    "horizon_rise_word": "lever",
    "horizon_set_word": "coucher",
    "horizon_tip": "La Lune se lève et se couche chaque jour avec un décalage horaire. À 0° (nouvelle lune), elle suit le Soleil et reste invisible. À 180° (pleine lune), elle se lève au crépuscule.",
    "canvas_east": "EST",
    "canvas_west": "OUEST",
    "canvas_moon_below": "Lune sous l’horizon",
    "days_title": "Jours calendaires et jours lunaires",
    "days_desc": "En moyenne la Lune se lève environ 50 minutes plus tard chaque jour, mais le décalage n'est pas constant : il va de quelques minutes à une heure et demie. Les journées lunaires (d'un lever au suivant) ne coïncident donc pas avec les journées du calendrier (de minuit à minuit). La 1re journée lunaire commence à la nouvelle Lune et finit au premier lever : elle est courte.",
    "label_cycle_day": "Jour du cycle (depuis nouvelle lune)",
    "days_hint": "La barre est la journée lunaire d'un lever de Lune au suivant, le point le lever, le losange la nouvelle Lune. L'axe du bas est le calendrier : on voit les jours où il n'y a aucun lever de Lune, ou bien deux. La durée d'une journée lunaire varie de 23 à 26 heures, si bien que le décalage du lever n'est pas constant non plus.",
    "canvas_day_prefix": "Jour",
    "canvas_rise_prefix": "Lev. ~",
    "personal_title": "Deux points de repère",
    "personal_desc": "La Lune dans le ciel est la même pour tous, mais votre date de naissance définit un décalage personnel dans le cycle de 29,5 jours. Ci-dessous figurent votre courbe et une opposition de phase.",
    "personal_profile_prefix": "Votre profil",
    "personal_demo_note": "Mode invité (aucune date de naissance — démo 5.0 j)",
    "label_current_cycle_day": "Jour actuel du cycle",
    "label_user_a_birth": "Vous (âge lunaire à la naissance)",
    "label_user_a_demo": "Utilisateur A (âge lunaire à la naissance)",
    "label_user_b_anti": "Utilisateur B (opposition de phase)",
    "canvas_user_a_short": "A",
    "canvas_user_b_short": "B",
    "canvas_cycle_days": "Jours du cycle",
    "profiles_title": "4 profils de rythme de base",
    "profiles_desc": "Selon l’âge lunaire natal (phase à la naissance), le moteur associe l’un des quatre profils de rythme de base :",
    "your_profile_badge": "Votre profil",
    "profile_range_async": "≤ 3,7 ou ≥ 25,8 j (Nouvelle Lune)",
    "profile_range_waxing": "3,7–11,1 j (Lune Croissante)",
    "profile_range_sync": "11,1–18,5 j (Pleine Lune)",
    "profile_range_waning": "> 18,5 j (Lune Décroissante)",
    "modes_title": "Cinq modes quotidiens appliqués",
    "modes_desc": "Pour évaluer le climat d’échange et d’action du jour, le moteur analyse les aspects planétaires en transit selon cinq scénarios :",
    "modes_decay_note": "Un historique d’atténuation sur 2 jours et une pénalité de répétition évitent que les conseils ne restent figés plusieurs jours de suite.",
    "colors_title": "Couleurs des phases et nuances du jour",
    "colors_desc": "La couleur dans le calendrier et l’en-tête reste toujours dans la palette de votre phase personnelle, tandis que sa nuance précise la tonalité du jour :",
    "colors_base_lead": "Couleur principale (ton de base).",
    "colors_base_text": "Indique la phase du cycle : Rouge — Minimum, Jaune — Montée, Vert — Pic, Bleu — Déclin.",
    "colors_bright_lead": "Nuance saturée (vive).",
    "colors_bright_text": "Journée portante dans la phase : aspects harmonieux et jours lunaires actifs soutiennent votre élan.",
    "colors_soft_lead": "Nuance sombre (feutrée).",
    "colors_soft_text": "Journée plus mesurée dans la même phase : climat tendu, début de phase ou jour lunaire prudent invitent à ménager l’effort.",
    "practice_title": "Comment utiliser concrètement cette application",
    "practice_step1_title": "1. Séparer l’état du ciel et le cycle personnel",
    "practice_step1_body": "Appuyez-vous sur la phase réelle pour protéger votre sommeil : 3 à 5 nuits avant la pleine lune, tamisez la lumière le soir et évitez caféine tardive ou écrans. Utilisez votre phase personnelle (Montée → Pic → Déclin → Minimum) pour répartir l’effort : lancements sur Montée et Pic ; routine et clôture sur Déclin ; récupération sur Minimum.",
    "practice_step2_title": "2. Lire les jours lunaires par créneaux horaires",
    "practice_step2_body": "Ne vous fiez pas aveuglément au numéro du jour lunaire : regardez l’heure de transition (lever de Lune) et le jour actif sur votre créneau (09:00, 14:00, 20:00). Par défaut les coordonnées sont déduites du fuseau horaire sans GPS, mais vous pouvez saisir latitude et longitude exactes dans les réglages.",
    "practice_step3_title": "3. Calibrer le modèle sur 1 à 2 mois",
    "practice_step3_body": "L’application propose une hypothèse structurée de rythme, pas une loi absolue. Notez sur un ou deux mois lunaires les journées de clarté mentale, de baisse d’énergie et la qualité du sommeil pour repérer les repères les plus justes pour vous.",
    "science_ok_badge": "Confirmé par la recherche",
    "science_light_title": "Lumière nocturne et rythmes circadiens",
    "science_light_intro": "Avant l’éclairage électrique, le clair de lune était la principale source lumineuse nocturne. La physiologie réagit précisément à la luminosité :",
    "science_light_p1": "3 à 5 nuits avant la pleine lune, la Lune brillante éclaire le début de soirée après le coucher du Soleil et retarde l’endormissement.",
    "science_light_p2": "Les études mesurent en moyenne 20 à 25 minutes de sommeil en moins et moins de sommeil profond (souvent masqué en ville par l’éclairage artificiel et les écrans).",
    "science_light_sources": "Sources : Casiraghi et al., Science Advances (2021) ; Cajochen et al., Current Biology (2013).",
    "science_myth_badge": "Idée reçue",
    "science_gravity_title": "Gravité et « marées dans le corps »",
    "science_gravity_p1": "Les marées océaniques existent uniquement en raison de l’échelle planétaire des masses d’eau.",
    "science_gravity_p2": "À l’échelle du corps humain, le gradient gravitationnel de la Lune est infime — plus faible que l’attraction d’un bâtiment ou d’une voiture voisine.",
    "science_gravity_conclusion": "Conclusion : le facteur physique est la lumière nocturne et le sommeil, pas « l’attraction de l’eau ».",
    "science_disclaimer_title": "Précision honnête sur la date de naissance",
    "science_disclaimer_body": "La biologie moderne n’apporte aucune preuve que la phase lunaire à la naissance programme physiquement les cycles hormonaux ou énergétiques d’un adulte. Ici, la date de naissance sert de repère pratique d’auto-organisation sur un cycle de 29,5 jours, et non de loi physique.",
    "canvas_south": "SUD",
    "canvas_moon_hidden": "Lune (cachée)",
    "canvas_culmination_prefix": "Sud ~",
    "canvas_set_prefix": "Couch. ~",
    "canvas_timeline_24h": "Sur l’horizon (24 h)",
    "label_earth_view": "Vue terrestre",
    "canvas_rise_exact_prefix": "Lev. ",
    "canvas_culmination_exact_prefix": "Sud ",
    "canvas_set_exact_prefix": "Couch. ",
    "canvas_sun_below": "Soleil sous l’horizon",
    "horizon_live_mode": "Réel (auj.)",
    "horizon_model_mode": "Modèle ~",
    "horizon_sun_label": "Soleil",
    "horizon_date_label": "Date d'observation",
    "horizon_fact_label": "Fait",
    "horizon_next_event_label": "Prochain événement",
    "horizon_after_label": "dans",
    "horizon_before_label": "avant",
    "horizon_no_more_events": "plus d'événement aujourd'hui",
    "horizon_transit_word": "culmination",
    "horizon_below": "sous l'horizon",
    "horizon_behind": "derrière (nord)",
    "horizon_elong_word": "élongation",
    "horizon_drift_title": "Décalage quotidien du lever de Lune, min/jour",
    "horizon_phase_hint": "Le curseur de phase choisit la date la plus proche ayant cette élongation : le ciel est toujours montré avec des données réelles, il n'y a pas de modèle moyen ici.",
    "horizon_drift_tomorrow": "Demain",
    "horizon_drift_avg": "moyenne",
    "horizon_drift_range": "amplitude",
    "horizon_drift_unit": "min/jour",
    "horizon_lunar_link_label": "Journée lunaire",
    "horizon_lunar_link_note": "une journée lunaire se termine au lever de Lune suivant.",
    "coord_north": "N",
    "coord_east": "E",
    "dur_h": "h",
    "dur_m": "min",
    "days_summary_label": "Journée lunaire",
    "days_from_label": "de",
    "days_to_label": "à",
    "days_duration_label": "durée",
    "days_step_label": "décalage par jour",
    "days_today_prefix": "Aujourd'hui",
    "days_today_is_selected": "C’est le jour affiché sur le graphique.",
    "days_today_other": "Déplacez le curseur jusqu’à ce jour.",
    "days_explain_label": "Décalage par jour dans ce cycle",
    "days_explain_avg": "en moyenne",
    "days_explain_cause": "La Lune orbite autour de la Terre irrégulièrement (plus vite au périgée) et sa déclinaison évolue irrégulièrement : lors des stations, le lever de Lune bouge à peine puis saute d'une heure et demie.",
    "days_no_rise": "aucun lever",
    "days_two_rises": "2 levers",
    "days_today": "aujourd'hui",
    "days_legend": "barre = journée lunaire, point = lever de Lune, losange = nouvelle Lune",
    "days_day_word": "jour",
    "horizon_later_than": "après le Soleil",
    "horizon_earlier_than": "avant le Soleil",
    "horizon_tomorrow_word": "demain",
    "days_new_moon": "nouvelle lune",
    "horizon_twilight_label": "crépuscule (Soleil sous −6°)",
    "horizon_next_rise": "Prochain lever de Lune :",
    "canvas_you": "Vous",
    "horizon_col_rise": "Lever",
    "horizon_col_culm": "Culmination",
    "horizon_col_set": "Coucher",
    "horizon_summary_card_title": "Résumé de la date sélectionnée",
    "horizon_next_card_title": "Prochain événement",
    "horizon_lunar_card_title": "Lien avec la journée lunaire",
    "horizon_tip_card_title": "Comparaison Soleil et Lune",
    "horizon_drift_tomorrow_label": "Demain",
    "horizon_drift_avg_label": "Moyenne 7 j",
    "horizon_drift_range_label": "Amplitude",
    "days_selected_card_title": "Journée lunaire sélectionnée",
    "days_today_card_title": "Journée lunaire actuelle",
    "days_explain_card_title": "Pourquoi le décalage varie",
    "days_selected_badge": "Affiché",
    "phase_short_new_moon": "nouvelle lune",
    "phase_short_waxing_crescent": "premier croissant",
    "phase_short_first_quarter": "premier quartier",
    "phase_short_waxing_gibbous": "gibbeuse croissante",
    "phase_short_full_moon": "pleine lune",
    "phase_short_waning_gibbous": "gibbeuse décroissante",
    "phase_short_last_quarter": "dernier quartier",
    "phase_short_waning_crescent": "dernier croissant",
    "horizon_diff_prefix": "",
    "days_legend_bar": "jour lunaire",
    "days_legend_rise": "lever",
    "days_selected_heading_tpl": "Jour lunaire {day} sélectionné",
    "days_today_heading_tpl": "Aujourd’hui : jour lunaire {day}",
    "tab_sun": "Soleil",
    "sun_live_title": "Position solaire actuelle",
    "sun_live_lon": "Longitude du Soleil (λ☉)",
    "sun_live_season": "Phase astronomique",
    "sun_live_solar_return": "Révolution solaire personnelle",
    "sun_live_solar_delta": "depuis le Soleil natal",
    "sun_daily_title": "10 phases solaires du jour (hauteur h)",
    "sun_daily_desc": "Calculées selon la hauteur géométrique du centre solaire (lever/coucher utilisent 0° bord supérieur avec réfraction). Hors des tropiques, le maximum du jour est le Midi solaire (Culmination), pas le zénith à 90°.",
    "sun_daily_1": "1. Nuit astronomique (h < −18°) — obscurité totale, idéale pour les étoiles et le sommeil profond.",
    "sun_daily_2": "2. Crépuscule astronomique (−18° … −12°) — faible lueur à l’horizon.",
    "sun_daily_3": "3. Crépuscule nautique (−12° … −6°) — contours visibles et étoiles brillantes.",
    "sun_daily_4": "4. Heure bleue / Crépuscule civil (−6° … −4°) — ciel bleu profond avant l’aube.",
    "sun_daily_5": "5. Lever du Soleil (0°) — apparition du bord supérieur du disque solaire.",
    "sun_daily_6": "6. Heure dorée matinale (0° … +6°) — lumière douce pour le cortisol matinal et le rythme circadien.",
    "sun_daily_7": "7. Midi solaire / Culmination — hauteur maximale du Soleil pour la journée.",
    "sun_daily_8": "8. Heure dorée vespérale (+6° … 0°) — lumière chaude avant le coucher.",
    "sun_daily_9": "9. Coucher du Soleil (0°) — passage sous l’horizon.",
    "sun_daily_10": "10. Heure bleue et crépuscule du soir (0° … −6°) — entrée dans la nuit et mélatonine.",
    "sun_seasons_title": "Division classique en 4 phases (λ☉)",
    "sun_season_1": "Phase 1 : Élan / Printemps (0°–90°, équinoxe ~20 mars). Les jours s’allongent vite et l’activité monte.",
    "sun_season_2": "Phase 2 : Pic / Été (90°–180°, solstice ~21 juin). Jours les plus longs et énergie maximale.",
    "sun_season_3": "Phase 3 : Déclin / Automne (180°–270°, équinoxe ~22–23 sept.). Nuits plus longues ; bilan et consolidation.",
    "sun_season_4": "Phase 4 : Minimum / Hiver (270°–360°, solstice ~21–22 déc.). Jours les plus courts ; repos et récupération.",
    "sun_wheel_title": "Roue de l’année en 8 phases",
    "sun_wheel_desc": "Repères intermédiaires tous les 45° (~45 jours) : 315° Imbolc (fév), 45° Beltane (mai), 135° Lughnasadh (août) et 225° Samhain (nov).",
    "sun_solar_return_title": "Cycle solaire personnel en 4 phases (Révolution Solaire)",
    "sun_solar_return_desc": "Avec une date de naissance, l’année se mesure depuis la position du Soleil à votre naissance — c’est ce qu’affiche la jauge en haut à droite en mode Soleil :",
    "sun_sr_1": "Élan Personnel (0°–90°, mois 0–3) : lancement de projets et forte initiative.",
    "sun_sr_2": "Pic Personnel (90°–180°, mois 3–6) : réalisation maximale.",
    "sun_sr_3": "Déclin Personnel (180°–270°, mois 6–9) : révision, optimisation et synthèse.",
    "sun_sr_4": "Minimum Personnel (270°–360°, mois 9–12) : clôture des dossiers et repos.",
    "natal_profile_note_tpl": "Vos données : {birth} · Âge lunaire natal : {age} j",
    "sun_today_window": "Aujourd’hui",
    "sun_now_badge": "Maintenant",
    "sun_altitude_now": "Hauteur du Soleil",
    "sun_sr_guest_title": "Révolution Solaire non configurée",
    "sun_sr_guest_body": "Indiquez votre date de naissance dans les Paramètres de l’app pour activer votre cycle solaire personnel.",
    "sun_sr_dynamic_tpl": "Votre Soleil natal : {natalDeg}° (prochain retour ~{nextDate}). Actuel : {phase} ({deltaDeg}°).",
    "personal_guide": {
      "synergy_title": "Sens d'ensemble",
      "guest_age_hint": "Indiquez votre date de naissance dans les Paramètres pour débloquer le second niveau : votre focus d'âge et le sens de la combinaison.",
      "profiles": {
        "profile_async": {
          "title": "Rythme Introverti",
          "intro": "Une manière d'organiser sa journée et de recharger ses forces depuis l'intérieur plutôt que dans l'agitation extérieure.",
          "bullets": [
            {
              "lead": "Allure posée.",
              "text": "Renoncer à l'urgence artificielle, au multitâche permanent et à la course continue aux résultats."
            },
            {
              "lead": "Protection d'énergie.",
              "text": "Réduire consciemment les contacts sociaux superflus, les réunions vides et le bruit informationnel."
            },
            {
              "lead": "Profondeur plutôt qu'étendue.",
              "text": "Privilégier le travail calme et concentré et les échanges vrais plutôt que la sociabilité de surface."
            }
          ]
        },
        "profile_waxing": {
          "title": "Rythme d'Accumulation",
          "intro": "Une façon de monter en puissance pas à pas : poser d'abord des bases solides avant de passer au plein régime.",
          "bullets": [
            {
              "lead": "Départ progressif.",
              "text": "Les projets prennent mieux sans à-coups brusques, en vérifiant chaque hypothèse sur le terrain."
            },
            {
              "lead": "Capacité croissante.",
              "text": "L'efficacité grandit nettement lorsque de nouveaux engagements s'ajoutent une fois les précédents stabilisés."
            },
            {
              "lead": "Force de préparation.",
              "text": "Rassembler les faits, régler les outils et affiner les ébauches paie davantage que les rushs improvisés."
            }
          ]
        },
        "profile_sync": {
          "title": "Rythme Extraverti",
          "intro": "Une façon d'avancer au diapason de l'élan extérieur : capter la dynamique ambiante et la convertir en action concrète.",
          "bullets": [
            {
              "lead": "Échange stimulant.",
              "text": "Le travail en équipe, les discussions vivantes et les défis partagés rechargent plus vite qu'un long isolement."
            },
            {
              "lead": "Appui sur les pics.",
              "text": "Négociations importantes, lancements et décisions visibles coulent plus facilement quand l'élan collectif monte."
            },
            {
              "lead": "Retour au calme.",
              "text": "Après des journées riches en contacts, un vrai temps de silence évite que l'enthousiasme ne tourne à l'usure."
            }
          ]
        },
        "profile_waning": {
          "title": "Rythme d'Optimisation",
          "intro": "Une manière de transformer l'expérience acquise en clarté : élaguer l'inutile, boucler l'existant et consolider les acquis.",
          "bullets": [
            {
              "lead": "Regard lucide.",
              "text": "Atout naturel pour repérer les frictions dans les processus et simplifier à temps des plans trop chargés."
            },
            {
              "lead": "Achever plutôt qu'éparpiller.",
              "text": "Clôturer ce qui traîne et remettre de l'ordre redonne plus d'élan que d'ouvrir encore un nouveau chantier."
            },
            {
              "lead": "Pause réfléchie.",
              "text": "Faire le tri régulièrement permet d'aborder le cycle suivant léger, sans charges périmées."
            }
          ]
        }
      },
      "age_classes": {
        "age_18_25": {
          "title": "Haute Dynamique",
          "intro": "Une période de récupération rapide et d'essais audacieux, où la réserve d'énergie est forte tant qu'on ménage des pauses.",
          "bullets": [
            {
              "lead": "Rebond rapide.",
              "text": "L'organisme encaisse bien les changements de rythme tant que les semaines chargées ne deviennent pas sans répit."
            },
            {
              "lead": "Large champ d'essai.",
              "text": "Expérimenter et tester de nouveaux formats apporte un retour immédiat pour cerner votre cadence juste."
            },
            {
              "lead": "Freiner à temps.",
              "text": "De courtes pauses planifiées avant la fatigue protègent mieux les réserves qu'une grasse matinée une fois par mois."
            }
          ]
        },
        "age_26_40": {
          "title": "Équilibre d'Endurance",
          "intro": "Tenir un pas régulier sur la durée lorsque les rôles professionnels, personnels et quotidiens se multiplient.",
          "bullets": [
            {
              "lead": "Dosage de l'effort.",
              "text": "Les résultats durables viennent d'une alternance prévisible entre travail dense et vraie récupération, pas d'à-coups."
            },
            {
              "lead": "Limites nettes.",
              "text": "Distinguer l'urgent de l'essentiel empêche votre énergie de se diluer dans les demandes extérieures."
            },
            {
              "lead": "Tenue hebdomadaire.",
              "text": "Miser sur quelques priorités clés chaque jour réussit mieux que vouloir tout boucler simultanément."
            }
          ]
        },
        "age_41_55": {
          "title": "Précision des Priorités",
          "intro": "L'art de choisir sans erreur l'essentiel et d'écarter tout ce qui est accessoire.",
          "bullets": [
            {
              "lead": "Tri exigeant.",
              "text": "L'attention se porte uniquement vers les objectifs, projets ou personnes qui comptent vraiment."
            },
            {
              "lead": "Savoir dire « non ».",
              "text": "Refuser les tâches imposées et attentes étrangères pour garder le cap sur vos valeurs propres."
            },
            {
              "lead": "Fort impact.",
              "text": "Moins d'actions produisent plus d'effet parce que l'effort est dirigé exactement au bon point d'appui."
            }
          ]
        },
        "age_55_plus": {
          "title": "Rythme Confortable",
          "intro": "Accorder consciemment la priorité à la qualité de vie, au calme intérieur et à un bien-être stable sans surcharge.",
          "bullets": [
            {
              "lead": "Allure fluide.",
              "text": "Un rythme régulier et des transitions douces gardent l'esprit plus clair qu'une pression rigide."
            },
            {
              "lead": "Énergie préservée.",
              "text": "Éviter les montagnes russes entre excès et épuisement maintient un tonus égal et le plaisir du quotidien."
            },
            {
              "lead": "Juste mesure.",
              "text": "Le temps va aux activités qui nourrissent un intérêt sincère, l'apaisement et le sens."
            }
          ]
        }
      },
      "synergies": {
        "profile_async__age_18_25": "Ce duo oriente votre récupération rapide non vers la précipitation, mais vers de vrais projets personnels. La concentration calme bâtit vite la maîtrise pendant que d'autres s'usent dans le bruit.",
        "profile_async__age_26_40": "L'ancrage introverti protège de l'épuisement sous forte demande sociale, tandis que l'endurance équilibrée dose les échanges sur la durée.",
        "profile_async__age_41_55": "Ensemble, ces deux principes forment un même système : le rythme introverti crée le silence et l'espace pour réfléchir, et la précision des priorités permet d'y entendre vos vrais buts et d'y consacrer toute l'énergie préservée.",
        "profile_async__age_55_plus": "Alliance idéale pour une vie calme et de haute qualité : peu de bruit extérieur et une cadence douce laissent toute l'attention claire aux projets chers et aux proches.",
        "profile_waxing__age_18_25": "L'élan jeune aime aller vite, mais le rythme d'accumulation transforme cette fougue en progression solide, sans faux départs coûteux.",
        "profile_waxing__age_26_40": "Monter en puissance étape par étape épouse parfaitement la course de fond de cet âge : les défis grandissent au rythme exact de votre assise réelle.",
        "profile_waxing__age_41_55": "La préparation patiente démultiplie la justesse de vos choix : au lieu de dix pistes éparses, vous menez à maturité un ou deux axes décisifs.",
        "profile_waxing__age_55_plus": "Accumulation sereine et rythme confortable suppriment toute pression d'urgence : chaque jour apporte une avancée posée, à votre mesure.",
        "profile_sync__age_18_25": "Élan extérieur maximal et aisance sociale. Gardez de courtes plages de calme après les temps forts pour que la vitesse reste source de progrès.",
        "profile_sync__age_26_40": "L'écoute de l'ambiance extérieure soutient négociations et équipes, tandis qu'une gestion égale de l'effort évite la surchauffe.",
        "profile_sync__age_41_55": "Vous puisez toujours de l'élan auprès de personnes et d'événements forts, mais la précision des priorités écarte l'agitation creuse au profit des décisions clés.",
        "profile_sync__age_55_plus": "Curiosité vivante alliée à un pas attentif : vous choisissez des rencontres chaleureuses et nourrissantes quand elles vous font vraiment du bien.",
        "profile_waning__age_18_25": "Un sens précoce du tri évite de vous disperser : vous repérez vite ce qui tient, coupez l'accessoire tôt et gardez votre souffle pour l'essentiel.",
        "profile_waning__age_26_40": "Esprit de synthèse et sens du résultat rendent ces années très fécondes : le désordre devient méthode claire et libère du temps de vie.",
        "profile_waning__age_41_55": "Double filtre d'exigence : alléger le superflu rejoint un « non » net aux attentes extérieures pour un maximum d'effet avec un effort ciblé.",
        "profile_waning__age_55_plus": "Accord harmonieux d'ordre et de sérénité : les dossiers clos cessent de tirer l'attention et ouvrent place à la clarté et au temps libre."
      }
    }
  },
  "sky_backdrop": {
    "sun_roles": {
      "Овен": "le démarrage direct et l’initiative",
      "Телец": "le concret, les ressources et la régularité",
      "Близнецы": "les échanges, l’apprentissage et la souplesse",
      "Рак": "le foyer, les proches et l’équilibre personnel",
      "Лев": "le leadership visible, l’assurance et la clarté",
      "Дева": "l’ordre, la précision et la méthode",
      "Весы": "le partenariat, l’écoute et les accords justes",
      "Скорпион": "l’analyse profonde et la maîtrise des ressources",
      "Стрелец": "l’étude, la stratégie et de nouveaux horizons",
      "Козерог": "les délais, la structure et la rigueur",
      "Водолей": "le renouveau des méthodes et l’esprit d’équipe",
      "Рыбы": "le recul, l’intuition et un rythme préservé"
    },
    "moon_roles": {
      "Овен": "les décisions rapides et l’élan du premier pas",
      "Телец": "la stabilité, le confort et des résultats tangibles",
      "Близнецы": "les échanges vifs, les appels brefs et l’agilité d’esprit",
      "Рак": "la bienveillance, l’attention au cadre familier et la nuance",
      "Лев": "une expression franche, visible et assurée",
      "Дева": "la vérification des faits, les listes et l’ajustement du quotidien",
      "Весы": "le dialogue posé, le compromis et l’apaisement des relations",
      "Скорпион": "la concentration, l’essentiel et la mise à l’écart du superflu",
      "Стрелец": "la prise de hauteur, la curiosité et l’avancée confiante",
      "Козерог": "la discipline, des limites claires et le respect du planning",
      "Водолей": "un regard neuf, des idées originales et moins de routines figées",
      "Рыбы": "un rythme apaisé, l’imagination et l’écoute de son ressenti"
    },
    "element_pairs": {
      "fire_fire": "Feu solaire et Feu lunaire amplifient l’élan : l’énergie abonde, évitez la précipitation.",
      "fire_earth": "Feu solaire et Terre lunaire s’équilibrent : les ambitions se traduisent nettement en actions concrètes.",
      "fire_air": "Feu solaire et Air lunaire accélèrent les échanges : les idées et initiatives trouvent vite écho.",
      "fire_water": "Feu solaire et Eau lunaire donnent des tempos contrastés : accordez l’urgence extérieure à votre ressenti.",
      "earth_fire": "Terre solaire et Feu lunaire : une base solide reçoit une étincelle utile pour relancer ce qui stagne.",
      "earth_earth": "Terre solaire et Terre lunaire maximisent la stabilité : créneau idéal pour les comptes et le concret.",
      "earth_air": "Terre solaire et Air lunaire lient méthode et dialogue : ajustez les détails et le calendrier.",
      "earth_water": "Terre solaire et Eau lunaire se soutiennent : efficacité calme alliée à l’attention à soi.",
      "air_fire": "Air solaire et Feu lunaire : la réflexion passe vite aux actes et aux échanges directs.",
      "air_earth": "Air solaire ancré par Terre lunaire : il est facile de trier les idées pour garder l’utile.",
      "air_air": "Air solaire et Air lunaire accélèrent le flux d’informations : notez vos accords pour rester focalisé.",
      "air_water": "Air solaire et Eau lunaire parlent deux langues : évitez de conclure trop vite sur un ressenti.",
      "water_fire": "Eau solaire et Feu lunaire : des intentions discrètes demandent une expression franche mais mesurée.",
      "water_earth": "Eau solaire appuyée sur Terre lunaire : l’intuition prend forme dans l’ordre et le réel.",
      "water_air": "Eau solaire et Air lunaire éclairent les impressions par la parole et une prise de recul sereine.",
      "water_water": "Eau solaire et Eau lunaire accentuent la sensibilité : préservez le calme et limitez le bruit."
    },
    "angles": {
      "conjunction": {
        "label": "conjonction",
        "note": "Point de départ : posez vos intentions sans agitation."
      },
      "harmony": {
        "label": "harmonie",
        "note": "L’énergie du mois et le rythme de ces jours s’accordent sans friction."
      },
      "tension": {
        "label": "tension",
        "note": "L’écart entre l’élan de fond et le tempo du jour invite à vérifier les détails."
      },
      "opposition": {
        "label": "opposition",
        "note": "Deux pôles s’équilibrent si vous gardez des limites calmes."
      }
    },
    "personal_bridges": {
      "minimum_active": "En phase personnelle de repos, ne suivez pas l’urgence extérieure : observez et ménagez vos forces.",
      "decline_active": "En phase de déclin, orientez cet élan extérieur uniquement vers la clôture des tâches en cours.",
      "warning_tension": "Avec un aspect personnel tendu, marquez une pause avant de trancher et revérifiez vos engagements."
    },
    "lead_tpl": "La tendance du mois met l’accent sur {sunRole}. En parallèle, le rythme de ces jours privilégie {moonRole}.",
    "ingress_shift_tpl": "Après {time}, la Lune passe en {nextSign} : {nextPair}"
  }
};
