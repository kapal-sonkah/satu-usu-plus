$ErrorActionPreference = "Stop"
wasm-pack build --target web --out-dir extension/pkg --release
Remove-Item "extension/pkg/.gitignore" -ErrorAction SilentlyContinue
Write-Host "Build complete -> extension/pkg/" -ForegroundColor Green
