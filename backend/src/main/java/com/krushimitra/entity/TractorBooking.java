package com.krushimitra.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "trn_tractor_booking")
public class TractorBooking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "booking_id")
    private Long bookingId;

    @Column(name = "tractor_id", nullable = false)
    private Long tractorId;

    @Column(name = "owner_id", nullable = false)
    private Long ownerId;

    @Column(name = "customer_farmer_id", nullable = false)
    private Long customerFarmerId;

    @Column(name = "customer_name", nullable = false, length = 120)
    private String customerName;

    @Column(name = "customer_mobile", nullable = false, length = 15)
    private String customerMobile;

    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;

    @Column(name = "start_time", nullable = false, length = 10)
    private String startTime;

    @Column(name = "duration_value", nullable = false, precision = 8, scale = 2)
    private BigDecimal durationValue;

    @Column(name = "duration_unit", nullable = false, length = 20)
    private String durationUnit = "PER_HOUR";

    @Column(name = "farm_location", nullable = false, length = 250)
    private String farmLocation;

    @Column(name = "customer_lat")
    private Double customerLat;

    @Column(name = "customer_lng")
    private Double customerLng;

    @Column(name = "distance_km", nullable = false, precision = 8, scale = 2)
    private BigDecimal distanceKm = BigDecimal.ZERO;

    @Column(name = "tractor_price_snapshot", nullable = false, precision = 10, scale = 2)
    private BigDecimal tractorPriceSnapshot = BigDecimal.ZERO;

    @Column(name = "equipment_price_snapshot", nullable = false, precision = 10, scale = 2)
    private BigDecimal equipmentPriceSnapshot = BigDecimal.ZERO;

    @Column(name = "transport_charge_snapshot", nullable = false, precision = 10, scale = 2)
    private BigDecimal transportChargeSnapshot = BigDecimal.ZERO;

    @Column(name = "total_estimated_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalEstimatedAmount = BigDecimal.ZERO;

    @Column(nullable = false, length = 20)
    private String status = "PENDING";

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "cancellation_reason", columnDefinition = "TEXT")
    private String cancellationReason;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Long getBookingId() { return bookingId; }
    public Long getTractorId() { return tractorId; }
    public void setTractorId(Long tractorId) { this.tractorId = tractorId; }
    public Long getOwnerId() { return ownerId; }
    public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }
    public Long getCustomerFarmerId() { return customerFarmerId; }
    public void setCustomerFarmerId(Long customerFarmerId) { this.customerFarmerId = customerFarmerId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerMobile() { return customerMobile; }
    public void setCustomerMobile(String customerMobile) { this.customerMobile = customerMobile; }
    public LocalDate getBookingDate() { return bookingDate; }
    public void setBookingDate(LocalDate bookingDate) { this.bookingDate = bookingDate; }
    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }
    public BigDecimal getDurationValue() { return durationValue; }
    public void setDurationValue(BigDecimal durationValue) { this.durationValue = durationValue; }
    public String getDurationUnit() { return durationUnit; }
    public void setDurationUnit(String durationUnit) { this.durationUnit = durationUnit; }
    public String getFarmLocation() { return farmLocation; }
    public void setFarmLocation(String farmLocation) { this.farmLocation = farmLocation; }
    public Double getCustomerLat() { return customerLat; }
    public void setCustomerLat(Double customerLat) { this.customerLat = customerLat; }
    public Double getCustomerLng() { return customerLng; }
    public void setCustomerLng(Double customerLng) { this.customerLng = customerLng; }
    public BigDecimal getDistanceKm() { return distanceKm; }
    public void setDistanceKm(BigDecimal distanceKm) { this.distanceKm = distanceKm; }
    public BigDecimal getTractorPriceSnapshot() { return tractorPriceSnapshot; }
    public void setTractorPriceSnapshot(BigDecimal tractorPriceSnapshot) { this.tractorPriceSnapshot = tractorPriceSnapshot; }
    public BigDecimal getEquipmentPriceSnapshot() { return equipmentPriceSnapshot; }
    public void setEquipmentPriceSnapshot(BigDecimal equipmentPriceSnapshot) { this.equipmentPriceSnapshot = equipmentPriceSnapshot; }
    public BigDecimal getTransportChargeSnapshot() { return transportChargeSnapshot; }
    public void setTransportChargeSnapshot(BigDecimal transportChargeSnapshot) { this.transportChargeSnapshot = transportChargeSnapshot; }
    public BigDecimal getTotalEstimatedAmount() { return totalEstimatedAmount; }
    public void setTotalEstimatedAmount(BigDecimal totalEstimatedAmount) { this.totalEstimatedAmount = totalEstimatedAmount; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
