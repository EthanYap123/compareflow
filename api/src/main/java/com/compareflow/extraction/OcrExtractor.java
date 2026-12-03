package com.compareflow.extraction;

import com.compareflow.extraction.WordMap.Box;
import com.compareflow.extraction.WordMap.Page;
import com.compareflow.extraction.WordMap.Word;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;
import javax.imageio.ImageIO;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.ImageType;
import org.apache.pdfbox.rendering.PDFRenderer;

/**
 * Runs the tesseract command-line program on page images and reads its TSV output
 * (one row per word, with its box and confidence). Running it as a separate process
 * avoids tying the API to one native library version, and a crash in OCR cannot
 * take down the JVM.
 */
class OcrExtractor {

    private static final int WORD_LEVEL = 5;

    private final String command;
    private final String language;
    private final int renderDpi;
    private final long timeoutSeconds;

    OcrExtractor(String command, String language, int renderDpi, long timeoutSeconds) {
        this.command = command;
        this.language = language;
        this.renderDpi = renderDpi;
        this.timeoutSeconds = timeoutSeconds;
    }

    List<Page> extract(PDDocument doc) throws IOException {
        PDFRenderer renderer = new PDFRenderer(doc);
        List<Page> pages = new ArrayList<>();
        for (int i = 0; i < doc.getNumberOfPages(); i++) {
            BufferedImage image = renderer.renderImageWithDPI(i, renderDpi, ImageType.GRAY);
            pages.add(extract(image, i + 1));
        }
        return pages;
    }

    Page extract(BufferedImage image, int pageNo) throws IOException {
        Path png = Files.createTempFile("cf-ocr-", ".png");
        try {
            ImageIO.write(image, "png", png.toFile());
            String tsv = run(png);
            return new Page(pageNo, null, parseTsv(tsv, image.getWidth(), image.getHeight()));
        } finally {
            Files.deleteIfExists(png);
        }
    }

    private String run(Path png) throws IOException {
        Process process = new ProcessBuilder(command, png.toString(), "stdout", "-l", language, "tsv")
                .redirectError(ProcessBuilder.Redirect.DISCARD)
                .start();
        byte[] out = process.getInputStream().readAllBytes();
        try {
            if (!process.waitFor(timeoutSeconds, TimeUnit.SECONDS)) {
                process.destroyForcibly();
                throw new IOException("OCR timed out after " + timeoutSeconds + " s");
            }
        } catch (InterruptedException e) {
            process.destroyForcibly();
            Thread.currentThread().interrupt();
            throw new IOException("OCR interrupted", e);
        }
        if (process.exitValue() != 0) {
            throw new IOException("OCR failed with exit code " + process.exitValue());
        }
        return new String(out, StandardCharsets.UTF_8);
    }

    /** Columns: level page block par line word left top width height conf text. */
    static List<Word> parseTsv(String tsv, double imageWidth, double imageHeight) {
        List<Word> words = new ArrayList<>();
        for (String line : tsv.split("\n")) {
            String[] c = line.split("\t", -1);
            if (c.length < 12 || !c[0].equals(String.valueOf(WORD_LEVEL))) {
                continue;
            }
            String text = c[11].strip();
            if (text.isEmpty()) {
                continue;
            }
            double left = Double.parseDouble(c[6]);
            double top = Double.parseDouble(c[7]);
            double right = left + Double.parseDouble(c[8]);
            double bottom = top + Double.parseDouble(c[9]);
            float confidence = Float.parseFloat(c[10]);
            words.add(Word.inBox(text, Box.of(left, top, right, bottom, imageWidth, imageHeight), confidence));
        }
        return words;
    }
}
