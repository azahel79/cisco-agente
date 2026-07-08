import type { AgentSolution } from "@/types";

type PdfSection = {
  title: string;
  lines: string[];
};

type ExportSolutionPdfInput = {
  fileName?: string;
  problem?: string;
  solution: AgentSolution;
};

const pageWidth = 595;
const pageHeight = 842;
const marginX = 46;
const marginY = 48;
const lineHeight = 15;
const maxChars = 92;

export function exportSolutionPdf({ fileName, problem, solution }: ExportSolutionPdfInput) {
  const sections: PdfSection[] = [
    {
      title: "Resumen",
      lines: [
        `Titulo: ${solution.title}`,
        `Categoria: ${solution.category}`,
        `Severidad: ${solution.severity}`,
        ...(problem ? ["", "Problema reportado:", problem] : [])
      ]
    },
    { title: "Diagnostico probable", lines: [solution.probableDiagnosis] },
    { title: "Causa posible", lines: [solution.possibleCause] },
    { title: "Acciones inmediatas", lines: asBullets(solution.immediateActions) },
    { title: "Plan de troubleshooting", lines: asBullets(solution.recommendedSteps) },
    { title: "Verificacion inicial", lines: asBullets(solution.verificationSteps) },
    { title: "Correccion sugerida", lines: asBullets(solution.correctionSteps) },
    { title: "Comandos Cisco", lines: solution.commands?.length ? solution.commands : ["Sin comandos registrados."] },
    { title: "Validacion final", lines: asBullets(solution.validation) },
    { title: "Riesgos y cuidados", lines: asBullets(solution.risks) },
    { title: "Notas del ingeniero", lines: [solution.notes || "Sin notas adicionales."] }
  ];

  downloadPdf(fileName || slugify(`${solution.title || "solucion-cisco"}.pdf`), sections);
}

export function exportCommandsPdf(commands: Array<{ command: string; description: string; example: string; category: string; level: string; context: string }>) {
  const sections: PdfSection[] = [
    {
      title: "Guia de comandos Cisco",
      lines: ["Biblioteca de comandos frecuentes para soporte y diagnostico de redes Cisco."]
    },
    ...commands.map((command) => ({
      title: `${command.command} (${command.category})`,
      lines: [
        command.description,
        `Nivel: ${command.level}`,
        `Contexto: ${command.context}`,
        "Ejemplo:",
        ...command.example.split("\n")
      ]
    }))
  ];

  downloadPdf("guia-comandos-cisco.pdf", sections);
}

function asBullets(items?: string[]) {
  return items?.length ? items.map((item) => `- ${item}`) : ["Sin informacion registrada."];
}

function downloadPdf(fileName: string, sections: PdfSection[]) {
  const pages = paginate(sections);
  const pdf = buildPdf(pages);
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName.endsWith(".pdf") ? fileName : `${fileName}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function paginate(sections: PdfSection[]) {
  const pages: string[][] = [[]];
  let cursorY = marginY;

  function ensureRoom(lines = 1) {
    if (cursorY + lines * lineHeight > pageHeight - marginY) {
      pages.push([]);
      cursorY = marginY;
    }
  }

  function pushLine(line: string) {
    ensureRoom();
    pages[pages.length - 1].push(line);
    cursorY += lineHeight;
  }

  for (const section of sections) {
    ensureRoom(3);
    pushLine(`## ${section.title}`);

    for (const originalLine of section.lines) {
      const wrapped = wrapText(originalLine || "", maxChars);
      for (const line of wrapped) pushLine(line);
    }

    pushLine("");
  }

  return pages;
}

function wrapText(text: string, width: number) {
  const normalized = sanitizeText(text);
  if (!normalized.trim()) return [""];

  const words = normalized.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    if ((current + " " + word).trim().length > width) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  }

  if (current) lines.push(current);
  return lines;
}

function buildPdf(pages: string[][]) {
  const objects: string[] = [];
  const pageObjectIds: number[] = [];

  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  objects.push("PAGES_PLACEHOLDER");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

  for (const page of pages) {
    const contentObjectId = objects.length + 1;
    const pageObjectId = objects.length + 2;
    const stream = pageToStream(page);
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjectId} 0 R >>`);
    pageObjectIds.push(pageObjectId);
  }

  objects[1] = `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return pdf;
}

function pageToStream(lines: string[]) {
  const commands = ["BT", `${marginX} ${pageHeight - marginY} Td`];
  let currentFont = "";

  lines.forEach((line, index) => {
    const isTitle = line.startsWith("## ");
    const font = isTitle ? "/F2 14 Tf" : "/F1 10 Tf";

    if (font !== currentFont) {
      commands.push(font);
      currentFont = font;
    }

    if (index > 0) commands.push(`0 -${lineHeight} Td`);
    commands.push(`(${escapePdfText(isTitle ? line.replace(/^##\s*/, "") : line)}) Tj`);
  });

  commands.push("ET");
  return commands.join("\n");
}

function escapePdfText(text: string) {
  return sanitizeText(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function sanitizeText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[–—]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "");
}

function slugify(value: string) {
  return sanitizeText(value)
    .toLowerCase()
    .replace(/\.pdf$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .concat(".pdf");
}
