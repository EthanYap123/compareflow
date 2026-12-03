package com.compareflow.extraction;

import com.compareflow.extraction.WordMap.DocumentKind;
import com.compareflow.extraction.WordMap.Page;
import com.compareflow.extraction.WordMap.Word;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.imageio.ImageIO;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/** Turns any quote document into a word map (ADR-0005). The file type comes from its first bytes, not its name. */
@Service
public class ExtractionService {

    private static final Pattern WORD = Pattern.compile("\\S+");

    private final PdfTextExtractor pdfText = new PdfTextExtractor();
    private final XlsxExtractor xlsx = new XlsxExtractor();
    private final OcrExtractor ocr;

    public ExtractionService(@Value("${compareflow.ocr.command}") String command,
                             @Value("${compareflow.ocr.language}") String language,
                             @Value("${compareflow.ocr.render-dpi}") int renderDpi,
                             @Value("${compareflow.ocr.timeout-seconds}") long timeoutSeconds) {
        this.ocr = new OcrExtractor(command, language, renderDpi, timeoutSeconds);
    }

    public WordMap extract(byte[] bytes) throws IOException {
        long start = System.nanoTime();
        DocumentKind kind;
        List<Page> pages;
        if (startsWith(bytes, "%PDF")) {
            try (PDDocument doc = Loader.loadPDF(bytes)) {
                pages = pdfText.extract(doc);
                kind = DocumentKind.TEXT_PDF;
                if (pages.stream().allMatch(p -> p.words().isEmpty())) {
                    pages = ocr.extract(doc);
                    kind = DocumentKind.SCANNED_PDF;
                }
            }
        } else if (startsWith(bytes, "PK")) {
            pages = xlsx.extract(new ByteArrayInputStream(bytes));
            kind = DocumentKind.XLSX;
        } else if (isImage(bytes)) {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(bytes));
            pages = List.of(ocr.extract(image, 1));
            kind = DocumentKind.IMAGE;
        } else {
            pages = List.of(splitText(new String(bytes, StandardCharsets.UTF_8)));
            kind = DocumentKind.PASTED_TEXT;
        }
        return new WordMap(kind, pages, (System.nanoTime() - start) / 1_000_000);
    }

    private static Page splitText(String text) {
        List<Word> words = new ArrayList<>();
        Matcher m = WORD.matcher(text);
        while (m.find()) {
            words.add(Word.inText(m.group(), m.start(), m.end()));
        }
        return new Page(1, null, words);
    }

    private static boolean isImage(byte[] b) {
        boolean jpeg = b.length > 2 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8;
        boolean png = b.length > 3 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G';
        return jpeg || png;
    }

    private static boolean startsWith(byte[] bytes, String magic) {
        byte[] m = magic.getBytes(StandardCharsets.US_ASCII);
        if (bytes.length < m.length) {
            return false;
        }
        for (int i = 0; i < m.length; i++) {
            if (bytes[i] != m[i]) {
                return false;
            }
        }
        return true;
    }
}
