package com.compareflow.spike;

import com.compareflow.extraction.ExtractionService;
import com.compareflow.extraction.WordMap;
import java.io.IOException;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Week 4 spike endpoints, for local use only. No login and no company isolation:
 * this controller is deleted when Sprint 1 adds the real quote upload.
 */
@RestController
@RequestMapping("/api/v1/spike")
class SpikeController {

    private final ExtractionService extraction;
    private final JdbcTemplate jdbc;

    SpikeController(ExtractionService extraction, JdbcTemplate jdbc) {
        this.extraction = extraction;
        this.jdbc = jdbc;
    }

    @PostMapping("/extract")
    WordMap extract(@RequestParam("file") MultipartFile file) throws IOException {
        return extraction.extract(file.getBytes());
    }

    @GetMapping("/db")
    Map<String, Object> db() {
        return jdbc.queryForMap("SELECT note, created_at FROM spike_check ORDER BY id LIMIT 1");
    }
}
