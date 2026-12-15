# Quiz Astro — application de quiz astronomique pour événements grand public

Application web permettant d'animer des quiz sur l'astronomie lors d'événements grand
public (Nuit des étoiles, festivals scientifiques, soirées d'observation).

## Fonctionnalités

- Page d'annonce avec **QR code** pour rejoindre le quiz depuis un smartphone
- Enregistrement des **bonnes réponses et du temps de réponse** pour désigner le gagnant
- **Plusieurs jeux de questions** (niveaux et nombre de questions configurables)
- **6 types de questions** : réponse unique, réponse multiple, classement, mot, phrase à trou, placement
- **Questions illustrées par des images** (photos de planètes, nébuleuses, constellations…)
- Collecte des **emails des participants** et export CSV (réponses, temps, scores, lots)
- Charte graphique **thème espace** (fond nuit étoilée, accents néon)

## Stack

- Next.js 14 (App Router) + TypeScript
- API routes pour la logique quiz (questions, réponses, scores, classement en direct)
- Hébergement cible : **Vercel** (déploiement continu depuis ce dépôt GitHub)

## Démarrage

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000
