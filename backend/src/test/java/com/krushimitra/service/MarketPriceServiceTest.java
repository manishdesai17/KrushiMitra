package com.krushimitra.service;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class MarketPriceServiceTest {

    @Test
    void fetchesAndSortsLiveMandiPricesWithoutRequiringApiKey() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        MarketPriceService service = new MarketPriceService(
                builder.baseUrl("https://api.dharun.dev").build(), "");

        server.expect(request -> assertEquals("/v1/mandi", request.getURI().getPath()))
                .andExpect(method(HttpMethod.GET))
                .andExpect(request -> {
                    assertFalse(request.getHeaders().containsHeader(HttpHeaders.AUTHORIZATION));
                    String query = URLDecoder.decode(request.getURI().getRawQuery(), StandardCharsets.UTF_8);
                    assertTrue(query.contains("commodity=Potato"));
                    assertTrue(query.contains("state=Gujarat"));
                    assertTrue(query.contains("district=Rajkot"));
                    assertFalse(query.contains("api-key"));
                })
                .andRespond(withSuccess("""
                        {"data":[
                          {"date":"2026-11-29","state":"Gujarat","district":"Rajkot","market":"Gondal APMC",
                           "commodity":"Potato","variety":"Local","grade":"FAQ","min_price":600,"max_price":1250,"modal_price":925},
                          {"date":"2026-11-29","state":"Gujarat","district":"Navsari","market":"Navsari APMC",
                           "commodity":"Potato","variety":"Potato","grade":"Grade A","min_price":700,"max_price":1900,"modal_price":1300}
                        ]}
                        """, MediaType.APPLICATION_JSON));

        var records = service.search("Potato", "Gujarat", "Rajkot", "");

        assertEquals(2, records.size());
        assertEquals("Navsari APMC", records.get(0).market());
        assertEquals("2026-11-29", records.get(0).arrivalDate());
        assertEquals(0, records.get(0).modalPrice().compareTo(new BigDecimal("1300")));
        assertEquals("Gondal APMC", records.get(1).market());
        server.verify();
    }

    @Test
    void reportsBadGatewayWhenUpstreamFailsInsteadOfReturningFakePrices() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        MarketPriceService service = new MarketPriceService(
                builder.baseUrl("https://api.dharun.dev").build(), "");

        server.expect(request -> assertEquals("/v1/mandi", request.getURI().getPath()))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withServerError());

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.search("Potato", "Gujarat", "", ""));

        assertEquals(HttpStatus.BAD_GATEWAY, exception.getStatusCode());
        server.verify();
    }

    @Test
    void requiresCommodityFilter() {
        MarketPriceService service = new MarketPriceService(
                RestClient.builder().baseUrl("https://api.dharun.dev").build(), "");

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.search("   ", "Gujarat", "", ""));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
    }
}
