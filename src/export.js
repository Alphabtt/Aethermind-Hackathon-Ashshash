// Pure browser CSV and Office Open XML (.xlsx) builder for fictional demo exports,
// plus fictional borrower import workbook preview & validation.

const encoder = new TextEncoder();

// Standard IEEE 802.3 CRC-32 table for valid ZIP headers in .xlsx
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[i] = c >>> 0;
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function xmlEscape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colRef(index) {
  let n = index + 1;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function buildSheetXml(headers, rows) {
  const allRows = [headers, ...rows];
  const xmlRows = allRows.map((row, rowIdx) => {
    const cells = row.map((cell, colIdx) => {
      const ref = `${colRef(colIdx)}${rowIdx + 1}`;
      if (typeof cell === 'number' && Number.isFinite(cell)) {
        return `<c r="${ref}"><v>${cell}</v></c>`;
      }
      return `<c r="${ref}" t="inlineStr"><is><t>${xmlEscape(cell)}</t></is></c>`;
    }).join('');
    return `<row r="${rowIdx + 1}">${cells}</row>`;
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<sheetData>${xmlRows}</sheetData></worksheet>`;
}

function buildZip(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = encoder.encode(file.content);
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // STORE (no compression)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    localParts.push(local, dataBytes);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length + size;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const total = offset + centralSize + eocd.length;
  const output = new Uint8Array(total);
  let pos = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    output.set(part, pos);
    pos += part.length;
  }
  return output;
}

export function buildXlsxBytes(sheetName, headers, rows) {
  const safeName = String(sheetName || 'Ashshash_Report').replace(/[\\/?*[\]:]/g, '').slice(0, 31) || 'Report';
  const files = [
    {
      name: '[Content_Types].xml',
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
        `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
        `</Types>`,
    },
    {
      name: '_rels/.rels',
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
        `</Relationships>`,
    },
    {
      name: 'xl/workbook.xml',
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
        `<sheets><sheet name="${xmlEscape(safeName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
        `</Relationships>`,
    },
    {
      name: 'xl/worksheets/sheet1.xml',
      content: buildSheetXml(headers, rows),
    },
  ];
  return buildZip(files);
}

export function buildCsvText(headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  return '\ufeff' + [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
}

export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadCsv(filename, headers, rows) {
  const text = buildCsvText(headers, rows);
  triggerDownload(new Blob([text], { type: 'text/csv;charset=utf-8' }), filename);
  return { filename, rowCount: rows.length, byteLength: text.length };
}

export function downloadXlsx(filename, sheetName, headers, rows) {
  const bytes = buildXlsxBytes(sheetName, headers, rows);
  triggerDownload(
    new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    filename,
  );
  return { filename, rowCount: rows.length, byteLength: bytes.byteLength };
}

export const SAMPLE_WORKBOOK_NAME = 'central_branch_borrowers_nov2026.xlsx';

export const SAMPLE_IMPORT_ROWS = [
  { row: 2, code: 'MF-1072', name: 'Tahera Begum', shomiti: 'Central Market Shomiti', branchId: 'central', weekly: 450, principal: 6800, phone: '01711-000172' },
  { row: 3, code: 'MF-1073', name: 'Sufia Khatun', shomiti: 'Station Road Shomiti', branchId: 'central', weekly: 500, principal: 7200, phone: '01812-000173' },
  { row: 4, code: 'MF-1042', name: 'Amina Akter', shomiti: 'Central Market Shomiti', branchId: 'central', weekly: 500, principal: 7500, phone: '01711-000142' },
  { row: 5, code: 'MF-1074', name: 'Jahanara Begum', shomiti: 'Central Market Shomiti', branchId: 'central', weekly: '', principal: 5000, phone: '01911-000174' },
  { row: 6, code: '', name: 'Halima Akter', shomiti: 'Station Road Shomiti', branchId: 'central', weekly: 400, principal: 4800, phone: '01715-000175' },
];

export function validateImportRows(rows, existingCodes) {
  const existingSet = new Set(existingCodes.map((c) => String(c).toUpperCase()));
  const seenInFile = new Set();

  return rows.map((item) => {
    const errors = [];
    const cleanCode = String(item.code ?? '').trim().toUpperCase();
    if (!cleanCode) errors.push('Missing Member ID');
    if (!String(item.name ?? '').trim()) errors.push('Missing Name');
    if (!item.weekly || !Number.isSafeInteger(Number(item.weekly)) || Number(item.weekly) <= 0) {
      errors.push('Missing/invalid weekly installment');
    }
    if (!item.principal || !Number.isSafeInteger(Number(item.principal)) || Number(item.principal) <= 0) {
      errors.push('Missing/invalid principal');
    }
    if (cleanCode && existingSet.has(cleanCode)) {
      errors.push('Duplicate Member ID (already exists)');
    } else if (cleanCode && seenInFile.has(cleanCode)) {
      errors.push('Duplicate Member ID within file');
    }
    if (cleanCode) seenInFile.add(cleanCode);

    return {
      ...item,
      code: cleanCode,
      valid: errors.length === 0,
      errors,
    };
  });
}
