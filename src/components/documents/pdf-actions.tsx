"use client";

import { Download, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadDocumentPdf, openDocumentPdf } from "@/lib/api/pdf";

export function PdfActions({
  pdfPath,
  filename,
}: {
  pdfPath: string;
  filename: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => openDocumentPdf(pdfPath)}
      >
        <Printer className="h-4 w-4" />
        View / Print
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => downloadDocumentPdf(pdfPath, filename)}
      >
        <Download className="h-4 w-4" />
        Download PDF
      </Button>
    </div>
  );
}
