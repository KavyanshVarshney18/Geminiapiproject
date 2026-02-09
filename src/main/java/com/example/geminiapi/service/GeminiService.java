package com.example.geminiapi.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
public class GeminiService {

    // Using OpenRouter key stored under gemini.api.key
    @Value("${gemini.api.key}")
    private String apiKey;

    // OpenRouter chat completions endpoint
    private static final String OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

    // Choose any OpenRouter-supported model you like
    // Example: a Gemini model offered via OpenRouter
    private static final String MODEL = "google/gemini-2.0-flash-exp";

    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper mapper = new ObjectMapper();

    public String getResponse(String userMessage) {
        try {
            // JSON body for OpenRouter chat completions
            String requestBody = """
            {
              "model": "%s",
              "messages": [
                {
                  "role": "user",
                  "content": "%s"
                }
              ]
            }
            """.formatted(MODEL, userMessage.replace("\"", "\\\""));

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(OPENROUTER_URL))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + apiKey)
                    // Optional but recommended headers for OpenRouter
                    .header("HTTP-Referer", "http://localhost:8080")
                    .header("X-Title", "Spring Boot Gemini Chatbot")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response =
                    httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            // Handle HTTP error codes with helpful messages
            if (response.statusCode() >= 400) {
                try {
                    JsonNode errorJson = mapper.readTree(response.body());
                    JsonNode errorNode = errorJson.get("error");
                    if (errorNode != null && errorNode.get("message") != null) {
                        return "OpenRouter API error: " + errorNode.get("message").asText();
                    }
                } catch (Exception ignored) {
                    // fall through to generic message below
                }
                return "OpenRouter API error (HTTP " + response.statusCode() + ")";
            }

            JsonNode json = mapper.readTree(response.body());
            JsonNode choices = json.path("choices");
            if (!choices.isArray() || choices.isEmpty()) {
                return "No response from OpenRouter model.";
            }

            JsonNode messageNode = choices.get(0).path("message");
            JsonNode contentNode = messageNode.path("content");

            if (contentNode.isMissingNode()) {
                return "Unexpected response format from OpenRouter.";
            }

            return contentNode.asText();

        } catch (Exception e) {
            return "Error communicating with OpenRouter: " + e.getMessage();
        }
    }
}
