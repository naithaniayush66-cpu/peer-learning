package com.peerlearning.common;import org.springframework.web.bind.annotation.*;import java.util.Map;
@RestController @RequestMapping("/api/v1/health") public class HealthController{@GetMapping Map<String,String> health(){return Map.of("status","ok");}}
