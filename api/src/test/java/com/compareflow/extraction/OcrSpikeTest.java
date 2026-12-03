package com.compareflow.extraction;

import static org.assertj.core.api.Assertions.assertThat;

import com.compareflow.extraction.WordMap.DocumentKind;
import com.compareflow.extraction.WordMap.Word;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

/**
 * Week 4 spike measurement: OCR accuracy and speed on the fake scans.
 * Accuracy = share of the quote's prices, quantities and totals that appear as OCR words.
 * Needs Tesseract installed, so it runs in the Docker test stage.
 */
@Tag("ocr")
class OcrSpikeTest {

    static final List<String> C3 = List.of("80", "6.90", "552.00", "10000", "0.036", "360.00", "1.5", "1120.00",
            "1680.00", "2592.00", "250.00", "233.28", "3075.28");
    static final List<String> B2 = List.of("10", "30.00", "300.00", "48", "2.80", "134.40", "5", "3.00", "15.00",
            "449.40", "449.40");

    static final Map<String, String> REPORT = new LinkedHashMap<>();

    final ExtractionService service = new ExtractionService("tesseract", "eng", 300, 60);

    @Test
    void cleanScanOfC3() throws IOException {
        Result r = measure("scenario-c-construction/c3-seletar-scan.pdf", C3, "C3 clean scan (PDF)");
        assertThat(r.kind).isEqualTo(DocumentKind.SCANNED_PDF);
    }

    @Test
    void phonePhotoOfB2() throws IOException {
        Result r = measure("scenario-b-cafe/b2-sunbird-photo.jpg", B2, "B2 phone photo (JPG)");
        assertThat(r.kind).isEqualTo(DocumentKind.IMAGE);
    }

    @Test
    void poorScanE1() throws IOException {
        measure("edge-cases/e1-seletar-blurry-scan.pdf", C3, "E1 poor scan (PDF)");
    }

    record Result(DocumentKind kind, int found, int expected, long millis) { }

    Result measure(String file, List<String> expected, String label) throws IOException {
        // Warm-up run so the first measurement does not include loading Tesseract's data files
        if (REPORT.isEmpty()) {
            service.extract(Files.readAllBytes(ExtractionServiceTest.QUOTES.resolve(file)));
        }
        WordMap map = service.extract(Files.readAllBytes(ExtractionServiceTest.QUOTES.resolve(file)));
        List<String> words = new ArrayList<>(map.pages().stream()
                .flatMap(p -> p.words().stream()).map(Word::text).map(OcrSpikeTest::normalise).toList());
        List<String> missed = new ArrayList<>();
        int found = 0;
        for (String value : expected) {
            if (words.remove(value)) {   // each OCR word can match only one expected value
                found++;
            } else {
                missed.add(value);
            }
        }
        double pct = 100.0 * found / expected.size();
        REPORT.put(label, String.format("%d/%d (%.0f%%), %d ms, missed %s", found, expected.size(), pct, map.millis(), missed));
        return new Result(map.kind(), found, expected.size(), map.millis());
    }

    /** "S$3,075.28" -> "3075.28", "10,000" -> "10000"; trailing punctuation dropped. */
    static String normalise(String word) {
        return word.replace("US$", "").replace("S$", "").replace("$", "").replace(",", "")
                .replaceAll("[^0-9]+$", "").replaceAll("^[^0-9]+", "");
    }

    @AfterAll
    static void writeReport() throws IOException {
        StringBuilder sb = new StringBuilder("# OCR spike results\n\n");
        REPORT.forEach((k, v) -> sb.append("- ").append(k).append(": ").append(v).append('\n'));
        System.out.println(sb);
        Path out = Path.of("target", "ocr-report.md");
        Files.createDirectories(out.getParent());
        Files.writeString(out, sb);
    }
}
