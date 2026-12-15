import { QuizGame } from "./types";

export function seedGames(): QuizGame[] {
  return [
    {
      id: "game-debutant",
      title: "Découverte du Système solaire",
      description: "Niveau débutant — 5 questions pour découvrir les planètes et les objets célestes.",
      level: "Débutant",
      createdAt: Date.now(),
      questions: [
        {
          id: "q1",
          type: "single",
          text: "Quelle est la planète la plus proche du Soleil ?",
          imageUrl:
            "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Mercury_in_true_color.jpg/240px-Mercury_in_true_color.jpg",
          options: ["Vénus", "Mercure", "Mars", "Terre"],
          answer: ["Mercure"],
          points: 1000,
        },
        {
          id: "q2",
          type: "single",
          text: "Combien de planètes compte le Système solaire ?",
          options: ["7", "8", "9", "10"],
          answer: ["8"],
          points: 1000,
        },
        {
          id: "q3",
          type: "multiple",
          text: "Quelles planètes sont dites « géantes gazeuses » ? (plusieurs réponses)",
          options: ["Jupiter", "Saturne", "Uranus", "Neptune", "Mars", "Vénus"],
          answer: ["Jupiter", "Saturne", "Uranus", "Neptune"],
          points: 1500,
        },
        {
          id: "q4",
          type: "word",
          text: "Comment s'appelle l'étoile au centre de notre Système solaire ?",
          answer: ["soleil"],
          points: 1000,
        },
        {
          id: "q5",
          type: "fillblank",
          text: "La Lune est le satellite naturel de la ______.",
          blanks: ["Terre"],
          answer: ["Terre"],
          points: 1000,
        },
      ],
    },
    {
      id: "game-confirme",
      title: "Constellations et ciel profond",
      description: "Niveau confirmé — 5 questions sur les constellations, nébuleuses et galaxies.",
      level: "Confirmé",
      createdAt: Date.now(),
      questions: [
        {
          id: "q1",
          type: "single",
          text: "Dans quelle constellation se trouve l'étoile polaire ?",
          imageUrl:
            "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Ursa_Minor_%28star_map%29.png/240px-Ursa_Minor_%28star_map%29.png",
          options: ["La Grande Ourse", "La Petite Ourse", "Cassiopée", "Orion"],
          answer: ["La Petite Ourse"],
          points: 1000,
        },
        {
          id: "q2",
          type: "ranking",
          text: "Classez ces objets du plus proche au plus lointain de la Terre :",
          options: ["Lune", "Soleil", "Proxima du Centaure", "Galaxie d'Andromède"],
          answer: ["Lune", "Soleil", "Proxima du Centaure", "Galaxie d'Andromède"],
          points: 2000,
        },
        {
          id: "q3",
          type: "word",
          text: "Nom de la galaxie dans laquelle se trouve notre Système solaire ?",
          answer: ["voie lactée", "voie lactee"],
          points: 1500,
        },
        {
          id: "q4",
          type: "placement",
          text: "Placez approximativement la constellation d'Orion sur cette carte du ciel.",
          imageUrl:
            "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Orion_IAU_map.svg/240px-Orion_IAU_map.svg.png",
          options: ["Zone A", "Zone B", "Zone C", "Zone D"],
          answer: ["Zone C"],
          points: 2000,
        },
        {
          id: "q5",
          type: "fillblank",
          text: "Une ____ est un nuage de gaz et de poussières où naissent les étoiles.",
          blanks: ["nébuleuse"],
          answer: ["nébuleuse", "nebuleuse"],
          points: 1500,
        },
      ],
    },
  ];
}
