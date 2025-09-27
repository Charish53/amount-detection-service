# AI-Powered Amount Detection in Medical Documents

A production-ready backend service demonstrating SOLID principles, design patterns, and robust architecture for extracting and classifying monetary amounts from medical documents.

## 🏗️ Architecture Overview

This project implements a sophisticated amount detection pipeline using:

- **Chain of Responsibility Pattern**: Each processing step is a distinct handler
- **Strategy Pattern**: Pluggable context classification strategies
- **Builder Pattern**: Flexible pipeline construction
- **Dependency Injection**: Loose coupling and testability
- **SOLID Principles**: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion

## 📁 Project Structure

```
amount-detection-service/
├── src/
│   ├── interfaces/           # Core contracts and abstractions
│   │   ├── IAmountProcessor.ts
│   │   ├── IOcrEngine.ts
│   │   ├── IGuardrail.ts
│   │   ├── IContextStrategy.ts
│   │   └── IDocument.ts
│   ├── models/              # Data models and DTOs
│   │   ├── RawExtractionResult.ts
│   │   ├── NormalizationResult.ts
│   │   ├── ClassificationResult.ts
│   │   ├── FinalAmountResult.ts
│   │   └── GuardrailResult.ts
│   ├── services/            # Core business logic
│   │   ├── OcrService.ts
│   │   └── AmountDetectionService.ts
│   ├── processors/          # Pipeline processors
│   │   ├── OcrTextExtractionProcessor.ts
│   │   ├── NumericNormalizerProcessor.ts
│   │   ├── ContextClassifierProcessor.ts
│   │   ├── FinalOutputFormatter.ts
│   │   └── GuardrailProcessor.ts
│   ├── strategies/          # Strategy implementations
│   │   ├── RegexContextStrategy.ts
│   │   └── SimpleGuardrail.ts
│   ├── builders/            # Builder pattern implementations
│   │   └── AmountDetectionPipelineBuilder.ts
│   ├── utils/               # Utility functions
│   │   └── logger.ts
│   └── app.ts              # Application entry point
├── tests/                   # Test suite
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd amount-detection-service
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

### Running the Application

#### Development Mode
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 🔄 Processing Pipeline

The service implements a 4-step processing pipeline:

### Step 1: OCR Text Extraction
- Extracts raw text from documents (text or images)
- Identifies potential numeric tokens
- Extracts currency hints
- Calculates extraction confidence

### Step 2: Numeric Normalization
- Converts raw tokens to normalized numbers
- Handles various currency formats
- Removes formatting artifacts
- Calculates normalization confidence

### Step 3: Context Classification
- Uses regex patterns to classify amounts by context
- Identifies types: `total_bill`, `paid`, `due`, `discount`, `tax`, `subtotal`
- Applies heuristics for unclassified amounts
- Calculates classification confidence

### Step 4: Final Output Formatting
- Creates structured JSON output
- Adds provenance information
- Calculates overall confidence
- Formats final result

## 🛡️ Guardrail System

The service includes a robust guardrail system that:

- Monitors confidence levels at each step
- Triggers early exit for low-quality documents
- Prevents processing of invalid data
- Provides detailed failure reasons

## 📊 Example Usage

```typescript
import { AmountDetectionService } from './services/AmountDetectionService';
import { AmountDetectionPipelineBuilder } from './builders/AmountDetectionPipelineBuilder';
import { OcrService } from './services/OcrService';
import { RegexContextStrategy } from './strategies/RegexContextStrategy';
import { SimpleGuardrail } from './strategies/SimpleGuardrail';

// Initialize dependencies
const ocrEngine = new OcrService();
const contextStrategy = new RegexContextStrategy();
const guardrail = new SimpleGuardrail(0.2);

// Build pipeline
const pipelineBuilder = new AmountDetectionPipelineBuilder(
    ocrEngine,
    contextStrategy,
    guardrail
);

// Create service
const service = new AmountDetectionService(pipelineBuilder);

// Process document
const document = {
    content: "Medical Bill\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00",
    type: 'text' as const
};

const result = await service.detectAmounts(document);
console.log(JSON.stringify(result, null, 2));
```

## 📋 Example Output

### Successful Processing
```json
{
  "currency": "INR",
  "amounts": [
    {
      "type": "total_bill",
      "value": 1250,
      "source": "text: 'Total Amount: INR 1,250.00'"
    },
    {
      "type": "paid",
      "value": 500,
      "source": "text: 'Paid: INR 500.00'"
    },
    {
      "type": "due",
      "value": 750,
      "source": "text: 'Due: INR 750.00'"
    }
  ],
  "status": "ok",
  "overallConfidence": 0.85
}
```

### Guardrail Triggered
```json
{
  "status": "no_amounts_found",
  "reason": "Guardrail triggered: confidence=0.15, status=document_too_noisy"
}
```

## 🧪 Testing

The project includes comprehensive tests covering:

- Unit tests for all processors
- Integration tests for the complete pipeline
- Mock implementations for external dependencies
- Edge case handling
- Error scenarios

Run tests with:
```bash
npm test
```

## 🔧 Configuration

The service can be configured through environment variables:

- `LOG_LEVEL`: Logging level (debug, info, warn, error)
- `MIN_CONFIDENCE_THRESHOLD`: Minimum confidence for processing
- `OCR_SERVICE_TIMEOUT`: OCR service timeout in milliseconds
- `MAX_RETRIES`: Maximum retry attempts

## 🎯 Design Patterns Demonstrated

1. **Chain of Responsibility**: Processing pipeline
2. **Strategy Pattern**: Context classification strategies
3. **Builder Pattern**: Pipeline construction
4. **Dependency Injection**: Service composition
5. **Factory Pattern**: Processor creation
6. **Observer Pattern**: Logging and monitoring

## 🏛️ SOLID Principles Applied

1. **Single Responsibility**: Each class has one reason to change
2. **Open/Closed**: Open for extension, closed for modification
3. **Liskov Substitution**: Derived classes are substitutable for base classes
4. **Interface Segregation**: Clients depend only on interfaces they use
5. **Dependency Inversion**: Depend on abstractions, not concretions

## 🚀 Production Considerations

This implementation demonstrates production-ready features:

- Comprehensive error handling
- Logging and monitoring
- Configurable thresholds
- Batch processing support
- Memory-efficient processing
- Type safety with TypeScript
- Extensive test coverage

## 📈 Future Enhancements

- Machine learning-based context classification
- Support for additional document formats
- Real-time processing capabilities
- Advanced OCR integration
- Performance optimization
- Distributed processing support

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📞 Support

For questions or issues, please open an issue in the repository.
