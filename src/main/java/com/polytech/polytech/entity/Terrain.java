package com.polytech.polytech.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "terrain")
public class Terrain {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long identifiant;

    @Column(name = "nom", nullable = false)
    private String nom;

    @Column(name = "quantite", nullable = false)
    private Integer quantite;

    @Column(name = "description")
    private String description;

    @OneToOne(mappedBy = "terrain", cascade = CascadeType.ALL)
    private Coordonnees coordonnees;

    @OneToMany(mappedBy = "terrain")
    private List<Reservation> reservations = new ArrayList<>();

    public Terrain() {}

    public Long getIdentifiant() { return identifiant; }
    public void setIdentifiant(Long identifiant) { this.identifiant = identifiant; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public Integer getQuantite() { return quantite; }
    public void setQuantite(Integer quantite) { this.quantite = quantite; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Coordonnees getCoordonnees() { return coordonnees; }
    public void setCoordonnees(Coordonnees coordonnees) {
        this.coordonnees = coordonnees;
        if (coordonnees != null) {
            coordonnees.setTerrain(this);
        }
    }
    public List<Reservation> getReservations() {
        return reservations;
    }

    public void setReservations(List<Reservation> reservations) {
        this.reservations = reservations;
    }
}