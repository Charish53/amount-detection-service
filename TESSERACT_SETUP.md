# Native Tesseract OCR Setup

## Installation Instructions

### Ubuntu/Debian:
```bash
sudo apt update
sudo apt install tesseract-ocr tesseract-ocr-eng
```

### CentOS/RHEL:
```bash
sudo yum install tesseract tesseract-langpack-eng
```

### macOS:
```bash
brew install tesseract
```

### Windows:
1. Download from: https://github.com/UB-Mannheim/tesseract/wiki
2. Add to PATH environment variable

## Verify Installation:
```bash
tesseract --version
```

## Language Packs:
For additional languages, install language packs:
```bash
# Ubuntu/Debian
sudo apt install tesseract-ocr-hin  # Hindi
sudo apt install tesseract-ocr-ara  # Arabic

# macOS
brew install tesseract-lang
```

## Configuration:
The service automatically uses:
- **PSM 8**: Optimized for receipts/single words
- **OEM 1**: LSTM OCR engine for better accuracy
- **Character whitelist**: Only relevant characters for receipts
- **Multiple PSM fallbacks**: 8 → 6 → 7 → 13

## Benefits of Native Tesseract:
✅ **Better Performance**: No JavaScript overhead
✅ **Lower Memory Usage**: No browser-based processing
✅ **More Stable**: System-level OCR engine
✅ **Advanced Features**: Full Tesseract command-line options
✅ **Better Receipt Recognition**: Optimized PSM modes
