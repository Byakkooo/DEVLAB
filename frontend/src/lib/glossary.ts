/**
 * Mini-glossaire affiché au survol des mots techniques (composant <Term>).
 * Une phrase simple par mot, compréhensible sans aucune connaissance préalable.
 */
export const GLOSSARY: Record<string, string> = {
  api: "Un programme qui répond à des questions envoyées par d'autres programmes. Comme un serveur au restaurant : vous commandez, il rapporte le plat.",
  requête: "Le message envoyé à une API : « donne-moi une anecdote sur les chats ».",
  réponse: "Ce que l'API renvoie : un code (200 = OK) et des données, souvent en JSON.",
  get: "La méthode HTTP pour LIRE une information, sans rien modifier.",
  post: "La méthode HTTP pour ENVOYER / créer une information.",
  json: "Un format de texte pour ranger des données : { \"clé\": \"valeur\" }. En Python, il devient un dictionnaire.",
  url: "L'adresse d'une ressource sur Internet, par exemple https://catfact.ninja/fact.",
  "code de statut": "Un nombre qui résume la réponse : 200 = OK, 404 = introuvable, 500 = le serveur a planté.",
  flask: "Une bibliothèque Python pour créer un site ou une API. C'est elle qui fait tourner votre portfolio.",
  route: "Une adresse de votre site Flask associée à une fonction Python, par exemple /catfact.",
  backend: "La partie qui tourne sur le serveur (Python / Flask), invisible pour l'utilisateur.",
  frontend: "La partie affichée dans le navigateur (pages, boutons).",
  timeout: "Le temps maximal d'attente d'une réponse. Sans lui, votre site pourrait rester bloqué.",
  venv: "Un environnement Python isolé pour votre projet : ses bibliothèques ne se mélangent pas avec le reste.",
  requests: "La bibliothèque Python qui envoie des requêtes HTTP : requests.get(url).",
  "header": "Une information technique jointe à la requête (format attendu, jeton d'accès…).",
  markdown: "Une façon simple d'écrire du texte mis en forme : # Titre, **gras**, - liste.",
  git: "L'outil qui garde l'historique de votre code et permet de le partager sur GitHub.",
  crud: "Create, Read, Update, Delete : créer, lire, modifier, supprimer. Les quatre opérations de toute application.",
  sql: "Le langage pour parler à une base de données : SELECT pour lire, INSERT pour ajouter, UPDATE pour modifier, DELETE pour supprimer.",
  sqlite: "Une base de données rangée dans un simple fichier : rien à installer, idéale pour apprendre.",
  table: "Une feuille de données : chaque colonne est une caractéristique, chaque ligne un enregistrement.",
  "clé primaire": "Un identifiant unique et définitif pour chaque ligne (souvent la colonne id).",
  "clé étrangère": "Une colonne qui contient l'id d'une ligne d'une autre table : c'est ce qui relie les tables.",
  jointure: "Une requête qui rassemble les lignes de deux tables qui se correspondent (JOIN … ON).",
  "injection sql": "Une attaque où une saisie devient du code SQL. On s'en protège avec des requêtes paramétrées (?).",
};

export function definition(term: string): string | undefined {
  return GLOSSARY[term.toLowerCase()];
}
