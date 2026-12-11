import { Coordonnees } from './coordonnees.model';

export interface Terrain {
  identifiant?: number;
  nom: string;
  quantite: number;
  description?: string | null;
  coordonnees?: Coordonnees | null;
}