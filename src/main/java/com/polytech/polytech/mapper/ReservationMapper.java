package com.polytech.polytech.mapper;

import com.polytech.polytech.dto.ReservationDto;
import com.polytech.polytech.entity.Reservation;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ReservationMapper {

    @Mapping(target = "utilisateurId", source = "utilisateur.identifiant")
    @Mapping(target = "terrainId", source = "terrain.identifiant")
    ReservationDto toDto(Reservation reservation);

    @Mapping(target = "identifiant", ignore = true)
    @Mapping(target = "utilisateur", ignore = true)
    @Mapping(target = "terrain", ignore = true)
    Reservation toEntity(ReservationDto reservationDto);
}