# GitHub Ready Backend

This is a single-file Node.js backend project for:
- OCR text ingredient analysis
- chemical name extraction
- PubChem lookup
- expiry date detection

## Files
- `server.js` - main backend code
- `package.json` - dependencies and start script
- `.gitignore` - ignores `node_modules`

## Install
```bash
npm install
```

## Run
```bash
npm start
```

## Default URL
```bash
http://localhost:6000
```

## API Endpoint
### POST `/api/analyze`

Sample request body:
```json
{
  "ocrText": "Ingredients: Sodium Benzoate, Glycerin. Expiry: 25/12/2026"
}
```

Sample response:
```json
{
  "success": true,
  "chemicals": ["Sodium", "Benzoate", "Glycerin"],
  "detectedDates": ["25/12/2026"],
  "hazardResults": [],
  "expiryDaysLeft": 0
}
```
