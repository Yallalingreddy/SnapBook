package com.snapbook.backend.booking;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserId(Long userId);

    List<Booking> findByUserIdOrderByDateDescTimeDesc(Long userId);

    List<Booking> findAllByOrderByIdDesc();

    boolean existsByDateAndTimeAndStatusNot(LocalDate date, LocalTime time, String status);

    List<Booking> findByDateAndStatusNot(LocalDate date, String status);
}