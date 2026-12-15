package com.krushimitra.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "trn_booking_equipment")
public class BookingEquipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "booking_equipment_id")
    private Long bookingEquipmentId;

    @Column(name = "booking_id", nullable = false)
    private Long bookingId;

    @Column(name = "equipment_id")
    private Long equipmentId;

    @Column(name = "equipment_name_snapshot", nullable = false, length = 120)
    private String equipmentNameSnapshot;

    @Column(name = "equipment_type_snapshot", nullable = false, length = 40)
    private String equipmentTypeSnapshot;

    @Column(name = "pricing_unit_snapshot", nullable = false, length = 20)
    private String pricingUnitSnapshot;

    @Column(name = "unit_price_snapshot", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPriceSnapshot;

    public Long getBookingEquipmentId() { return bookingEquipmentId; }
    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public Long getEquipmentId() { return equipmentId; }
    public void setEquipmentId(Long equipmentId) { this.equipmentId = equipmentId; }
    public String getEquipmentNameSnapshot() { return equipmentNameSnapshot; }
    public void setEquipmentNameSnapshot(String equipmentNameSnapshot) { this.equipmentNameSnapshot = equipmentNameSnapshot; }
    public String getEquipmentTypeSnapshot() { return equipmentTypeSnapshot; }
    public void setEquipmentTypeSnapshot(String equipmentTypeSnapshot) { this.equipmentTypeSnapshot = equipmentTypeSnapshot; }
    public String getPricingUnitSnapshot() { return pricingUnitSnapshot; }
    public void setPricingUnitSnapshot(String pricingUnitSnapshot) { this.pricingUnitSnapshot = pricingUnitSnapshot; }
    public BigDecimal getUnitPriceSnapshot() { return unitPriceSnapshot; }
    public void setUnitPriceSnapshot(BigDecimal unitPriceSnapshot) { this.unitPriceSnapshot = unitPriceSnapshot; }
}
