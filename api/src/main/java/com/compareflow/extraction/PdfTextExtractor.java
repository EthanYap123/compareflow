package com.compareflow.extraction;

import com.compareflow.extraction.WordMap.Box;
import com.compareflow.extraction.WordMap.Page;
import com.compareflow.extraction.WordMap.Word;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.pdfbox.text.TextPosition;

/** Reads the text layer of a PDF into words with boxes. Returns no words for a scanned PDF. */
class PdfTextExtractor {

    List<Page> extract(PDDocument doc) throws IOException {
        List<Page> pages = new ArrayList<>();
        for (int i = 1; i <= doc.getNumberOfPages(); i++) {
            WordCollector collector = new WordCollector(doc.getPage(i - 1).getMediaBox());
            collector.setSortByPosition(true);
            collector.setStartPage(i);
            collector.setEndPage(i);
            collector.getText(doc);
            pages.add(new Page(i, null, collector.words));
        }
        return pages;
    }

    /** PDFBox hands over runs of characters; this splits them on spaces into words. */
    private static final class WordCollector extends PDFTextStripper {

        private final double pageWidth;
        private final double pageHeight;
        private final List<Word> words = new ArrayList<>();

        WordCollector(PDRectangle mediaBox) {
            this.pageWidth = mediaBox.getWidth();
            this.pageHeight = mediaBox.getHeight();
        }

        /**
         * Splits on space characters and also on visible gaps: columns in a quote are
         * often placed apart with no space character between them, so PDFBox's own
         * spacing never shows up in the positions list.
         */
        @Override
        protected void writeString(String text, List<TextPosition> positions) {
            List<TextPosition> current = new ArrayList<>();
            for (TextPosition p : positions) {
                if (p.getUnicode().isBlank()) {
                    flush(current);
                    continue;
                }
                if (!current.isEmpty() && isGap(current.getLast(), p)) {
                    flush(current);
                }
                current.add(p);
            }
            flush(current);
        }

        private static boolean isGap(TextPosition previous, TextPosition next) {
            double gap = next.getXDirAdj() - (previous.getXDirAdj() + previous.getWidthDirAdj());
            double spaceWidth = previous.getWidthOfSpace() > 0 ? previous.getWidthOfSpace() : previous.getWidthDirAdj();
            boolean newLine = Math.abs(next.getYDirAdj() - previous.getYDirAdj()) > previous.getHeightDir() / 2;
            return newLine || gap > spaceWidth * 0.5;
        }

        private void flush(List<TextPosition> chars) {
            if (chars.isEmpty()) {
                return;
            }
            StringBuilder text = new StringBuilder();
            double left = Double.MAX_VALUE, top = Double.MAX_VALUE, right = 0, bottom = 0;
            for (TextPosition c : chars) {
                text.append(c.getUnicode());
                left = Math.min(left, c.getXDirAdj());
                right = Math.max(right, c.getXDirAdj() + c.getWidthDirAdj());
                top = Math.min(top, c.getYDirAdj() - c.getHeightDir());
                bottom = Math.max(bottom, c.getYDirAdj());
            }
            words.add(Word.inBox(text.toString(), Box.of(left, top, right, bottom, pageWidth, pageHeight), null));
            chars.clear();
        }
    }
}
