/* OUDYSSIA — Signaux marché (mis à jour à la demande, pas en temps réel)
   Dernière veille : 14/12/2026. Pour rafraîchir : demande une "veille marché" à Claude,
   il remplace ce fichier. Les indices "heat" sont des estimations, pas des chiffres officiels. */
window.MARCHE = {
  maj: '2026-12-14',
  resume: 'Gourmand/vanille et ambré en tête, oud & bois profonds, fruité sombre (cerise). TikTok Shop tire Lattafa. Saison : hiver.',
  tendances: [
    {tag:'Gourmand / vanille', force:5},
    {tag:'Ambré chaud', force:4},
    {tag:'Oud & bois profonds', force:4},
    {tag:'Fruité sombre (cerise)', force:3},
    {tag:'Layering TikTok', force:3}
  ],
  // Indice de chaleur par marque (0-5), estimation d'après les classements récents
  marques: {'Lattafa':5,'French Avenue':4,'Armaf':4,'Afnan':3,'Rasasi':3,'Swiss Arabian':3,'Ahmed Al Maghribi':3,'Maison Asrar':3},
  // match = mots-clés pour détecter si le parfum est déjà dans ton catalogue
  candidats: [
    {nom:'Lattafa Khamrah',               marque:'Lattafa',       match:['khamrah'],        tags:['Gourmand','Hiver'],  prio:5, signal:'Souvent n°1 des classements de parfums arabes 2026'},
    {nom:'Lattafa Khamrah Qahwa',         marque:'Lattafa',       match:['qahwa'],          tags:['Gourmand','Café'],   prio:5, signal:'Déclinaison de Khamrah, même public'},
    {nom:'Lattafa Yara',                  marque:'Lattafa',       match:['yara'],           tags:['Vanille','Gourmand'],prio:4, signal:'Valeur sûre, vanille crémeuse'},
    {nom:'Lattafa Eclaire',               marque:'Lattafa',       match:['eclaire','éclaire'],tags:['Gourmand'],        prio:4, signal:'Présent dans les tops récents'},
    {nom:'Lattafa Ana Abiyedh',           marque:'Lattafa',       match:['abiyedh'],        tags:['Frais','Musqué'],    prio:3, signal:'Présent dans les tops récents'},
    {nom:'French Avenue Liquid Brun',     marque:'French Avenue', match:['liquid brun'],    tags:['Gourmand','Ambré'],  prio:4, signal:'Dans les tops 2026, marque que tu vends déjà'},
    {nom:'Armaf Club de Nuit Intense Man',marque:'Armaf',         match:['intense'],        tags:['Fruité fumé'],       prio:4, signal:'Référence citée dans les guides 2026'},
    {nom:'Lattafa Asad',                  marque:'Lattafa',       match:['asad'],           tags:['Épicé','Ambré'],     prio:3, signal:'Souvent comparé à Khamrah dans les guides'}
  ]
};
