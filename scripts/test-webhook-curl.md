# Pruebas manuales del Webhook Hotmart 2.0.0

Reemplaza los placeholders (`<APP_URL>`, `<HOTTOK>`, `<PRODUCT_ID>`, `<DRAFT_TOKEN>`) con valores de tu entorno. **No guardes secretos reales en este archivo.**

- Local: `http://localhost:3000`
- Producción: `https://tu-dominio.vercel.app`

---

## 1. Hottok inválido (debe responder `401 Unauthorized`)

### curl (Bash)
```bash
curl -i -X POST "<APP_URL>/api/webhooks/hotmart" \
  -H "Content-Type: application/json" \
  -H "x-hotmart-hottok: token-invalido" \
  -d '{
    "version": "2.0.0",
    "event": "PURCHASE_APPROVED",
    "data": {
      "product": { "id": <PRODUCT_ID> },
      "buyer": { "email": "test@example.com", "name": "Test Buyer" },
      "purchase": {
        "transaction": "HP_TEST_0001",
        "status": "APPROVED",
        "origin": { "xcod": "<DRAFT_TOKEN>" }
      }
    }
  }'
```

### PowerShell (Windows)
```powershell
$body = @{
  version = "2.0.0"
  event = "PURCHASE_APPROVED"
  data = @{
    product = @{ id = <PRODUCT_ID> }
    buyer = @{ email = "test@example.com"; name = "Test Buyer" }
    purchase = @{
      transaction = "HP_TEST_0001"
      status = "APPROVED"
      origin = @{ xcod = "<DRAFT_TOKEN>" }
    }
  }
} | ConvertTo-Json -Depth 5

Invoke-WebRequest -Method Post -Uri "<APP_URL>/api/webhooks/hotmart" `
  -Headers @{ "x-hotmart-hottok" = "token-invalido" } `
  -ContentType "application/json" -Body $body
```

---

## 2. Compra aprobada (`200 OK`, `action: "approved"`, `is_premium = true`)

### curl (Bash)
```bash
curl -i -X POST "<APP_URL>/api/webhooks/hotmart" \
  -H "Content-Type: application/json" \
  -H "x-hotmart-hottok: <HOTTOK>" \
  -d '{
    "version": "2.0.0",
    "event": "PURCHASE_APPROVED",
    "data": {
      "product": { "id": <PRODUCT_ID> },
      "buyer": { "email": "comprador@example.com", "name": "Sofía Prueba" },
      "purchase": {
        "transaction": "HP_TEST_0001",
        "status": "APPROVED",
        "origin": { "xcod": "<DRAFT_TOKEN>" }
      }
    }
  }'
```

### PowerShell (Windows)
```powershell
$body = @{
  version = "2.0.0"
  event = "PURCHASE_APPROVED"
  data = @{
    product = @{ id = <PRODUCT_ID> }
    buyer = @{ email = "comprador@example.com"; name = "Sofía Prueba" }
    purchase = @{
      transaction = "HP_TEST_0001"
      status = "APPROVED"
      origin = @{ xcod = "<DRAFT_TOKEN>" }
    }
  }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Method Post -Uri "<APP_URL>/api/webhooks/hotmart" `
  -Headers @{ "x-hotmart-hottok" = "<HOTTOK>" } `
  -ContentType "application/json" -Body $body
```

---

## 3. Reenvío duplicado (idempotencia — `200 OK`, `action: "duplicate_approved"`)

Vuelve a ejecutar **exactamente el mismo comando** del paso 2 con la misma transacción `HP_TEST_0001`. Debe responder `200 OK` sin error ni filas duplicadas en `orders`.

---

## 4. Reembolso sobre la misma transacción (`200 OK`, `action: "refunded"`, `is_premium = false`)

### curl (Bash)
```bash
curl -i -X POST "<APP_URL>/api/webhooks/hotmart" \
  -H "Content-Type: application/json" \
  -H "x-hotmart-hottok: <HOTTOK>" \
  -d '{
    "version": "2.0.0",
    "event": "PURCHASE_REFUNDED",
    "data": {
      "product": { "id": <PRODUCT_ID> },
      "buyer": { "email": "comprador@example.com", "name": "Sofía Prueba" },
      "purchase": {
        "transaction": "HP_TEST_0001",
        "status": "REFUNDED",
        "origin": { "xcod": "<DRAFT_TOKEN>" }
      }
    }
  }'
```

### PowerShell (Windows)
```powershell
$body = @{
  version = "2.0.0"
  event = "PURCHASE_REFUNDED"
  data = @{
    product = @{ id = <PRODUCT_ID> }
    buyer = @{ email = "comprador@example.com"; name = "Sofía Prueba" }
    purchase = @{
      transaction = "HP_TEST_0001"
      status = "REFUNDED"
      origin = @{ xcod = "<DRAFT_TOKEN>" }
    }
  }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Method Post -Uri "<APP_URL>/api/webhooks/hotmart" `
  -Headers @{ "x-hotmart-hottok" = "<HOTTOK>" } `
  -ContentType "application/json" -Body $body
```

---

## 5. Verificar estado por polling (`/gracias`)

```powershell
Invoke-RestMethod -Uri "<APP_URL>/api/calendars/<CALENDAR_ID>/status" `
  -Headers @{ "x-draft-token" = "<DRAFT_TOKEN>" }
```
