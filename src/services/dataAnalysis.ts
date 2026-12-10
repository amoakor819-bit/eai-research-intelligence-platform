import { ColumnMetadata, DatasetItem } from '../types';

export function parseCSVToDataset(csvText: string, fileName: string, fileSize: string, uploaderName: string): DatasetItem {
  const lines = csvText.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) {
    throw new Error('CSV file is empty');
  }

  // Parse header
  const headers = parseCSVLine(lines[0]);
  const rawData: Record<string, any>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === 0 || (values.length === 1 && values[0] === '')) continue;
    
    const row: Record<string, any> = {};
    headers.forEach((header, idx) => {
      const val = values[idx] !== undefined ? values[idx].trim() : '';
      row[header] = val;
    });
    rawData.push(row);
  }

  // Column metadata & detection
  const columns: ColumnMetadata[] = headers.map((header) => {
    const values = rawData.map((r) => r[header]);
    let missingCount = 0;
    const numericValues: number[] = [];
    const frequencyMap: Record<string, number> = {};

    values.forEach((v) => {
      if (v === '' || v === null || v === undefined || v === 'NA' || v === 'N/A' || v === 'null') {
        missingCount++;
      } else {
        frequencyMap[v] = (frequencyMap[v] || 0) + 1;
        const num = Number(v);
        if (!isNaN(num) && typeof v === 'string' && v.trim() !== '') {
          numericValues.push(num);
        }
      }
    });

    const isNumeric = numericValues.length > 0 && numericValues.length >= (values.length - missingCount) * 0.8;
    const uniqueCount = Object.keys(frequencyMap).length;

    let colType: 'numeric' | 'categorical' | 'date' | 'text' = 'text';
    if (isNumeric) {
      colType = 'numeric';
    } else if (uniqueCount < Math.min(25, Math.max(2, rawData.length * 0.3))) {
      colType = 'categorical';
    } else if (values.some((v) => !isNaN(Date.parse(v)) && v.length > 5)) {
      colType = 'date';
    }

    const frequentValues = Object.entries(frequencyMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([val, count]) => ({ val, count }));

    let stats: ColumnMetadata['stats'] = {
      frequentValues,
    };

    if (isNumeric && numericValues.length > 0) {
      numericValues.sort((a, b) => a - b);
      const sum = numericValues.reduce((a, b) => a + b, 0);
      const mean = sum / numericValues.length;
      const min = numericValues[0];
      const max = numericValues[numericValues.length - 1];
      const mid = Math.floor(numericValues.length / 2);
      const median =
        numericValues.length % 2 !== 0
          ? numericValues[mid]
          : (numericValues[mid - 1] + numericValues[mid]) / 2;

      const squareDiffs = numericValues.map((value) => Math.pow(value - mean, 2));
      const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / numericValues.length;
      const stdDev = Math.sqrt(avgSquareDiff);

      stats = {
        ...stats,
        mean: Math.round(mean * 100) / 100,
        median: Math.round(median * 100) / 100,
        min: Math.round(min * 100) / 100,
        max: Math.round(max * 100) / 100,
        stdDev: Math.round(stdDev * 100) / 100,
      };
    }

    const calculatedMean = isNumeric && stats.mean !== undefined ? stats.mean : undefined;
    const calculatedMedian = isNumeric && stats.median !== undefined ? stats.median : undefined;
    const calculatedMin = isNumeric && stats.min !== undefined ? stats.min : undefined;
    const calculatedMax = isNumeric && stats.max !== undefined ? stats.max : undefined;
    const calculatedStdDev = isNumeric && stats.stdDev !== undefined ? stats.stdDev : undefined;

    return {
      name: header,
      type: colType,
      missingCount,
      uniqueCount,
      mean: calculatedMean,
      median: calculatedMedian,
      min: calculatedMin,
      max: calculatedMax,
      stdDev: calculatedStdDev,
      stats,
    };
  });

  const totalMissingCells = columns.reduce((acc, c) => acc + c.missingCount, 0);

  // Calculate observations
  const observations: string[] = [
    `Dataset contains ${rawData.length.toLocaleString()} total sample observations across ${columns.length} measured variables.`,
  ];

  const missingColumns = columns.filter((c) => c.missingCount > 0);
  if (missingColumns.length > 0) {
    observations.push(
      `Missing values identified across ${missingColumns.length} variables (e.g. ${missingColumns
        .slice(0, 2)
        .map((c) => `${c.name}: ${c.missingCount}`)
        .join(', ')}). Imputation or deletion recommended prior to inferential testing.`
    );
  } else {
    observations.push('Data integrity check: 0 missing or empty values detected across all columns.');
  }

  const numericCols = columns.filter((c) => c.type === 'numeric' && c.stats?.mean !== undefined);
  if (numericCols.length > 0) {
    const firstNum = numericCols[0];
    observations.push(
      `Metric distribution for '${firstNum.name}': Sample mean = ${firstNum.stats?.mean}, Median = ${firstNum.stats?.median}, Range [${firstNum.stats?.min} - ${firstNum.stats?.max}].`
    );
  }

  return {
    id: 'ds-' + Math.random().toString(36).substring(2, 9),
    name: fileName.replace(/\.[^/.]+$/, ''),
    fileName,
    fileSize,
    uploadedAt: new Date().toISOString(),
    uploadedBy: uploaderName,
    rowCount: rawData.length,
    columnCount: columns.length,
    missingCells: totalMissingCells,
    columns,
    rawData: rawData.slice(0, 100), // preserve first 100 rows for preview & responsiveness
    rawRows: rawData.slice(0, 100),
    summaryObservations: observations,
    aiInterpretations: [],
  };
}

/**
 * Computes contingency cross-tabulation between two categorical or discrete variables
 * Validates data types so statistics are not calculated on inappropriate fields.
 */
export function computeCrossTabulation(
  dataset: DatasetItem,
  rowField: string,
  colField: string
): {
  success: boolean;
  error?: string;
  datasetId: string;
  datasetName: string;
  rowField: string;
  colField: string;
  rowCategories: string[];
  colCategories: string[];
  matrix: Record<string, Record<string, number>>;
  rowTotals: Record<string, number>;
  colTotals: Record<string, number>;
  grandTotal: number;
  summaryNote: string;
} {
  const rowColMeta = dataset.columns.find((c) => c.name === rowField);
  const colColMeta = dataset.columns.find((c) => c.name === colField);

  if (!rowColMeta || !colColMeta) {
    return {
      success: false,
      error: `Specified fields '${rowField}' or '${colField}' do not exist in dataset '${dataset.name}'.`,
      datasetId: dataset.id,
      datasetName: dataset.name,
      rowField,
      colField,
      rowCategories: [],
      colCategories: [],
      matrix: {},
      rowTotals: {},
      colTotals: {},
      grandTotal: 0,
      summaryNote: '',
    };
  }

  // Cross-tabulation is intended for discrete/categorical variables or low-cardinality fields
  if (rowColMeta.uniqueCount > 35) {
    return {
      success: false,
      error: `Row field '${rowField}' has ${rowColMeta.uniqueCount} distinct values. Cross-tabulation is invalid for continuous or high-cardinality variables without discretization.`,
      datasetId: dataset.id,
      datasetName: dataset.name,
      rowField,
      colField,
      rowCategories: [],
      colCategories: [],
      matrix: {},
      rowTotals: {},
      colTotals: {},
      grandTotal: 0,
      summaryNote: '',
    };
  }

  if (colColMeta.uniqueCount > 35) {
    return {
      success: false,
      error: `Column field '${colField}' has ${colColMeta.uniqueCount} distinct values. Cross-tabulation requires discrete categories.`,
      datasetId: dataset.id,
      datasetName: dataset.name,
      rowField,
      colField,
      rowCategories: [],
      colCategories: [],
      matrix: {},
      rowTotals: {},
      colTotals: {},
      grandTotal: 0,
      summaryNote: '',
    };
  }

  const rows = dataset.rawRows || dataset.rawData || [];
  const matrix: Record<string, Record<string, number>> = {};
  const rowTotals: Record<string, number> = {};
  const colTotals: Record<string, number> = {};
  let grandTotal = 0;

  const rowCatSet = new Set<string>();
  const colCatSet = new Set<string>();

  rows.forEach((r) => {
    const rawR = r[rowField];
    const rawC = r[colField];
    const rVal = (rawR === undefined || rawR === null || rawR === '') ? '(Missing)' : String(rawR).trim();
    const cVal = (rawC === undefined || rawC === null || rawC === '') ? '(Missing)' : String(rawC).trim();

    rowCatSet.add(rVal);
    colCatSet.add(cVal);

    if (!matrix[rVal]) matrix[rVal] = {};
    matrix[rVal][cVal] = (matrix[rVal][cVal] || 0) + 1;

    rowTotals[rVal] = (rowTotals[rVal] || 0) + 1;
    colTotals[cVal] = (colTotals[cVal] || 0) + 1;
    grandTotal++;
  });

  const rowCategories = Array.from(rowCatSet).sort();
  const colCategories = Array.from(colCatSet).sort();

  // Ensure all matrix cells exist
  rowCategories.forEach((r) => {
    if (!matrix[r]) matrix[r] = {};
    colCategories.forEach((c) => {
      if (matrix[r][c] === undefined) matrix[r][c] = 0;
    });
  });

  const summaryNote = `Bivariate distribution across ${grandTotal} observations comparing '${rowField}' (${rowCategories.length} categories) by '${colField}' (${colCategories.length} categories) from dataset '${dataset.name}'.`;

  return {
    success: true,
    datasetId: dataset.id,
    datasetName: dataset.name,
    rowField,
    colField,
    rowCategories,
    colCategories,
    matrix,
    rowTotals,
    colTotals,
    grandTotal,
    summaryNote,
  };
}

function parseCSVLine(text: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      result.push(cur);
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur);
  return result;
}
