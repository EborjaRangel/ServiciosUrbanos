"use client";

import { QRCodeSVG } from "qrcode.react";

type Props = {
  value: string;
  size?: number;
  label?: string;
  className?: string;
};

export function ReporteQr({ value, size = 88, label = "Código QR del reporte", className }: Props) {
  return (
    <div className={className}>
      <QRCodeSVG value={value} size={size} level="M" marginSize={2} aria-hidden />
      <span className="sr-only">{label}</span>
    </div>
  );
}
