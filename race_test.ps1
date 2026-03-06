Write-Host "Preparing: creating and assigning request..." -ForegroundColor Yellow

# Create new request
$newRequest = @{
    clientName = "Test Client"
    phone = "+79001112233"
    address = "Test Street, 1"
    problemText = "Test problem for race condition"
} | ConvertTo-Json

$createResponse = Invoke-RestMethod -Uri "http://localhost:3000/requests" -Method POST -Body $newRequest -ContentType "application/json"
$requestId = $createResponse.id

Write-Host "Created request #$requestId" -ForegroundColor Green

# Assign to master
$assignData = @{ masterId = 2 } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/dispatcher/requests/$requestId/assign" -Method POST -Body $assignData -ContentType "application/json" | Out-Null

Write-Host "Request assigned to master" -ForegroundColor Green
Write-Host ""
Write-Host "Sending two parallel requests to /master/requests/$requestId/take..." -ForegroundColor Yellow
Write-Host ""

$url = "http://localhost:3000/master/requests/$requestId/take"

# Send two parallel requests
$job1 = Start-Job -ScriptBlock {
    try {
        $response = Invoke-WebRequest -Uri $using:url -Method POST -ContentType "application/json" -UseBasicParsing
        [PSCustomObject]@{
            StatusCode = $response.StatusCode
            Content = $response.Content
        }
    } catch {
        [PSCustomObject]@{
            StatusCode = $_.Exception.Response.StatusCode.value__
            Content = $_.ErrorDetails.Message
        }
    }
}

$job2 = Start-Job -ScriptBlock {
    try {
        $response = Invoke-WebRequest -Uri $using:url -Method POST -ContentType "application/json" -UseBasicParsing
        [PSCustomObject]@{
            StatusCode = $response.StatusCode
            Content = $response.Content
        }
    } catch {
        [PSCustomObject]@{
            StatusCode = $_.Exception.Response.StatusCode.value__
            Content = $_.ErrorDetails.Message
        }
    }
}

# Wait for both requests to complete
$result1 = Receive-Job -Job $job1 -Wait
$result2 = Receive-Job -Job $job2 -Wait

Remove-Job -Job $job1, $job2

Write-Host "Request 1:" -ForegroundColor Cyan
Write-Host "HTTP Status: $($result1.StatusCode)"
Write-Host "Response: $($result1.Content)"
Write-Host ""

Write-Host "Request 2:" -ForegroundColor Cyan
Write-Host "HTTP Status: $($result2.StatusCode)"
Write-Host "Response: $($result2.Content)"
Write-Host ""

$statuses = @($result1.StatusCode, $result2.StatusCode) | Sort-Object
if ($statuses[0] -eq 200 -and $statuses[1] -eq 409) {
    Write-Host "Test PASSED! One request returned 200, another 409." -ForegroundColor Green
} else {
    Write-Host "Test FAILED. Expected: 200 and 409, got: $($statuses[0]) and $($statuses[1])" -ForegroundColor Red
}
