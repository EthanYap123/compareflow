package com.compareflow.extraction;

import static org.assertj.core.api.Assertions.assertThat;

import com.compareflow.extraction.WordMap.DocumentKind;
import com.compareflow.extraction.WordMap.Word;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.Test;

/** Extraction on the fake quote set (testdata/quotes). These cases need no OCR. */
class ExtractionServiceTest {

    static final Path QUOTES = Path.of(System.getProperty("testdata.dir", "../testdata/quotes"));

    final ExtractionService service = new ExtractionService("tesseract", "eng", 300, 60);

    static byte[] read(String file) throws IOException {
        return Files.readAllBytes(QUOTES.resolve(file));
    }

    static List<String> texts(WordMap map) {
        return map.pages().stream().flatMap(p -> p.words().stream()).map(Word::text).toList();
    }

    @Test
    void textPdfGivesWordsWithBoxesInsideThePage() throws IOException {
        WordMap map = service.extract(read("scenario-a-clinic/a1-orchidpath.pdf"));

        assertThat(map.kind()).isEqualTo(DocumentKind.TEXT_PDF);
        assertThat(texts(map)).contains("8.50", "170.00", "4.20", "84.00", "S$275.00", "S$24.75", "S$299.75");
        assertThat(map.pages().getFirst().words()).allSatisfy(w -> {
            assertThat(w.box().x()).isBetween(0.0, 1.0);
            assertThat(w.box().y()).isBetween(0.0, 1.0);
            assertThat(w.box().x() + w.box().w()).isLessThanOrEqualTo(1.0);
            assertThat(w.box().y() + w.box().h()).isLessThanOrEqualTo(1.0);
        });
    }

    @Test
    void columnsWithNoSpaceCharacterBetweenThemAreSeparateWords() throws IOException {
        WordMap map = service.extract(read("scenario-a-clinic/a1-orchidpath.pdf"));

        // "Lead time:" and "3 working days" sit in two columns with no space glyph between them
        assertThat(texts(map)).contains("time:", "3", "working").doesNotContain("time:3");
    }

    @Test
    void longPdfKeepsEveryPage() throws IOException {
        WordMap map = service.extract(read("edge-cases/e3-orchidpath-3-pages.pdf"));

        assertThat(map.pages()).hasSize(3);
        assertThat(texts(map)).contains("S$299.75");
    }

    @Test
    void excelGivesCellsWithReferences() throws IOException {
        WordMap map = service.extract(read("scenario-b-cafe/b3-greenleaf.xlsx"));

        assertThat(map.kind()).isEqualTo(DocumentKind.XLSX);
        assertThat(map.pages().getFirst().sheetName()).isEqualTo("Quotation");
        List<Word> cells = map.pages().getFirst().words();
        assertThat(cells).anySatisfy(c -> {
            assertThat(c.text()).isEqualTo("25.00");
            assertThat(c.cellRef()).startsWith("F");
        });
        assertThat(cells).anySatisfy(c -> assertThat(c.text()).isEqualTo("495.62"));
    }

    @Test
    void pastedTextKeepsCharacterPositions() throws IOException {
        byte[] bytes = read("edge-cases/e2-sunbird-email.txt");
        String text = new String(bytes, java.nio.charset.StandardCharsets.UTF_8);
        WordMap map = service.extract(bytes);

        assertThat(map.kind()).isEqualTo(DocumentKind.PASTED_TEXT);
        Word total = map.pages().getFirst().words().stream()
                .filter(w -> w.text().equals("$449.40.")).findFirst().orElseThrow();
        assertThat(text.substring(total.charStart(), total.charEnd())).isEqualTo("$449.40.");
    }
}
