package com.compareflow.extraction;

import com.compareflow.extraction.WordMap.Page;
import com.compareflow.extraction.WordMap.Word;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.FormulaEvaluator;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.util.CellReference;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

/** Reads every non-empty cell of every sheet, as the supplier sees it (formatted), with its cell reference (FR-28). */
class XlsxExtractor {

    List<Page> extract(InputStream in) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook(in)) {
            DataFormatter formatter = new DataFormatter();
            FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();
            List<Page> pages = new ArrayList<>();
            for (int s = 0; s < workbook.getNumberOfSheets(); s++) {
                Sheet sheet = workbook.getSheetAt(s);
                List<Word> cells = new ArrayList<>();
                for (Row row : sheet) {
                    for (Cell cell : row) {
                        if (cell.getCellType() == CellType.BLANK) {
                            continue;
                        }
                        String text = formatter.formatCellValue(cell, evaluator).strip();
                        if (!text.isEmpty()) {
                            cells.add(Word.inCell(text, new CellReference(cell).formatAsString(false)));
                        }
                    }
                }
                pages.add(new Page(s + 1, sheet.getSheetName(), cells));
            }
            return pages;
        }
    }
}
