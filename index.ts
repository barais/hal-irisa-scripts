// Définition des types attendus dans la réponse de l'API HAL
interface HalResponse {
  response: {
    numFound: number; // Nombre total de résultats
    start: number;
    docs: HalDocument[];
  };
}

interface HalDocument {
  docid: number;
  halId_s?: string;
  title_s?: string[];
  authFullName_s?: string[];
  producedDateY_i?: number;
  fileMain_s?: string; // URL vers le PDF s'il y en a un
  [key: string]: any; // Pour les autres champs dynamiques
}

/**
 * Fonction pour récupérer les publications d'une structure (équipe)
 * @param structId L'ID de la structure (ex: 491189 pour une équipe de l'IRISA)
 * @param limit Nombre de résultats à ramener
 */
async function fetchPublicationsFromTeam(structId: number, limit: number = 10): Promise<void> {
  const baseUrl = "https://api.archives-ouvertes.fr/search/";

  // Paramètres de la requête de type Solr
  const params = new URLSearchParams({
    q: "*", // Requête principale (tout)
    fq: `structId_i:${structId}`, // Filter Query: on filtre sur l'ID de la structure
    wt: "json", // Format de sortie
    // Champs à retourner (fl = Field List) pour éviter de télécharger des données inutiles
    fl: "docid,halId_s,title_s,authFullName_s,producedDateY_i,fileMain_s",
    rows: limit.toString(), // Pagination : nombre de résultats
    sort: "producedDateY_i desc", // Tri par année décroissante
  });

  const url = `${baseUrl}?${params.toString()}`;
  console.log(`Interrogation de l'API HAL : ${url}\n`);

  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Erreur HTTP : ${response.status}`);
    }

    const data = (await response.json()) as HalResponse;

    console.log(`🟢 ${data.response.numFound} publications trouvées pour la structure ${structId}.\n`);

    // Affichage des résultats
    data.response.docs.forEach((doc, index) => {
      const title = doc.title_s ? doc.title_s[0] : "Titre inconnu";
      const year = doc.producedDateY_i || "Année inconnue";
      const authors = doc.authFullName_s ? doc.authFullName_s.join(", ") : "Auteurs inconnus";
      const halId = doc.halId_s || doc.docid;

      console.log(`${index + 1}. [${year}] ${title}`);
      console.log(`   Auteurs : ${authors}`);
      console.log(`   Lien : https://hal.science/${halId}`);
      if (doc.fileMain_s) {
        console.log(`   PDF : ${doc.fileMain_s}`);
      }
      console.log("---");
    });

  } catch (error) {
    console.error("🔴 Erreur lors de la récupération des données :", error);
  }
}

// Lancement du script avec l'ID de la structure cible
const irisaStructId = 491189;
fetchPublicationsFromTeam(irisaStructId, 5);