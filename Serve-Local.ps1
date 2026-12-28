param([ValidateSet("Kissan","Wedding")][string]$Site = "Kissan")
$ErrorActionPreference = "Stop"
$root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot $Site))
$sep = [System.IO.Path]::DirectorySeparatorChar
$mime = @{".html"="text/html; charset=utf-8"; ".js"="text/javascript"; ".mjs"="text/javascript"; ".css"="text/css"; ".webp"="image/webp"; ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".svg"="image/svg+xml"; ".ttf"="font/ttf"; ".woff2"="font/woff2"; ".mp4"="video/mp4"; ".txt"="text/plain; charset=utf-8"; ".json"="application/json"}
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
$listener.Start()
$port = ([Net.IPEndPoint]$listener.LocalEndpoint).Port
$url = "http://127.0.0.1:$port/"
Write-Host "$Site running at $url"
Write-Host "Keep this window open while viewing. Press Ctrl+C to stop."
Start-Process $url
try {
 while ($true) {
  $client = $listener.AcceptTcpClient()
  try {
   $client.ReceiveTimeout=4000
   $client.SendTimeout=15000
   $stream=$client.GetStream()
   $reader=[IO.StreamReader]::new($stream,[Text.Encoding]::ASCII,$false,1024,$true)
   $request=$reader.ReadLine()
   if (!$request) {continue}
   $bits=$request.Split(' ')
   if ($bits.Count -lt 3 -or $bits[0] -notin @("GET","HEAD")) {continue}
   $rangeHeader=""
   while ($null -ne ($line=$reader.ReadLine()) -and $line -ne "") {
    if ($line -match '^Range:\s*(.*)$') {$rangeHeader=$Matches[1]}
   }
   $rel=[Uri]::UnescapeDataString(($bits[1] -split '\?',2)[0]).TrimStart('/').Replace('/', $sep)
   if (!$rel) {$rel="index.html"}
   $file=[IO.Path]::GetFullPath((Join-Path $root $rel))
   if (!$file.StartsWith($root+$sep,[StringComparison]::OrdinalIgnoreCase) -or ![IO.File]::Exists($file)) {
    $data=[Text.Encoding]::ASCII.GetBytes("HTTP/1.1 404 Not Found`r`nContent-Length: 0`r`nConnection: close`r`n`r`n")
    $stream.Write($data,0,$data.Length);continue
   }
   $length=(Get-Item -LiteralPath $file).Length
   $start=[long]0;$end=[long]($length-1);$status="200 OK";$extra=""
   if ($rangeHeader -match '^bytes=(\d+)-(\d*)$') {
    $start=[long]$Matches[1]
    if ($Matches[2]) {$end=[Math]::Min($end,[long]$Matches[2])}
    if ($start -gt $end) {
     $data=[Text.Encoding]::ASCII.GetBytes("HTTP/1.1 416 Range Not Satisfiable`r`nContent-Range: bytes */$length`r`nContent-Length: 0`r`nConnection: close`r`n`r`n")
     $stream.Write($data,0,$data.Length);continue
    }
    $status="206 Partial Content";$extra="Content-Range: bytes $start-$end/$length`r`n"
   }
   $count=[long]($end-$start+1)
   $type=$mime[[IO.Path]::GetExtension($file).ToLowerInvariant()]
   if (!$type) {$type="application/octet-stream"}
   $header="HTTP/1.1 $status`r`nContent-Type: $type`r`nContent-Length: $count`r`nAccept-Ranges: bytes`r`n${extra}Connection: close`r`n`r`n"
   $data=[Text.Encoding]::ASCII.GetBytes($header);$stream.Write($data,0,$data.Length)
   if ($bits[0] -eq "GET" -and $count -gt 0) {
    $fs=[IO.File]::OpenRead($file)
    try {
     $null=$fs.Seek($start,[IO.SeekOrigin]::Begin)
     $buf=New-Object byte[] 65536
     while ($count -gt 0) {
      $n=$fs.Read($buf,0,[int][Math]::Min([long]$buf.Length,$count))
      if ($n -le 0) {break}
      $stream.Write($buf,0,$n);$count-=$n
     }
    } finally {$fs.Dispose()}
   }
  } catch { Write-Verbose $_ } finally {$client.Close()}
 }
} finally {$listener.Stop()}
