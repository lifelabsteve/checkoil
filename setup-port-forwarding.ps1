# CheckOil WSL2 Port Forwarding Setup
# 관리자 권한으로 PowerShell에서 실행하세요

Write-Host "CheckOil WSL2 Port Forwarding Setup" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

# WSL IP 주소 가져오기
$wslIp = "172.23.4.55"
Write-Host "`nWSL IP Address: $wslIp" -ForegroundColor Yellow

# 기존 포트 포워딩 규칙 삭제
Write-Host "`nRemoving existing port forwarding rules..." -ForegroundColor Yellow
netsh interface portproxy delete v4tov4 listenport=5173 listenaddress=0.0.0.0 2>$null
netsh interface portproxy delete v4tov4 listenport=5000 listenaddress=0.0.0.0 2>$null

# 방화벽 규칙 추가
Write-Host "`nAdding Windows Firewall rules..." -ForegroundColor Yellow
Remove-NetFirewallRule -DisplayName "Vite Dev Server" -ErrorAction SilentlyContinue
Remove-NetFirewallRule -DisplayName "Node Express Server" -ErrorAction SilentlyContinue

New-NetFirewallRule -DisplayName "Vite Dev Server" -Direction Inbound -LocalPort 5173 -Protocol TCP -Action Allow | Out-Null
New-NetFirewallRule -DisplayName "Node Express Server" -Direction Inbound -LocalPort 5000 -Protocol TCP -Action Allow | Out-Null

Write-Host "✓ Firewall rules added" -ForegroundColor Green

# 포트 포워딩 규칙 추가
Write-Host "`nAdding port forwarding rules..." -ForegroundColor Yellow
netsh interface portproxy add v4tov4 listenport=5173 listenaddress=0.0.0.0 connectport=5173 connectaddress=$wslIp
netsh interface portproxy add v4tov4 listenport=5000 listenaddress=0.0.0.0 connectport=5000 connectaddress=$wslIp

Write-Host "✓ Port forwarding rules added" -ForegroundColor Green

# 현재 포트 프록시 규칙 표시
Write-Host "`nCurrent Port Forwarding Rules:" -ForegroundColor Cyan
netsh interface portproxy show all

Write-Host "`n=====================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "`nYour phone can now access:" -ForegroundColor Yellow
Write-Host "http://192.168.1.44:5173" -ForegroundColor Cyan
Write-Host "`nMake sure:" -ForegroundColor Yellow
Write-Host "1. Your phone is on the same Wi-Fi network" -ForegroundColor White
Write-Host "2. WSL servers are running (npm run dev)" -ForegroundColor White
Write-Host "`nTo remove port forwarding later, run:" -ForegroundColor Yellow
Write-Host "netsh interface portproxy reset" -ForegroundColor Gray
