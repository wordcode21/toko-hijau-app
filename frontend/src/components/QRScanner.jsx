import { useEffect, useRef } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'
import '../styles/QRScanner.css'

const QRScanner = ({ onScanSuccess, onScanFailure, onClose }) => {
  const scannerRef = useRef(null)

  useEffect(() => {
    const containerId = 'qr-reader-container'
    
    const html5QrcodeScanner = new Html5QrcodeScanner(
      containerId,
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      },
      /* verbose= */ false
    )

    html5QrcodeScanner.render(
      (decodedText) => {
        onScanSuccess(decodedText)
        html5QrcodeScanner.clear().catch(err => console.error('Failed to clear scanner on success:', err))
      },
      (error) => {
        if (onScanFailure) {
          onScanFailure(error)
        }
      }
    )

    scannerRef.current = html5QrcodeScanner

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch((err) => {
          // Ignore error since it's already cleared on success or unmounted
        })
      }
    }
  }, [])

  return (
    <div className="qr-scanner-overlay">
      <div className="qr-scanner-modal">
        <div className="qr-scanner-header">
          <h3>Scan QR Code Produk</h3>
          <button className="qr-close-btn" onClick={onClose}>&times;</button>
        </div>
        <div className="qr-scanner-body">
          <p className="qr-instructions">Arahkan QR Code produk ke area kamera di bawah ini</p>
          <div id="qr-reader-container"></div>
        </div>
      </div>
    </div>
  )
}

export default QRScanner
