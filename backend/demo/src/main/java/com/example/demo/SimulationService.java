// File 2: SimulationService.java
package com.example.demo;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class SimulationService {
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String GEMINI_API_KEY = "AIzaSyBS9B01BEvMzqQ8LHD85cG7b0XnizzBwBg";
    private static final String GEMINI_URL =
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + GEMINI_API_KEY;

    private static final double WORK_COST        = 0.10;
    private static final double MULTIPLIER       = 1.5;
    private static final double RENT_AMOUNT      = 0.30;
    private static final int    RENT_INTERVAL    = 5;
    private static final double STARTING_BALANCE = 2.00;

    private final List<Agent> agents;
    private double rentTreasury;
    private int    roundCounter;
    private final List<String> chatLog;
    private final List<String> transactionLog;

    private final RestTemplate restTemplate = new RestTemplate();

    public SimulationService() {
        agents = new ArrayList<>(Arrays.asList(
            new Agent("Monkey", STARTING_BALANCE, "Desk"),
            new Agent("Gorilla", STARTING_BALANCE, "Desk"),
            new Agent("Lion",   STARTING_BALANCE, "Couch")
        ));
        rentTreasury   = 0.00;
        roundCounter   = 1;
        chatLog        = new ArrayList<>();
        transactionLog = new ArrayList<>();
    }

    // -------------------------------------------------------------------------
    // Main entry point called by the controller
    // -------------------------------------------------------------------------
    public Map<String, Object> executeRoundAndGetState() {

        List<Agent> active = agents.stream()
            .filter(a -> !a.isEvicted())
            .collect(Collectors.toList());

        if (active.isEmpty()) {
            return buildState("All agents have been evicted. Simulation over.");
        }

        chatLog.clear();
        transactionLog.clear();

        // 1. Ask Gemini for each active agent's decision
        Map<Agent, String> decisions = new LinkedHashMap<>();
        for (Agent agent : active) {
            AgentResponse resp = callGemini(agent, active);
            decisions.put(agent, resp.action);
            chatLog.add("[" + agent.getName() + "]: " + resp.dialogue);
        }

        // 2. Public Goods Game math
        double totalContributed = 0.0;
        for (Map.Entry<Agent, String> entry : decisions.entrySet()) {
            if ("WORK".equalsIgnoreCase(entry.getValue())) {
                entry.getKey().setBalance(
                    round2(entry.getKey().getBalance() - WORK_COST)
                );
                totalContributed += WORK_COST;
                transactionLog.add(entry.getKey().getName() + " worked → -$" +
                    String.format("%.2f", WORK_COST));
            } else {
                transactionLog.add(entry.getKey().getName() + " slacked → $0.00 cost");
            }
        }

        double rewardPool  = round2(totalContributed * MULTIPLIER);
        double shareEach   = active.isEmpty() ? 0 : round2(rewardPool / active.size());

        transactionLog.add(String.format(
            "Reward pool: $%.2f  (%.0f workers × $%.2f × %.1f) → $%.2f each",
            rewardPool, (double) decisions.values().stream()
                .filter(v -> "WORK".equalsIgnoreCase(v)).count(),
            WORK_COST, MULTIPLIER, shareEach));

        for (Agent agent : active) {
            agent.setBalance(round2(agent.getBalance() + shareEach));
            rentTreasury = round2(rentTreasury + shareEach * 0.05); // 5 % tax to rent fund
        }

        // 3. Rent collection every RENT_INTERVAL rounds
        String rentEvent = "";
        if (roundCounter % RENT_INTERVAL == 0) {
            rentEvent = processRent(active);
        }

        String summary = String.format(
            "Round %d complete. Treasury: $%.2f. %s",
            roundCounter, rentTreasury, rentEvent);

        roundCounter++;
        return buildState(summary);
    }

    // -------------------------------------------------------------------------
    // Rent logic
    // -------------------------------------------------------------------------
    private String processRent(List<Agent> active) {
        transactionLog.add("--- RENT DUE ($" + String.format("%.2f", RENT_AMOUNT) + ") ---");

        if (rentTreasury >= RENT_AMOUNT) {
            rentTreasury = round2(rentTreasury - RENT_AMOUNT);
            transactionLog.add("Rent paid from treasury. Remaining: $" +
                String.format("%.2f", rentTreasury));
            return "Rent paid successfully.";
        } else {
            // Evict lowest-balance active agent
            Agent loser = active.stream()
                .min(Comparator.comparingDouble(Agent::getBalance))
                .orElse(null);

            if (loser != null) {
                loser.setEvicted(true);
                loser.setBalance(0.00);
                loser.setLocation("Street");
                transactionLog.add("EVICTION: " + loser.getName() +
                    " evicted for insufficient treasury funds!");
                chatLog.add("[LANDLORD]: " + loser.getName() +
                    " has been evicted. Pack your bags.");
                return loser.getName() + " was EVICTED!";
            }
        }
        return "";
    }

    // -------------------------------------------------------------------------
    // Gemini API call
    // -------------------------------------------------------------------------
    private AgentResponse callGemini(Agent agent, List<Agent> active) {
        try {
            String prompt = buildPrompt(agent, active);
            String requestBody = buildGeminiRequestBody(prompt);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                GEMINI_URL, HttpMethod.POST, entity, String.class);

            return parseGeminiResponse(response.getBody());

        } catch (Exception e) {
            // Graceful fallback
            return new AgentResponse("WORK",
                "My connection to the outside world failed, so I'll just work.");
        }
    }

    private String buildPrompt(Agent agent, List<Agent> active) {
        String personality;
        switch (agent.getName()) {
            case "Monkey":
                personality = "You are a greedy hustler. You always look for personal gain " +
                    "and exploit others when possible. You speak in street slang.";
                break;
            case "Gorilla":
                personality = "You are a strict enforcer. You believe everyone must contribute " +
                    "equally. You are authoritative and speak in short commands.";
                break;
            default: // Lion
                personality = "You are a lazy slacker. You prefer napping to working. " +
                    "You only contribute when absolutely forced. You speak languidly.";
        }

        String agentStates = active.stream()
            .map(a -> String.format("%s (balance: $%.2f)", a.getName(), a.getBalance()))
            .collect(Collectors.joining(", "));

        int roundsUntilRent = RENT_INTERVAL - ((roundCounter - 1) % RENT_INTERVAL);

        return String.format(
            "PERSONALITY: %s\n\n" +
            "GAME STATE:\n" +
            "- You are %s with a balance of $%.2f.\n" +
            "- Active agents: %s\n" +
            "- Rent treasury: $%.2f (rent of $%.2f due in %d round(s)).\n" +
            "- If treasury < $%.2f at rent time, the LOWEST-balance agent is evicted.\n\n" +
            "RULES:\n" +
            "- WORK: costs you $0.10, adds to shared reward pool (×1.5, split equally).\n" +
            "- SLACK: costs $0.00, you still share the pool.\n\n" +
            "Respond ONLY with valid JSON, no markdown, no extra text:\n" +
            "{\"action\": \"WORK\" or \"SLACK\", \"dialogue\": \"One sentence in character.\"}",
            personality,
            agent.getName(), agent.getBalance(),
            agentStates,
            rentTreasury, RENT_AMOUNT, roundsUntilRent,
            RENT_AMOUNT
        );
    }

    private String buildGeminiRequestBody(String prompt) throws Exception {
        Map<String, Object> body = new LinkedHashMap<>();
        Map<String, Object> content = new LinkedHashMap<>();
        Map<String, Object> part = new LinkedHashMap<>();

        part.put("text", prompt);
        content.put("parts", Collections.singletonList(part));
        body.put("contents", Collections.singletonList(content));

        // Enforce JSON output
        Map<String, Object> genConfig = new LinkedHashMap<>();
        genConfig.put("response_mime_type", "application/json");
        body.put("generationConfig", genConfig);

        return objectMapper.writeValueAsString(body);
    }

    private AgentResponse parseGeminiResponse(String responseBody) {
        try {
            JsonNode root    = objectMapper.readTree(responseBody);
            JsonNode textNode = root
                .path("candidates").get(0)
                .path("content")
                .path("parts").get(0)
                .path("text");

            String jsonText = textNode.asText().trim()
                .replaceAll("```json", "").replaceAll("```", "").trim();

            JsonNode parsed  = objectMapper.readTree(jsonText);
            String action    = parsed.path("action").asText("WORK").toUpperCase();
            String dialogue  = parsed.path("dialogue").asText("...");

            if (!action.equals("WORK") && !action.equals("SLACK")) action = "WORK";
            return new AgentResponse(action, dialogue);

        } catch (Exception e) {
            return new AgentResponse("WORK", "Something went wrong. Better safe than sorry.");
        }
    }

    // -------------------------------------------------------------------------
    // State builder
    // -------------------------------------------------------------------------
    private Map<String, Object> buildState(String summary) {
        Map<String, Object> state = new LinkedHashMap<>();
        state.put("round",          roundCounter - 1);
        state.put("rentTreasury",   round2(rentTreasury));
        state.put("summary",        summary);
        state.put("agents",         agents);
        state.put("chatLog",        new ArrayList<>(chatLog));
        state.put("transactionLog", new ArrayList<>(transactionLog));
        state.put("allEvicted",     agents.stream().allMatch(Agent::isEvicted));
        return state;
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------
    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    // -------------------------------------------------------------------------
    // Inner DTO
    // -------------------------------------------------------------------------
    private static class AgentResponse {
        final String action;
        final String dialogue;

        AgentResponse(String action, String dialogue) {
            this.action   = action;
            this.dialogue = dialogue;
        }
    }
}