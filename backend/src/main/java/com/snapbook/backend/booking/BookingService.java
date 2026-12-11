package com.snapbook.backend.booking;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.snapbook.backend.service.PhotographyService;
import com.snapbook.backend.service.PhotographyServiceRepository;
import com.snapbook.backend.user.User;
import com.snapbook.backend.user.UserRepository;

@Service
public class BookingService {

    private static final DateTimeFormatter TIME_OUT_FMT = DateTimeFormatter.ofPattern("HH:mm");

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PhotographyServiceRepository photographyServiceRepository;

    @Transactional
    public Booking createBooking(BookingRequest request) {
        if (request.getUserId() == null) {
            throw new IllegalArgumentException("Please log in before booking an appointment.");
        }
        if (request.getService() == null || request.getService().isBlank()) {
            throw new IllegalArgumentException("Please select a photography service.");
        }
        if (request.getDate() == null || request.getDate().isBlank()) {
            throw new IllegalArgumentException("Please select an appointment date.");
        }
        if (request.getTime() == null || request.getTime().isBlank()) {
            throw new IllegalArgumentException("Please select an appointment time slot.");
        }
        if (request.getPaymentMethod() == null || request.getPaymentMethod().isBlank()) {
            throw new IllegalArgumentException("Please select a payment method.");
        }

        LocalDate bookingDate;
        LocalTime bookingTime;
        try {
            bookingDate = LocalDate.parse(request.getDate().trim());
            bookingTime = LocalTime.parse(request.getTime().trim());
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Invalid date or time format. Expected YYYY-MM-DD and HH:mm.");
        }

        if (bookingDate.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Appointment date cannot be in the past.");
        }
        if (bookingDate.isEqual(LocalDate.now()) && bookingTime.isBefore(LocalTime.now())) {
            throw new IllegalArgumentException("Selected time slot has already passed for today.");
        }

        boolean slotTaken = bookingRepository.existsByDateAndTimeAndStatusNot(
                bookingDate, bookingTime, "Cancelled");
        if (slotTaken) {
            throw new IllegalStateException(
                    "The slot on " + bookingDate + " at " + bookingTime.format(TIME_OUT_FMT)
                            + " is already booked. Please choose another slot.");
        }

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new IllegalStateException("User not found. Please log in again."));

        String serviceName = request.getService().trim();
        int tickets = (request.getTickets() != null && request.getTickets() > 0) ? request.getTickets() : 1;

        Optional<PhotographyService> catalogService = photographyServiceRepository.findByNameIgnoreCase(serviceName);
        double resolvedAmount;
        if (catalogService.isPresent()) {
            resolvedAmount = catalogService.get().getPrice() * tickets;
        } else if (request.getAmount() != null && request.getAmount() > 0) {
            resolvedAmount = request.getAmount();
        } else {
            throw new IllegalArgumentException("Unable to determine service price.");
        }

        Booking booking = new Booking();
        booking.setService(serviceName);
        booking.setDate(bookingDate);
        booking.setTime(bookingTime);
        booking.setTickets(tickets);
        booking.setAmount(resolvedAmount);
        booking.setPaymentMethod(request.getPaymentMethod().trim());
        booking.setUserName(user.getName());
        booking.setUserEmail(user.getEmail());
        booking.setUser(user);
        booking.setStatus("Pending");

        return bookingRepository.save(booking);
    }

    public List<String> getBookedSlotsForDate(String dateStr) {
        LocalDate date;
        try {
            date = LocalDate.parse(dateStr.trim());
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid date format. Expected YYYY-MM-DD.");
        }
        return bookingRepository.findByDateAndStatusNot(date, "Cancelled")
                .stream()
                .map(b -> b.getTime().format(TIME_OUT_FMT))
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    public List<Booking> getBookingsByUserId(Long userId) {
        return bookingRepository.findByUserIdOrderByDateDescTimeDesc(userId);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAllByOrderByIdDesc();
    }

    public void deleteBooking(Long bookingId) {
        if (!bookingRepository.existsById(bookingId)) {
            throw new IllegalStateException("Booking not found with ID: " + bookingId);
        }
        bookingRepository.deleteById(bookingId);
    }

    public Booking acceptBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalStateException("Booking not found with ID: " + bookingId));
        booking.setStatus("Accepted");
        return bookingRepository.save(booking);
    }

    public Booking cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalStateException("Booking not found with ID: " + bookingId));
        booking.setStatus("Cancelled");
        return bookingRepository.save(booking);
    }

    public Map<String, Object> getDashboardStats() {
        List<Booking> all = bookingRepository.findAll();
        long totalBookings = all.size();
        long pendingBookings = all.stream().filter(b -> "Pending".equalsIgnoreCase(b.getStatus())).count();
        long acceptedBookings = all.stream().filter(b -> "Accepted".equalsIgnoreCase(b.getStatus())).count();
        long cancelledBookings = all.stream().filter(b -> "Cancelled".equalsIgnoreCase(b.getStatus())).count();

        double totalRevenue = all.stream()
                .filter(b -> "Accepted".equalsIgnoreCase(b.getStatus()))
                .mapToDouble(b -> b.getAmount() != null ? b.getAmount() : 0.0)
                .sum();

        double avgBookingValue = acceptedBookings > 0 ? (totalRevenue / acceptedBookings) : 0.0;

        Map<String, Long> bookingsByService = new LinkedHashMap<>();
        Map<String, Double> revenueByService = new LinkedHashMap<>();

        for (Booking b : all) {
            String svc = b.getService() != null ? b.getService() : "Other";
            bookingsByService.merge(svc, 1L, Long::sum);
            if ("Accepted".equalsIgnoreCase(b.getStatus())) {
                revenueByService.merge(svc, b.getAmount() != null ? b.getAmount() : 0.0, Double::sum);
            }
        }

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalBookings", totalBookings);
        stats.put("pendingBookings", pendingBookings);
        stats.put("acceptedBookings", acceptedBookings);
        stats.put("cancelledBookings", cancelledBookings);
        stats.put("totalRevenue", totalRevenue);
        stats.put("avgBookingValue", avgBookingValue);
        stats.put("totalUsers", userRepository.count());
        stats.put("bookingsByService", bookingsByService);
        stats.put("revenueByService", revenueByService);
        return stats;
    }
}