package com.example.geminiapi.model;

public class Apimodel {

    private Long id;
    private String prompt;
    private String response;

    public Apimodel() {}

    public Apimodel(Long id, String prompt, String response) {
        this.id = id;
        this.prompt = prompt;
        this.response = response;
    }

    public Long getId() {
        return id;
    }

    public String getPrompt() {
        return prompt;
    }

    public String getResponse() {
        return response;
    }
}
