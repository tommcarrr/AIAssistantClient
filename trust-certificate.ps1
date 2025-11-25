# Trust the self-signed certificate in Windows certificate store
# This will prevent browser security warnings

$certPath = "nginx\certs\server.crt"

if (-not (Test-Path $certPath)) {
    Write-Host "ERROR: Certificate not found at $certPath" -ForegroundColor Red
    Write-Host "Run .\generate-certs.ps1 first" -ForegroundColor Yellow
    exit 1
}

Write-Host "Installing certificate to Trusted Root Certification Authorities..." -ForegroundColor Cyan

try {
    # Import certificate to Trusted Root store
    $cert = New-Object System.Security.Cryptography.X509Certificates.X509Certificate2($certPath)
    $store = New-Object System.Security.Cryptography.X509Certificates.X509Store("Root", "CurrentUser")
    $store.Open("ReadWrite")
    $store.Add($cert)
    $store.Close()

    Write-Host ""
    Write-Host "✓ Certificate installed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "The browser should now trust https://localhost without warnings." -ForegroundColor Green
    Write-Host ""
    Write-Host "Note: You may need to:" -ForegroundColor Yellow
    Write-Host "  1. Close and reopen your browser completely" -ForegroundColor Yellow
    Write-Host "  2. Clear browser cache/SSL state" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To remove this certificate later, run:" -ForegroundColor Gray
    Write-Host "  certmgr.msc → Trusted Root Certification Authorities → Certificates" -ForegroundColor Gray
    Write-Host "  Find and delete the 'localhost' certificate" -ForegroundColor Gray
} catch {
    Write-Host ""
    Write-Host "ERROR: Failed to install certificate" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host ""
    Write-Host "You may need to run this script as Administrator" -ForegroundColor Yellow
    exit 1
}
