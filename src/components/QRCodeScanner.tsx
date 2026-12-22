import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface QRCodeScannerProps {
  onScanSuccess: (decodedText: string) => void;
}

export const QRCodeScanner: React.FC<QRCodeScannerProps> = ({ onScanSuccess }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    scannerRef.current = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );

    scannerRef.current.render(onScanSuccess, (err) => {
      console.warn(err);
    });

    return () => {
      scannerRef.current?.clear().catch(console.error);
    };
  }, [onScanSuccess]);

  return <div id="qr-reader" className="w-full max-w-sm mx-auto"></div>;
};
