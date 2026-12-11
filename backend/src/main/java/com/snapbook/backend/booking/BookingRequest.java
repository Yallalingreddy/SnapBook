package com.snapbook.backend.booking;

// This is NOT an Entity. It's a simple data-holder class.
public class BookingRequest {

    // All the data from the booking form
    private String service;
    private String date;
    private String time;
    private Integer tickets;
    private Double amount;
    private String paymentMethod;

    // This is the most important part:
    private Long userId; 

    // --- Getters and Setters ---

    public String getService() {
        return service;
    }
    public void setService(String service) {
        this.service = service;
    }
    public String getDate() {
        return date;
    }
    public void setDate(String date) {
        this.date = date;
    }
    public String getTime() {
        return time;
    }
    public void setTime(String time) {
        this.time = time;
    }
    public Integer getTickets() {
        return tickets;
    }
    public void setTickets(Integer tickets) {
        this.tickets = tickets;
    }
    public Double getAmount() {
        return amount;
    }
    public void setAmount(Double amount) {
        this.amount = amount;
    }
    public String getPaymentMethod() {
        return paymentMethod;
    }
    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
    public Long getUserId() {
        return userId;
    }
    public void setUserId(Long userId) {
        this.userId = userId;
    }
}