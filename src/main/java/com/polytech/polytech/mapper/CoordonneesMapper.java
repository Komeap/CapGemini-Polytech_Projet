package com.polytech.polytech.mapper;

import com.polytech.polytech.dto.CoordonneesDto;
import com.polytech.polytech.entity.Coordonnees;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface CoordonneesMapper {

    CoordonneesDto toDto(Coordonnees coordonnees);

    @Mapping(target = "terrain", ignore = true)
    Coordonnees toEntity(CoordonneesDto coordonneesDto);
}