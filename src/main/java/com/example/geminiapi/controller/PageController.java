package com.example.geminiapi.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PageController {

    @GetMapping("/")
    public String home() {
        // Redirect to static index.html under src/main/resources/static
        return "redirect:/index.html";
    }
}
