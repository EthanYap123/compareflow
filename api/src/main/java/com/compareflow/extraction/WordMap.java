package com.compareflow.extraction;

import java.util.List;

/**
 * The result of reading one quote document: every piece of text with its location.
 * See ADR-0005. Boxes are fractions of the page (0 to 1, origin top-left), so the
 * browser can draw them at any zoom level without knowing the page size in points.
 */
public record WordMap(DocumentKind kind, List<Page> pages, long millis) {

    public enum DocumentKind { TEXT_PDF, SCANNED_PDF, IMAGE, XLSX, PASTED_TEXT }

    /** One PDF page or image (pageNo from 1), or one sheet (sheetName set). */
    public record Page(int pageNo, String sheetName, List<Word> words) { }

    /**
     * One piece of text. Exactly one locator is set: box (pages), cellRef (sheets)
     * or charStart/charEnd (pasted text). confidence is only set for OCR words (0-100).
     */
    public record Word(String text, Box box, String cellRef, Integer charStart, Integer charEnd, Float confidence) {

        static Word inBox(String text, Box box, Float confidence) {
            return new Word(text, box, null, null, null, confidence);
        }

        static Word inCell(String text, String cellRef) {
            return new Word(text, null, cellRef, null, null, null);
        }

        static Word inText(String text, int start, int end) {
            return new Word(text, null, null, start, end, null);
        }
    }

    /** x, y, w, h as fractions of the page width and height. */
    public record Box(double x, double y, double w, double h) {

        static Box of(double left, double top, double right, double bottom, double pageWidth, double pageHeight) {
            return new Box(left / pageWidth, top / pageHeight, (right - left) / pageWidth, (bottom - top) / pageHeight);
        }
    }
}
