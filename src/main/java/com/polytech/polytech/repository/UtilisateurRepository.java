package com.polytech.polytech.repository;

import com.polytech.polytech.entity.Utilisateur;

import java.util.List;
import java.util.Optional;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository 
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByEmail(String Email);
    List<Utilisateur> findByNomAndPrenom(String Nom, String Prenom);
}