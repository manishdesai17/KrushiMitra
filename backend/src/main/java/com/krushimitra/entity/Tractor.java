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

@Entity
@Table(name = "mst_tractor")
public class Tractor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "tractor_id")
    private Long tractorId;

    @Column(name = "owner_id", nullable = false)
    private Long ownerId;

    @Column(name = "tractor_name", nullable = false, length = 120)
    private String tractorName;

    @Column(nullable = false, length = 80)
    private String brand;

    @Column(nullable = false, length = 80)
    private String model;

    @Column(nullable = false)
    private Integer horsepower;

    @Column(name = "manufacturing_year")
    private Integer manufacturingYear;

    @Column(name = "registration_number", nullable = false, length = 30)
    private String registrationNumber;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private boolean available = true;

    @Column(name = "base_hourly_rate", nullable = false, precision = 10, scale = 2)
    private BigDecimal baseHourlyRate = BigDecimal.valueOf(500.00);

    @Column(name = "min_booking_hours", nullable = false)
    private Integer minBookingHours = 1;

    @Column(name = "extra_hourly_charge", nullable = false, precision = 10, scale = 2)
    private BigDecimal extraHourlyCharge = BigDecimal.ZERO;

    @Column(name = "per_km_charge", nullable = false, precision = 10, scale = 2)
    private BigDecimal perKmCharge = BigDecimal.ZERO;

    @Column(name = "transport_charge", nullable = false, precision = 10, scale = 2)
    private BigDecimal transportCharge = BigDecimal.ZERO;

    @Column(name = "operator_included", nullable = false)
    private boolean operatorIncluded = true;

    @Column(name = "fuel_included", nullable = false)
    private boolean fuelIncluded = true;

    @Column(name = "rental_conditions", columnDefinition = "TEXT")
    private String rentalConditions;

    @Column(name = "current_location", length = 200)
    private String currentLocation;

    private Double latitude;

    private Double longitude;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Long getTractorId() { return tractorId; }
    public Long getOwnerId() { return ownerId; }
    public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }
    public String getTractorName() { return tractorName; }
    public void setTractorName(String tractorName) { this.tractorName = tractorName; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
    public Integer getHorsepower() { return horsepower; }
    public void setHorsepower(Integer horsepower) { this.horsepower = horsepower; }
    public Integer getManufacturingYear() { return manufacturingYear; }
    public void setManufacturingYear(Integer manufacturingYear) { this.manufacturingYear = manufacturingYear; }
    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
    public BigDecimal getBaseHourlyRate() { return baseHourlyRate; }
    public void setBaseHourlyRate(BigDecimal baseHourlyRate) { this.baseHourlyRate = baseHourlyRate; }
    public Integer getMinBookingHours() { return minBookingHours; }
    public void setMinBookingHours(Integer minBookingHours) { this.minBookingHours = minBookingHours; }
    public BigDecimal getExtraHourlyCharge() { return extraHourlyCharge; }
    public void setExtraHourlyCharge(BigDecimal extraHourlyCharge) { this.extraHourlyCharge = extraHourlyCharge; }
    public BigDecimal getPerKmCharge() { return perKmCharge; }
    public void setPerKmCharge(BigDecimal perKmCharge) { this.perKmCharge = perKmCharge; }
    public BigDecimal getTransportCharge() { return transportCharge; }
    public void setTransportCharge(BigDecimal transportCharge) { this.transportCharge = transportCharge; }
    public boolean isOperatorIncluded() { return operatorIncluded; }
    public void setOperatorIncluded(boolean operatorIncluded) { this.operatorIncluded = operatorIncluded; }
    public boolean isFuelIncluded() { return fuelIncluded; }
    public void setFuelIncluded(boolean fuelIncluded) { this.fuelIncluded = fuelIncluded; }
    public String getRentalConditions() { return rentalConditions; }
    public void setRentalConditions(String rentalConditions) { this.rentalConditions = rentalConditions; }
    public String getCurrentLocation() { return currentLocation; }
    public void setCurrentLocation(String currentLocation) { this.currentLocation = currentLocation; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
