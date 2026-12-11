package com.polytech.polytech.repository;

import com.polytech.polytech.entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByUtilisateurIdentifiant(Long utilisateurId);

    List<Reservation> findByTerrainIdentifiant(Long terrainId);
}