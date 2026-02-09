package com.example.geminiapi.controller;

import com.example.geminiapi.dto.ChatRequest;
import com.example.geminiapi.dto.ChatResponse;
import com.example.geminiapi.service.GeminiService;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final GeminiService geminiService;

    public ChatController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @PostMapping
    public ChatResponse chat(@RequestBody ChatRequest request) {
        String reply = geminiService.getResponse(request.getMessage());
        return new ChatResponse(reply);
    }
}
