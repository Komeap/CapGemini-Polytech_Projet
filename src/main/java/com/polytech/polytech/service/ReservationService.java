package com.polytech.polytech.service;

import com.polytech.polytech.dto.ReservationDto;
import com.polytech.polytech.entity.Reservation;
import com.polytech.polytech.entity.Terrain;
import com.polytech.polytech.entity.Utilisateur;
import com.polytech.polytech.exception.NotFoundException;
import com.polytech.polytech.mapper.ReservationMapper;
import com.polytech.polytech.repository.ReservationRepository;
import com.polytech.polytech.repository.TerrainRepository;
import com.polytech.polytech.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final ReservationMapper reservationMapper;
    private final UtilisateurRepository utilisateurRepository;
    private final TerrainRepository terrainRepository;

    public ReservationService(
            ReservationRepository reservationRepository,
            ReservationMapper reservationMapper,
            UtilisateurRepository utilisateurRepository,
            TerrainRepository terrainRepository) {
        this.reservationRepository = reservationRepository;
        this.reservationMapper = reservationMapper;
        this.utilisateurRepository = utilisateurRepository;
        this.terrainRepository = terrainRepository;
    }

    public ReservationDto creer(ReservationDto dto) {
        if (dto.getQuantite() == null || dto.getQuantite() <= 0) {
            throw new IllegalArgumentException("La quantité réservée doit être supérieure à 0.");
        }
        if (dto.getDateDebut() == null || dto.getDateFin() == null || !dto.getDateFin().isAfter(dto.getDateDebut())) {
            throw new IllegalArgumentException("La date de fin doit être postérieure à la date de début.");
        }

        Utilisateur utilisateur = utilisateurRepository.findById(dto.getUtilisateurId())
                .orElseThrow(() -> new NotFoundException("Utilisateur introuvable : " + dto.getUtilisateurId()));

        Terrain terrain = terrainRepository.findById(dto.getTerrainId())
                .orElseThrow(() -> new NotFoundException("Terrain introuvable : " + dto.getTerrainId()));

        if (dto.getQuantite() > terrain.getQuantite()) {
            throw new IllegalArgumentException("Quantité demandée supérieure à la capacité du terrain (" + terrain.getQuantite() + ").");
        }

        Reservation reservation = reservationMapper.toEntity(dto);
        reservation.setUtilisateur(utilisateur);
        reservation.setTerrain(terrain);

        return reservationMapper.toDto(reservationRepository.save(reservation));
    }

    public List<ReservationDto> recupererToutes() {
        return reservationRepository.findAll().stream()
                .map(reservationMapper::toDto)
                .collect(Collectors.toList());
    }

    public List<ReservationDto> recupererParUtilisateur(Long utilisateurId) {
        if (!utilisateurRepository.existsById(utilisateurId)) {
            throw new NotFoundException("Utilisateur introuvable : " + utilisateurId);
        }
        return reservationRepository.findByUtilisateurIdentifiant(utilisateurId).stream()
                .map(reservationMapper::toDto)
                .collect(Collectors.toList());
    }

    public void supprimer(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Réservation introuvable : " + id));
        reservationRepository.delete(reservation);
    }
}