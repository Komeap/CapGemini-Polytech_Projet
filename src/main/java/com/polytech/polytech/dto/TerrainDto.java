package com.polytech.polytech.dto;

public class TerrainDto {

    private Long identifiant;
    private String nom;
    private Integer quantite;
    private String description;
    private CoordonneesDto coordonnees;

    public Long getIdentifiant() { return identifiant; }
    public void setIdentifiant(Long identifiant) { this.identifiant = identifiant; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public Integer getQuantite() { return quantite; }
    public void setQuantite(Integer quantite) { this.quantite = quantite; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public CoordonneesDto getCoordonnees() { return coordonnees; }
    public void setCoordonnees(CoordonneesDto coordonnees) { this.coordonnees = coordonnees; }
}