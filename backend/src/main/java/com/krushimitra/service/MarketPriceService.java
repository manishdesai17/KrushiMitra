package com.krushimitra.service;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.krushimitra.dto.market.MarketPriceResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Duration;
import java.util.Comparator;
import java.util.List;

@Service
public class MarketPriceService {

    private static final String BASE_URL = "https://api.dharun.dev";
    private static final String RESOURCE_PATH = "/v1/mandi";
    private static final int MAX_RESULTS = 100;

    private final RestClient restClient;
    private final String apiKey;

    @Autowired
    public MarketPriceService(@Value("${app.market.api-key:}") String apiKey) {
        this(RestClient.builder()
                .baseUrl(BASE_URL)
                .requestFactory(createRequestFactory())
                .build(), apiKey);
    }

    MarketPriceService(RestClient restClient, String apiKey) {
        this.restClient = restClient;
        this.apiKey = apiKey == null ? "" : apiKey.strip();
    }

    private static SimpleClientHttpRequestFactory createRequestFactory() {
        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(5));
        requestFactory.setReadTimeout(Duration.ofSeconds(15));
        return requestFactory;
    }

    public List<MarketPriceResponse> search(String commodity, String state,
                                            String district, String market) {
        requireFilter(commodity, "commodity");
        validateOptionalFilter(state, "state");
        validateOptionalFilter(district, "district");
        validateOptionalFilter(market, "market");

        MandiApiResponse response;
        try {
            var requestSpec = restClient.get()
                    .uri(uriBuilder -> {
                        uriBuilder.path(RESOURCE_PATH)
                                .queryParam("commodity", commodity.strip())
                                .queryParam("limit", MAX_RESULTS);
                        if (state != null && !state.isBlank()) {
                            uriBuilder.queryParam("state", state.strip());
                        }
                        if (district != null && !district.isBlank()) {
                            uriBuilder.queryParam("district", district.strip());
                        }
                        if (market != null && !market.isBlank()) {
                            uriBuilder.queryParam("market", market.strip());
                        }
                        return uriBuilder.build();
                    });
            if (!apiKey.isBlank()) {
                requestSpec.header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey);
            }
            response = requestSpec
                    .retrieve()
                    .body(MandiApiResponse.class);
        } catch (RestClientResponseException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "The live mandi price service is temporarily unavailable.", exception);
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Could not read the live mandi price response.", exception);
        }

        if (response == null || response.data() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "The live mandi price service returned an invalid response.");
        }

        return response.data().stream()
                .map(record -> new MarketPriceResponse(
                        record.state(),
                        record.district(),
                        record.market(),
                        record.commodity(),
                        resolveVariety(record.variety(), record.grade()),
                        record.date(),
                        record.minPrice(),
                        record.maxPrice(),
                        record.modalPrice()))
                .sorted(Comparator.comparing(
                        MarketPriceResponse::modalPrice,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(MAX_RESULTS)
                .toList();
    }

    private String resolveVariety(String variety, String grade) {
        if (variety != null && !variety.isBlank()) {
            return variety;
        }
        return grade != null ? grade : "";
    }

    private void requireFilter(String value, String name) {
        if (value == null || value.isBlank() || value.length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    name + " must be between 1 and 100 characters.");
        }
    }

    private void validateOptionalFilter(String value, String name) {
        if (value != null && value.length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    name + " must be at most 100 characters.");
        }
    }

    private record MandiApiResponse(List<MandiPriceRecord> data) {
    }

    private record MandiPriceRecord(
            String date,
            String state,
            String district,
            String market,
            String commodity,
            String variety,
            String grade,
            @JsonProperty("min_price") BigDecimal minPrice,
            @JsonProperty("max_price") BigDecimal maxPrice,
            @JsonProperty("modal_price") BigDecimal modalPrice) {
    }
}
