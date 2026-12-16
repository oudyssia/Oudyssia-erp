/* OUDYSSIA — Signaux marché, fenêtre 30 jours (mis à jour à la demande, pas en temps réel)
   Veille du 15/12/2026. L'app masque automatiquement tout signal de plus de 30 jours.
   preuve = nature du signal : "avis récents" ou "nouveauté" (ce ne sont pas des chiffres de ventes). */
window.MARCHE = {
  maj: '2026-12-15',
  resume: 'Fenêtre 15/11 → 15/12/2026 : trois nouveautés Lattafa avec avis récents (Fearless, Fahad, Khamrah Mira). Aucune donnée de ventes publique datée de moins de 30 jours n\'a été trouvée : le meilleur indicateur reste tes propres ventes.',
  tendances: [],
  // Indice marque (0-5) : Lattafa = 3 nouveautés dans la fenêtre. Les autres marques restent à 2 faute de signal daté.
  marques: {'Lattafa': 4},
  candidats: [
    {nom:'Lattafa Fearless', marque:'Lattafa', match:['fearless'], tags:['Homme','Cacao','Tabac'], prio:3, date:'2026-12-11', preuve:'avis récents',
     signal:'Nouveauté 2026 (cacao, lavande, tabac) ; avis positifs publiés début décembre'},
    {nom:'Lattafa Fahad', marque:'Lattafa', match:['fahad'], tags:['Homme','Ananas','Épicé'], prio:3, date:'2026-12-10', preuve:'avis récents',
     signal:'Nouveauté 2026 (ananas, poivre noir, lavande, encens) ; avis du 10 décembre'},
    {nom:'Lattafa Khamrah Mira', marque:'Lattafa', match:['khamrah mira'], tags:['Femme','Vanille','Gourmand'], prio:4, date:'2026-11-16', preuve:'nouveauté',
     signal:'Nouvelle déclinaison de la ligne Khamrah (vanille, cacao, cannelle), ligne déjà très demandée'}
  ]
};
