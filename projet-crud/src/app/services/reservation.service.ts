import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Reservation } from '../models/reservation.model';


@Injectable({ providedIn: 'root' })
export class ReservationService {
    private readonly apiUrl = '/api/reservations';

    constructor(private readonly http: HttpClient) {}

    getAll(): Observable<Reservation[]> {
        return this.http.get<Reservation[]>(this.apiUrl);
    }

    getByUtilisateur(utilisateurId: number): Observable<Reservation[]> {
        return this.http.get<Reservation[]>(`${this.apiUrl}/utilisateur/${utilisateurId}`);
    }

    create(reservation: Omit<Reservation, 'identifiant'>): Observable<Reservation> {
        return this.http.post<Reservation>(this.apiUrl, reservation);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

}