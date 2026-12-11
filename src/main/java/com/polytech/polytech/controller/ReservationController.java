package com.polytech.polytech.controller;

import com.polytech.polytech.dto.ReservationDto;
import com.polytech.polytech.service.ReservationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping
    public ResponseEntity<ReservationDto> creer(@RequestBody ReservationDto reservationDto) {
        ReservationDto created = reservationService.creer(reservationDto);
        return ResponseEntity.created(URI.create("/api/reservations/" + created.getIdentifiant()))
                .body(created);
    }

    @GetMapping
    public ResponseEntity<List<ReservationDto>> recupererToutes() {
        return ResponseEntity.ok(reservationService.recupererToutes());
    }

    @GetMapping("/utilisateur/{utilisateurId}")
    public ResponseEntity<List<ReservationDto>> recupererParUtilisateur(@PathVariable Long utilisateurId) {
        return ResponseEntity.ok(reservationService.recupererParUtilisateur(utilisateurId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        reservationService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}