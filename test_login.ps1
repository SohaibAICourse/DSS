$body = @{
    username = "Jack"
    password = "Jack"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -Body $body -ContentType "application/json"

Write-Host "Login Response:"
$response | ConvertTo-Json -Depth 10

