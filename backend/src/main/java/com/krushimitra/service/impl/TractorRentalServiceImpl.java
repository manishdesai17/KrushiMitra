package com.krushimitra.service.impl;

import com.krushimitra.dto.tractor.*;
import com.krushimitra.entity.*;
import com.krushimitra.exception.DuplicateResourceException;
import com.krushimitra.exception.ResourceNotFoundException;
import com.krushimitra.repository.*;
import com.krushimitra.service.TractorRentalService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Service
public class TractorRentalServiceImpl implements TractorRentalService {

    private static final Set<String> ACTIVE_SLOT_STATUSES = Set.of("PENDING", "ACCEPTED", "CONFIRMED", "IN_PROGRESS");
    private static final Set<String> CONTACT_VISIBLE_STATUSES = Set.of("ACCEPTED", "CONFIRMED", "IN_PROGRESS", "COMPLETED");

    private final FarmerRepository farmerRepository;
    private final TractorOwnerRepository ownerRepository;
    private final TractorRepository tractorRepository;
    private final TractorPhotoRepository photoRepository;
    private final TractorEquipmentRepository equipmentRepository;
    private final TractorBookingRepository bookingRepository;
    private final BookingEquipmentRepository bookingEquipmentRepository;
    private final BookingStatusHistoryRepository statusHistoryRepository;
    private final TractorReviewRepository reviewRepository;
    private final TractorNotificationRepository notificationRepository;

    public TractorRentalServiceImpl(
            FarmerRepository farmerRepository,
            TractorOwnerRepository ownerRepository,
            TractorRepository tractorRepository,
            TractorPhotoRepository photoRepository,
            TractorEquipmentRepository equipmentRepository,
            TractorBookingRepository bookingRepository,
            BookingEquipmentRepository bookingEquipmentRepository,
            BookingStatusHistoryRepository statusHistoryRepository,
            TractorReviewRepository reviewRepository,
            TractorNotificationRepository notificationRepository) {
        this.farmerRepository = farmerRepository;
        this.ownerRepository = ownerRepository;
        this.tractorRepository = tractorRepository;
        this.photoRepository = photoRepository;
        this.equipmentRepository = equipmentRepository;
        this.bookingRepository = bookingRepository;
        this.bookingEquipmentRepository = bookingEquipmentRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.reviewRepository = reviewRepository;
        this.notificationRepository = notificationRepository;
    }

    @Override
    @Transactional
    public OwnerProfileResponse upsertOwnerProfile(Long farmerId, OwnerProfileRequest req) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer not found"));
        TractorOwner owner = ownerRepository.findByFarmerId(farmerId).orElseGet(() -> {
            TractorOwner created = new TractorOwner();
            created.setFarmerId(farmer.getFarmerId());
            return created;
        });
        owner.setFullName(req.fullName().trim());
        owner.setProfilePhoto(req.profilePhoto());
        owner.setMobileNumber(req.mobileNumber().trim());
        owner.setVillage(req.village().trim());
        owner.setTaluka(req.taluka());
        owner.setDistrict(req.district());
        owner.setFullAddress(req.fullAddress());
        owner.setCurrentLocation(req.currentLocation());
        owner.setLatitude(req.latitude());
        owner.setLongitude(req.longitude());
        owner.setAadhaarVerified(req.aadhaarVerified());
        return toOwnerResponse(ownerRepository.save(owner));
    }

    @Override
    @Transactional(readOnly = true)
    public OwnerProfileResponse getMyOwnerProfile(Long farmerId) {
        return ownerRepository.findByFarmerId(farmerId)
                .map(this::toOwnerResponse)
                .orElse(null);
    }

    @Override
    @Transactional(readOnly = true)
    public OwnerDashboardSummaryResponse getOwnerDashboardSummary(Long farmerId) {
        TractorOwner owner = ownerRepository.findByFarmerId(farmerId).orElse(null);
        if (owner == null) {
            return new OwnerDashboardSummaryResponse(0, 0, 0, 0, 0, 0, 0, 0, BigDecimal.ZERO);
        }
        List<Tractor> tractors = tractorRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getOwnerId());
        long available = tractors.stream().filter(Tractor::isAvailable).count();
        long unavailable = tractors.size() - available;
        long totalEquip = tractors.stream()
                .mapToLong(t -> equipmentRepository.findByTractorIdOrderByEquipmentIdAsc(t.getTractorId()).size())
                .sum();
        List<TractorBooking> bookings = bookingRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getOwnerId());
        long pending = bookings.stream().filter(b -> "PENDING".equals(b.getStatus())).count();
        long accepted = bookings.stream().filter(b -> Set.of("ACCEPTED", "CONFIRMED", "IN_PROGRESS").contains(b.getStatus())).count();
        long completed = bookings.stream().filter(b -> "COMPLETED".equals(b.getStatus())).count();
        long cancelled = bookings.stream().filter(b -> Set.of("CANCELLED", "REJECTED").contains(b.getStatus())).count();
        BigDecimal earnings = bookings.stream()
                .filter(b -> "COMPLETED".equals(b.getStatus()))
                .map(TractorBooking::getTotalEstimatedAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new OwnerDashboardSummaryResponse(
                tractors.size(), totalEquip, available, unavailable,
                pending, accepted, completed, cancelled, earnings
        );
    }

    @Override
    @Transactional
    public TractorResponse createTractor(Long farmerId, TractorRequest req) {
        TractorOwner owner = getOrCreateOwnerForFarmer(farmerId);
        Tractor tractor = new Tractor();
        tractor.setOwnerId(owner.getOwnerId());
        applyTractorFields(tractor, req, owner);
        Tractor saved = tractorRepository.save(tractor);
        saveTractorPhotos(saved.getTractorId(), req.photos());
        return toTractorResponse(saved, owner, null, null);
    }

    @Override
    @Transactional
    public TractorResponse updateTractor(Long farmerId, Long tractorId, TractorRequest req) {
        TractorOwner owner = requireOwner(farmerId);
        Tractor tractor = requireOwnedTractor(owner, tractorId);
        applyTractorFields(tractor, req, owner);
        Tractor saved = tractorRepository.save(tractor);
        if (req.photos() != null) {
            photoRepository.deleteByTractorId(tractorId);
            saveTractorPhotos(tractorId, req.photos());
        }
        return toTractorResponse(saved, owner, null, null);
    }

    @Override
    @Transactional
    public TractorResponse toggleTractorAvailability(Long farmerId, Long tractorId) {
        TractorOwner owner = requireOwner(farmerId);
        Tractor tractor = requireOwnedTractor(owner, tractorId);
        tractor.setAvailable(!tractor.isAvailable());
        return toTractorResponse(tractorRepository.save(tractor), owner, null, null);
    }

    @Override
    @Transactional
    public void deleteTractor(Long farmerId, Long tractorId) {
        TractorOwner owner = requireOwner(farmerId);
        Tractor tractor = requireOwnedTractor(owner, tractorId);
        tractorRepository.delete(tractor);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TractorResponse> getMyTractors(Long farmerId) {
        TractorOwner owner = ownerRepository.findByFarmerId(farmerId).orElse(null);
        if (owner == null) return List.of();
        return tractorRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getOwnerId()).stream()
                .map(t -> toTractorResponse(t, owner, null, null))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TractorResponse> listTractors(Double customerLat, Double customerLng, String brand, Integer minHp,
                                              String equipmentType, Boolean availableOnly, String sortBy) {
        List<Tractor> all = tractorRepository.findAllByOrderByCreatedAtDesc();
        List<TractorResponse> result = new ArrayList<>();
        for (Tractor t : all) {
            if (Boolean.TRUE.equals(availableOnly) && !t.isAvailable()) continue;
            if (brand != null && !brand.isBlank() && !t.getBrand().equalsIgnoreCase(brand.trim())) continue;
            if (minHp != null && t.getHorsepower() < minHp) continue;
            TractorOwner owner = ownerRepository.findById(t.getOwnerId()).orElse(null);
            if (owner == null) continue;
            TractorResponse resp = toTractorResponse(t, owner, customerLat, customerLng);
            if (equipmentType != null && !equipmentType.isBlank()) {
                boolean hasEquip = resp.equipments().stream()
                        .anyMatch(e -> e.available() && e.equipmentType().equalsIgnoreCase(equipmentType.trim()));
                if (!hasEquip) continue;
            }
            result.add(resp);
        }

        if ("lowest_price".equalsIgnoreCase(sortBy)) {
            result.sort(Comparator.comparing(TractorResponse::baseHourlyRate));
        } else if ("rating".equalsIgnoreCase(sortBy)) {
            result.sort(Comparator.comparing(TractorResponse::ownerRating).reversed());
        } else if ("nearest".equalsIgnoreCase(sortBy)) {
            result.sort(Comparator.comparing(r -> r.distanceKm() != null ? r.distanceKm() : Double.MAX_VALUE));
        }
        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public TractorResponse getTractorDetails(Long tractorId, Double customerLat, Double customerLng) {
        Tractor tractor = tractorRepository.findById(tractorId)
                .orElseThrow(() -> new ResourceNotFoundException("Tractor not found"));
        TractorOwner owner = ownerRepository.findById(tractor.getOwnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Tractor owner not found"));
        return toTractorResponse(tractor, owner, customerLat, customerLng);
    }

    @Override
    @Transactional
    public TractorEquipmentResponse addEquipment(Long farmerId, Long tractorId, TractorEquipmentRequest req) {
        TractorOwner owner = requireOwner(farmerId);
        requireOwnedTractor(owner, tractorId);
        TractorEquipment eq = new TractorEquipment();
        eq.setTractorId(tractorId);
        applyEquipmentFields(eq, req);
        return toEquipmentResponse(equipmentRepository.save(eq));
    }

    @Override
    @Transactional
    public TractorEquipmentResponse updateEquipment(Long farmerId, Long equipmentId, TractorEquipmentRequest req) {
        TractorOwner owner = requireOwner(farmerId);
        TractorEquipment eq = equipmentRepository.findById(equipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found"));
        requireOwnedTractor(owner, eq.getTractorId());
        applyEquipmentFields(eq, req);
        return toEquipmentResponse(equipmentRepository.save(eq));
    }

    @Override
    @Transactional
    public void deleteEquipment(Long farmerId, Long equipmentId) {
        TractorOwner owner = requireOwner(farmerId);
        TractorEquipment eq = equipmentRepository.findById(equipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found"));
        requireOwnedTractor(owner, eq.getTractorId());
        equipmentRepository.delete(eq);
    }

    @Override
    @Transactional
    public TractorBookingResponse createBooking(Long customerFarmerId, CreateTractorBookingRequest req) {
        Farmer customer = farmerRepository.findById(customerFarmerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer farmer not found"));
        Tractor tractor = tractorRepository.findById(req.tractorId())
                .orElseThrow(() -> new ResourceNotFoundException("Tractor not found"));
        if (!tractor.isAvailable()) {
            throw new IllegalArgumentException("This tractor is currently unavailable");
        }
        TractorOwner owner = ownerRepository.findById(tractor.getOwnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Tractor owner not found"));
        if (Objects.equals(owner.getFarmerId(), customerFarmerId)) {
            throw new IllegalArgumentException("You cannot book your own tractor");
        }

        ensureNoTimeOverlap(tractor.getTractorId(), req.bookingDate(), req.startTime(), req.durationValue(), req.durationUnit(), null);

        List<TractorEquipment> selectedEquipments = new ArrayList<>();
        if (req.equipmentIds() != null && !req.equipmentIds().isEmpty()) {
            for (Long eqId : req.equipmentIds()) {
                TractorEquipment eq = equipmentRepository.findById(eqId)
                        .orElseThrow(() -> new ResourceNotFoundException("Equipment not found: " + eqId));
                if (!Objects.equals(eq.getTractorId(), tractor.getTractorId())) {
                    throw new IllegalArgumentException("Equipment does not belong to selected tractor");
                }
                selectedEquipments.add(eq);
            }
        }

        double dist = computeDistanceKm(
                req.customerLat(), req.customerLng(),
                tractor.getLatitude() != null ? tractor.getLatitude() : owner.getLatitude(),
                tractor.getLongitude() != null ? tractor.getLongitude() : owner.getLongitude()
        );
        BigDecimal distanceBd = BigDecimal.valueOf(dist).setScale(2, RoundingMode.HALF_UP);

        BigDecimal duration = req.durationValue().max(BigDecimal.valueOf(tractor.getMinBookingHours() != null ? tractor.getMinBookingHours() : 1));
        BigDecimal tractorSnapshot = tractor.getBaseHourlyRate().multiply(duration).setScale(2, RoundingMode.HALF_UP);
        BigDecimal equipSnapshot = selectedEquipments.stream()
                .map(eq -> eq.getRentalPrice().multiply(duration))
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal transportSnapshot = (tractor.getTransportCharge() != null ? tractor.getTransportCharge() : BigDecimal.ZERO)
                .add((tractor.getPerKmCharge() != null ? tractor.getPerKmCharge() : BigDecimal.ZERO).multiply(distanceBd))
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = tractorSnapshot.add(equipSnapshot).add(transportSnapshot).setScale(2, RoundingMode.HALF_UP);

        TractorBooking booking = new TractorBooking();
        booking.setTractorId(tractor.getTractorId());
        booking.setOwnerId(owner.getOwnerId());
        booking.setCustomerFarmerId(customerFarmerId);
        booking.setCustomerName(customer.getFullName());
        booking.setCustomerMobile(customer.getMobileNumber());
        booking.setBookingDate(req.bookingDate());
        booking.setStartTime(req.startTime().trim());
        booking.setDurationValue(req.durationValue());
        booking.setDurationUnit(req.durationUnit().trim().toUpperCase());
        booking.setFarmLocation(req.farmLocation().trim());
        booking.setCustomerLat(req.customerLat());
        booking.setCustomerLng(req.customerLng());
        booking.setDistanceKm(distanceBd);
        booking.setTractorPriceSnapshot(tractorSnapshot);
        booking.setEquipmentPriceSnapshot(equipSnapshot);
        booking.setTransportChargeSnapshot(transportSnapshot);
        booking.setTotalEstimatedAmount(total);
        booking.setStatus("PENDING");
        booking.setNotes(req.notes());
        TractorBooking saved = bookingRepository.save(booking);

        for (TractorEquipment eq : selectedEquipments) {
            BookingEquipment be = new BookingEquipment();
            be.setBookingId(saved.getBookingId());
            be.setEquipmentId(eq.getEquipmentId());
            be.setEquipmentNameSnapshot(eq.getEquipmentName());
            be.setEquipmentTypeSnapshot(eq.getEquipmentType());
            be.setPricingUnitSnapshot(eq.getPricingUnit());
            be.setUnitPriceSnapshot(eq.getRentalPrice());
            bookingEquipmentRepository.save(be);
        }

        recordHistory(saved.getBookingId(), "PENDING", customerFarmerId, "Booking request created");
        sendNotification(owner.getFarmerId(), saved.getBookingId(),
                "New Tractor Booking Request",
                customer.getFullName() + " requested " + tractor.getTractorName() + " for " + req.bookingDate() + " at " + req.startTime(),
                "NEW_BOOKING");

        return toBookingResponse(saved, customerFarmerId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TractorBookingResponse> getCustomerBookings(Long customerFarmerId) {
        return bookingRepository.findByCustomerFarmerIdOrderByCreatedAtDesc(customerFarmerId).stream()
                .map(b -> toBookingResponse(b, customerFarmerId))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TractorBookingResponse> getOwnerBookings(Long ownerFarmerId) {
        TractorOwner owner = ownerRepository.findByFarmerId(ownerFarmerId).orElse(null);
        if (owner == null) return List.of();
        return bookingRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getOwnerId()).stream()
                .map(b -> toBookingResponse(b, ownerFarmerId))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public TractorBookingResponse getBookingDetails(Long farmerId, Long bookingId) {
        TractorBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        TractorOwner owner = ownerRepository.findById(booking.getOwnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));
        if (!Objects.equals(booking.getCustomerFarmerId(), farmerId) && !Objects.equals(owner.getFarmerId(), farmerId)) {
            throw new AccessDeniedException("Not authorized to view this booking");
        }
        return toBookingResponse(booking, farmerId);
    }

    @Override
    @Transactional
    public TractorBookingResponse updateBookingStatus(Long farmerId, Long bookingId, UpdateBookingStatusRequest req) {
        TractorBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        TractorOwner owner = ownerRepository.findById(booking.getOwnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));
        boolean isOwner = Objects.equals(owner.getFarmerId(), farmerId);
        boolean isCustomer = Objects.equals(booking.getCustomerFarmerId(), farmerId);
        if (!isOwner && !isCustomer) {
            throw new AccessDeniedException("Not authorized to update this booking");
        }

        String next = req.status().trim().toUpperCase();
        String current = booking.getStatus();

        if ("CANCELLED".equals(next)) {
            if (!Set.of("PENDING", "ACCEPTED", "CONFIRMED").contains(current)) {
                throw new IllegalArgumentException("Booking cannot be cancelled in status: " + current);
            }
            booking.setStatus("CANCELLED");
            booking.setCancellationReason(req.note());
            bookingRepository.save(booking);
            recordHistory(bookingId, "CANCELLED", farmerId, req.note() != null ? req.note() : "Booking cancelled");
            Long targetRecipient = isCustomer ? owner.getFarmerId() : booking.getCustomerFarmerId();
            sendNotification(targetRecipient, bookingId, "Booking Cancelled",
                    "Booking #" + bookingId + " was cancelled.", "BOOKING_CANCELLED");
            return toBookingResponse(booking, farmerId);
        }

        if (!isOwner) {
            throw new AccessDeniedException("Only the tractor owner can change status to " + next);
        }

        if ("ACCEPTED".equals(next) || "CONFIRMED".equals(next)) {
            ensureNoTimeOverlap(booking.getTractorId(), booking.getBookingDate(), booking.getStartTime(),
                    booking.getDurationValue(), booking.getDurationUnit(), bookingId);
        }

        booking.setStatus(next);
        bookingRepository.save(booking);
        recordHistory(bookingId, next, farmerId, req.note());

        String title = switch (next) {
            case "ACCEPTED" -> "Booking Accepted";
            case "REJECTED" -> "Booking Rejected";
            case "IN_PROGRESS" -> "Work Started";
            case "COMPLETED" -> "Work Completed";
            default -> "Booking Updated";
        };
        sendNotification(booking.getCustomerFarmerId(), bookingId, title,
                "Your tractor booking #" + bookingId + " is now " + next, "BOOKING_" + next);

        return toBookingResponse(booking, farmerId);
    }

    @Override
    @Transactional
    public TractorReviewResponse addReview(Long customerFarmerId, Long bookingId, CreateReviewRequest req) {
        TractorBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        if (!Objects.equals(booking.getCustomerFarmerId(), customerFarmerId)) {
            throw new AccessDeniedException("Only the booking customer can leave a review");
        }
        if (!"COMPLETED".equals(booking.getStatus())) {
            throw new IllegalArgumentException("Reviews can only be submitted for completed bookings");
        }
        if (reviewRepository.findByBookingId(bookingId).isPresent()) {
            throw new DuplicateResourceException("Review already submitted for this booking");
        }

        TractorReview review = new TractorReview();
        review.setBookingId(bookingId);
        review.setTractorId(booking.getTractorId());
        review.setOwnerId(booking.getOwnerId());
        review.setCustomerFarmerId(customerFarmerId);
        review.setRating(req.rating());
        review.setReviewText(req.reviewText());
        TractorReview saved = reviewRepository.save(review);

        List<TractorReview> ownerReviews = reviewRepository.findByOwnerIdOrderByCreatedAtDesc(booking.getOwnerId());
        double avg = ownerReviews.stream().mapToInt(TractorReview::getRating).average().orElse(5.0);
        TractorOwner owner = ownerRepository.findById(booking.getOwnerId()).orElse(null);
        if (owner != null) {
            owner.setAverageRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
            owner.setTotalRatings(ownerReviews.size());
            ownerRepository.save(owner);
        }

        return new TractorReviewResponse(
                saved.getReviewId(), saved.getBookingId(), saved.getTractorId(),
                saved.getOwnerId(), saved.getCustomerFarmerId(), saved.getRating(),
                saved.getReviewText(), saved.getCreatedAt()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<TractorNotificationResponse> getMyNotifications(Long farmerId) {
        return notificationRepository.findByRecipientFarmerIdOrderByCreatedAtDesc(farmerId).stream()
                .map(n -> new TractorNotificationResponse(
                        n.getNotificationId(), n.getRecipientFarmerId(), n.getBookingId(),
                        n.getTitle(), n.getMessage(), n.getNotificationType(), n.isRead(), n.getCreatedAt()))
                .toList();
    }

    @Override
    @Transactional
    public void markNotificationRead(Long farmerId, Long notificationId) {
        TractorNotification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!Objects.equals(notification.getRecipientFarmerId(), farmerId)) {
            throw new AccessDeniedException("Not authorized");
        }
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    private TractorOwner getOrCreateOwnerForFarmer(Long farmerId) {
        return ownerRepository.findByFarmerId(farmerId).orElseGet(() -> {
            Farmer farmer = farmerRepository.findById(farmerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Farmer not found"));
            TractorOwner created = new TractorOwner();
            created.setFarmerId(farmer.getFarmerId());
            created.setFullName(farmer.getFullName());
            created.setMobileNumber(farmer.getMobileNumber());
            created.setVillage(farmer.getVillage());
            created.setTaluka(farmer.getTaluka());
            created.setDistrict(farmer.getDistrict());
            created.setCurrentLocation(farmer.getVillage() + ", " + farmer.getDistrict());
            return ownerRepository.save(created);
        });
    }

    private TractorOwner requireOwner(Long farmerId) {
        return ownerRepository.findByFarmerId(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("Tractor owner profile not found"));
    }

    private Tractor requireOwnedTractor(TractorOwner owner, Long tractorId) {
        Tractor tractor = tractorRepository.findById(tractorId)
                .orElseThrow(() -> new ResourceNotFoundException("Tractor not found"));
        if (!Objects.equals(tractor.getOwnerId(), owner.getOwnerId())) {
            throw new AccessDeniedException("You do not own this tractor");
        }
        return tractor;
    }

    private void applyTractorFields(Tractor t, TractorRequest req, TractorOwner owner) {
        t.setTractorName(req.tractorName().trim());
        t.setBrand(req.brand().trim());
        t.setModel(req.model().trim());
        t.setHorsepower(req.horsepower());
        t.setManufacturingYear(req.manufacturingYear());
        t.setRegistrationNumber(req.registrationNumber().trim().toUpperCase());
        t.setDescription(req.description());
        t.setAvailable(req.available());
        t.setBaseHourlyRate(req.baseHourlyRate());
        t.setMinBookingHours(req.minBookingHours() != null ? req.minBookingHours() : 1);
        t.setExtraHourlyCharge(req.extraHourlyCharge() != null ? req.extraHourlyCharge() : BigDecimal.ZERO);
        t.setPerKmCharge(req.perKmCharge() != null ? req.perKmCharge() : BigDecimal.ZERO);
        t.setTransportCharge(req.transportCharge() != null ? req.transportCharge() : BigDecimal.ZERO);
        t.setOperatorIncluded(req.operatorIncluded());
        t.setFuelIncluded(req.fuelIncluded());
        t.setRentalConditions(req.rentalConditions());
        t.setCurrentLocation(req.currentLocation() != null && !req.currentLocation().isBlank()
                ? req.currentLocation().trim()
                : owner.getCurrentLocation());
        t.setLatitude(req.latitude() != null ? req.latitude() : owner.getLatitude());
        t.setLongitude(req.longitude() != null ? req.longitude() : owner.getLongitude());
    }

    private void saveTractorPhotos(Long tractorId, List<String> photos) {
        if (photos == null || photos.isEmpty()) return;
        for (int i = 0; i < photos.size(); i++) {
            String url = photos.get(i);
            if (url == null || url.isBlank()) continue;
            TractorPhoto photo = new TractorPhoto();
            photo.setTractorId(tractorId);
            photo.setPhotoUrl(url.trim());
            photo.setSortOrder(i);
            photoRepository.save(photo);
        }
    }

    private void applyEquipmentFields(TractorEquipment eq, TractorEquipmentRequest req) {
        eq.setEquipmentType(req.equipmentType().trim().toUpperCase());
        eq.setEquipmentName(req.equipmentName().trim());
        eq.setPhotoUrl(req.photoUrl());
        eq.setDescription(req.description());
        eq.setRentalPrice(req.rentalPrice());
        eq.setComboHourlyRate(req.comboHourlyRate());
        eq.setPricingUnit(req.pricingUnit().trim().toUpperCase());
        eq.setAvailable(req.available());
    }

    private void ensureNoTimeOverlap(Long tractorId, java.time.LocalDate date, String startTime,
                                     BigDecimal durationValue, String durationUnit, Long excludeBookingId) {
        int newStartMin = parseTimeMinutes(startTime);
        int newDurationMin = "PER_DAY".equalsIgnoreCase(durationUnit)
                ? durationValue.multiply(BigDecimal.valueOf(8 * 60)).intValue()
                : durationValue.multiply(BigDecimal.valueOf(60)).intValue();
        int newEndMin = newStartMin + Math.max(60, newDurationMin);

        List<TractorBooking> existing = bookingRepository.findByTractorIdAndBookingDateAndStatusIn(
                tractorId, date, new ArrayList<>(ACTIVE_SLOT_STATUSES));
        for (TractorBooking b : existing) {
            if (excludeBookingId != null && Objects.equals(b.getBookingId(), excludeBookingId)) continue;
            int exStart = parseTimeMinutes(b.getStartTime());
            int exDur = "PER_DAY".equalsIgnoreCase(b.getDurationUnit())
                    ? b.getDurationValue().multiply(BigDecimal.valueOf(8 * 60)).intValue()
                    : b.getDurationValue().multiply(BigDecimal.valueOf(60)).intValue();
            int exEnd = exStart + Math.max(60, exDur);
            if (newStartMin < exEnd && newEndMin > exStart) {
                throw new DuplicateResourceException("This tractor is already booked for an overlapping time slot on " + date);
            }
        }
    }

    private int parseTimeMinutes(String hhmm) {
        if (hhmm == null || !hhmm.contains(":")) return 8 * 60;
        String[] parts = hhmm.trim().split(":");
        try {
            int h = Integer.parseInt(parts[0]);
            int m = Integer.parseInt(parts[1]);
            return h * 60 + m;
        } catch (NumberFormatException ex) {
            return 8 * 60;
        }
    }

    private double computeDistanceKm(Double lat1, Double lon1, Double lat2, Double lon2) {
        if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return 0.0;
        double earthRadiusKm = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(earthRadiusKm * c * 10.0) / 10.0;
    }

    private void recordHistory(Long bookingId, String status, Long farmerId, String note) {
        BookingStatusHistory history = new BookingStatusHistory();
        history.setBookingId(bookingId);
        history.setStatus(status);
        history.setChangedByFarmerId(farmerId);
        history.setNote(note);
        statusHistoryRepository.save(history);
    }

    private void sendNotification(Long recipientFarmerId, Long bookingId, String title, String message, String type) {
        TractorNotification notification = new TractorNotification();
        notification.setRecipientFarmerId(recipientFarmerId);
        notification.setBookingId(bookingId);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setNotificationType(type);
        notificationRepository.save(notification);
    }

    private OwnerProfileResponse toOwnerResponse(TractorOwner owner) {
        return new OwnerProfileResponse(
                owner.getOwnerId(), owner.getFarmerId(), owner.getFullName(), owner.getProfilePhoto(),
                owner.getMobileNumber(), owner.getVillage(), owner.getTaluka(), owner.getDistrict(),
                owner.getFullAddress(), owner.getCurrentLocation(), owner.getLatitude(), owner.getLongitude(),
                owner.isAadhaarVerified(), owner.getAverageRating(), owner.getTotalRatings()
        );
    }

    private TractorEquipmentResponse toEquipmentResponse(TractorEquipment eq) {
        return new TractorEquipmentResponse(
                eq.getEquipmentId(), eq.getTractorId(), eq.getEquipmentType(), eq.getEquipmentName(),
                eq.getPhotoUrl(), eq.getDescription(), eq.getRentalPrice(), eq.getComboHourlyRate(),
                eq.getPricingUnit(), eq.isAvailable()
        );
    }

    private TractorResponse toTractorResponse(Tractor t, TractorOwner owner, Double customerLat, Double customerLng) {
        List<String> photos = photoRepository.findByTractorIdOrderBySortOrderAsc(t.getTractorId()).stream()
                .map(TractorPhoto::getPhotoUrl)
                .toList();
        List<TractorEquipmentResponse> equipments = equipmentRepository.findByTractorIdOrderByEquipmentIdAsc(t.getTractorId()).stream()
                .map(this::toEquipmentResponse)
                .toList();
        Double tLat = t.getLatitude() != null ? t.getLatitude() : owner.getLatitude();
        Double tLng = t.getLongitude() != null ? t.getLongitude() : owner.getLongitude();
        Double dist = (customerLat != null && customerLng != null && tLat != null && tLng != null)
                ? computeDistanceKm(customerLat, customerLng, tLat, tLng)
                : null;
        return new TractorResponse(
                t.getTractorId(), owner.getOwnerId(), owner.getFarmerId(),
                t.getTractorName(), t.getBrand(), t.getModel(), t.getHorsepower(),
                t.getManufacturingYear(), t.getRegistrationNumber(), t.getDescription(),
                t.isAvailable(), t.getBaseHourlyRate(), t.getMinBookingHours(),
                t.getExtraHourlyCharge(), t.getPerKmCharge(), t.getTransportCharge(),
                t.isOperatorIncluded(), t.isFuelIncluded(), t.getRentalConditions(),
                t.getCurrentLocation(), tLat, tLng, dist,
                owner.getFullName(), owner.getProfilePhoto(), owner.getAverageRating(),
                owner.getTotalRatings(), owner.getVillage(), owner.getTaluka(), owner.getDistrict(),
                owner.isAadhaarVerified(), photos, equipments
        );
    }

    private TractorBookingResponse toBookingResponse(TractorBooking b, Long viewerFarmerId) {
        Tractor tractor = tractorRepository.findById(b.getTractorId()).orElse(null);
        TractorOwner owner = ownerRepository.findById(b.getOwnerId()).orElse(null);
        List<String> photos = photoRepository.findByTractorIdOrderBySortOrderAsc(b.getTractorId()).stream()
                .map(TractorPhoto::getPhotoUrl)
                .toList();
        List<TractorBookingResponse.BookingEquipmentItem> equipments = bookingEquipmentRepository.findByBookingId(b.getBookingId()).stream()
                .map(be -> new TractorBookingResponse.BookingEquipmentItem(
                        be.getEquipmentId(), be.getEquipmentNameSnapshot(), be.getEquipmentTypeSnapshot(),
                        be.getPricingUnitSnapshot(), be.getUnitPriceSnapshot()))
                .toList();
        List<TractorBookingResponse.BookingStatusEvent> history = statusHistoryRepository.findByBookingIdOrderByCreatedAtAsc(b.getBookingId()).stream()
                .map(h -> new TractorBookingResponse.BookingStatusEvent(h.getStatus(), h.getNote(), h.getCreatedAt()))
                .toList();
        TractorReview review = reviewRepository.findByBookingId(b.getBookingId()).orElse(null);

        boolean revealContact = CONTACT_VISIBLE_STATUSES.contains(b.getStatus());
        boolean isOwner = owner != null && Objects.equals(owner.getFarmerId(), viewerFarmerId);
        boolean isCustomer = Objects.equals(b.getCustomerFarmerId(), viewerFarmerId);

        String visibleOwnerMobile = (revealContact || isOwner) && owner != null ? owner.getMobileNumber() : null;
        String visibleCustomerMobile = (revealContact || isCustomer) ? b.getCustomerMobile() : null;

        return new TractorBookingResponse(
                b.getBookingId(), b.getTractorId(),
                tractor != null ? tractor.getTractorName() : "Tractor",
                tractor != null ? tractor.getBrand() : "",
                tractor != null ? tractor.getModel() : "",
                photos.isEmpty() ? null : photos.get(0),
                b.getOwnerId(), owner != null ? owner.getFarmerId() : null,
                owner != null ? owner.getFullName() : "", visibleOwnerMobile,
                b.getCustomerFarmerId(), b.getCustomerName(), visibleCustomerMobile,
                b.getBookingDate(), b.getStartTime(), b.getDurationValue(), b.getDurationUnit(),
                b.getFarmLocation(), b.getCustomerLat(), b.getCustomerLng(),
                tractor != null ? tractor.getLatitude() : null,
                tractor != null ? tractor.getLongitude() : null,
                b.getDistanceKm(), b.getTractorPriceSnapshot(), b.getEquipmentPriceSnapshot(),
                b.getTransportChargeSnapshot(), b.getTotalEstimatedAmount(),
                b.getStatus(), b.getNotes(), b.getCancellationReason(), b.getCreatedAt(),
                equipments, history,
                review != null ? review.getRating() : null,
                review != null ? review.getReviewText() : null
        );
    }
}
