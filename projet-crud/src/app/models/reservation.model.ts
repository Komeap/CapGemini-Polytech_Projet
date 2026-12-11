export interface Reservation {
  identifiant?: number;
  utilisateurId: number;
  terrainId: number;
  quantite: number;
  dateDebut: string;
  dateFin: string;
}