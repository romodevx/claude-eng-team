# CFDI integration modes: decide who builds, seals and stamps
Verified: 2026-12-01 against provider documentation and SAT sources listed below.

Start each provider discussion with: **Who builds the CFDI XML? Who seals it with the issuer's CSD? Do you receive XML or your own JSON schema?** Then identify who sends it for certification, who stores the CSD, and the exact response and recovery contract. A provider can be an API layer rather than the SAT-authorized PAC that actually stamps. Ask for the stamping legal entity/RFC.

## Mode 1 — sealed XML to stamp-only

**Flow:** Our service builds the full CFDI 4.0 XML, creates the cadena original, loads and uses the issuer's CSD to seal it. We send the sealed XML (sometimes base64 or a batch archive) to the PAC. The PAC validates it, assigns UUID, adds TFD 1.1 and forwards it to SAT. The response is the stamped XML/TFD and provider metadata, or validation/incidence errors.

**CSD:** remains in our vault/HSM. The PAC should not need the issuer's private key for stamping; confirm that a provider's operation really is stamp-only. This gives portable XML and the strongest control, but our team owns catalog/XSD/XSLT, exact rounding, key protection, response reconciliation and PDF rendering.

**Generic XML shape:** Exact transport envelope varies; this XML is the document, not a provider REST wrapper.

```xml
<cfdi:Comprobante xmlns:cfdi="http://www.sat.gob.mx/cfd/4" Version="4.0"
  Fecha="2026-12-01T10:15:00" Sello="BASE64_CSD_SIGNATURE"
  NoCertificado="30001000000500003416" Certificado="BASE64_CER_DER"
  SubTotal="1000.00" Moneda="MXN" Total="1160.00" TipoDeComprobante="I"
  Exportacion="01" LugarExpedicion="42501">
  <cfdi:Emisor Rfc="EKU9003173C9" Nombre="ESCUELA KEMPER URGATE" RegimenFiscal="601"/>
  <cfdi:Receptor Rfc="XAXX010101000" Nombre="PUBLICO EN GENERAL"
    DomicilioFiscalReceptor="42501" RegimenFiscalReceptor="616" UsoCFDI="S01"/>
  <cfdi:Conceptos><cfdi:Concepto ClaveProdServ="81112100" Cantidad="1" ClaveUnidad="E48"
    Descripcion="Servicio" ValorUnitario="1000.00" Importe="1000.00" ObjetoImp="02"/></cfdi:Conceptos>
</cfdi:Comprobante>
```

**Provider example and authorization:** Solución Factible `timbrar` / `timbrarBase64`, Timbox `timbrar_cfdi`, Prodigia `timbrarCfdi`, Edicom `getCfdi`/`getTimbreCfdi`, Formas Digitales `TimbrarCFDI`, and Diverza `stamp` have sealed XML pathways in research; these named PACs were on the SAT authorized list on 2026-12-01. Solución Factible has a public test environment; other credentials/sandbox conditions vary (see [pacs.md](pacs.md)). **Finkok is revoked since 2019** and is not an authorized-list alternative. **SW Timbrado is revoked as Luna Soft since 13/11/2026**; the SW layer says it now routes through Digital Factura and SIFEI, both authorized.

**Request/response shape:** Ask for exact content type, encoding, limits, request ID and error contract. Provider-specific SOAP/REST field wrappers must be copied from its current docs. Prodigia documents SOAP and REST; Solución Factible accepts XML/base64 or ZIP up to 5 MB on the researched SOAP operation. Research did not verify a single common response envelope. Expected business result is stamped XML (or TFD only where chosen) with UUID, certification date and SAT seal data; persist it unchanged. Errors include malformed XML, XSD/business-rule failures, invalid or revoked CSD seal and catalog/receptor validation. CFDI40102 is confirmed for a seal mismatch; other code mappings should come from current SAT matrix.

**Retry/timeout:** PAC-specific idempotency guarantees are not generally documented in this research. Mark unknown per provider. Persist the intended invoice and stable business key before sending. If connection times out after request transmission, query the provider by its request/reference or query status before retrying; never assume the PAC did not stamp. For failover, reconcile with primary PAC first and ensure the backup cannot double-stamp. Choose when we need portability, custody of the CSD and control over XML.

## Mode 2 — unsealed XML; PAC seals with stored CSD and stamps

**Flow:** Our service builds the CFDI XML model and validates its business data, but sends an unsealed document. The PAC loads the issuer CSD, generates the official cadena, seals and stamps. The result is stamped XML with TFD/UUID or errors. The certificate and private key remain at the PAC once enrolled; some providers also accept credentials inline, which is a distinct custody risk.

```xml
<cfdi:Comprobante xmlns:cfdi="http://www.sat.gob.mx/cfd/4" Version="4.0"
  Fecha="2026-12-01T10:15:00" Sello="" NoCertificado="" Certificado=""
  SubTotal="1000.00" Moneda="MXN" Total="1160.00" TipoDeComprobante="I"
  Exportacion="01" LugarExpedicion="42501">
  <!-- Emisor, Receptor, Conceptos and Impuestos omitted; send a complete XML document. -->
</cfdi:Comprobante>
```

**Providers/status:** Prodigia's `CALCULAR_SELLO` can use its stored CSD; Diverza `issue` accepts unsealed XML with a whitelisted CSD. **SW `issue` is revoked as Luna Soft since 13/11/2026**; SW says it continues through Digital Factura and SIFEI. **Finkok is revoked since 2019**; its `sign_stamp` path is in technical docs, but legal authorization/current stamping basis is **UNVERIFIED**. Confirm actual PAC, CSD owner, authorization and contract before procurement.

**Request/response, errors and retry:** send complete CFDI XML with blank seal/certificate fields only if the provider's guide expressly requires that representation. Prodigia supports stored certificate or inline certificate/key/password option; Diverza reports a whitelisted CSD. Exact field names/envelopes are provider-specific. Response should return the provider-sealed CFDI/TFD and UUID; capture incidence list and status. Errors include missing/unrecognized CSD, invalid CSD, XML rules and PAC errors. Retry/idempotency behavior is provider-specific and **UNVERIFIED** unless contractually documented; query by request ID/UUID before retry. Choose this mode when we own the XML model but delegate cryptography and accept provider key custody.

## Mode 3 — proprietary JSON; provider builds, seals and stamps

**Flow:** Our application maps a domain invoice into the provider's schema. The provider constructs CFDI XML, calculates totals/rounding, seals using CSD it stores, stamps, and may return PDF or send email. We receive a provider object plus XML/UUID/status/download handles. This is fastest to integrate but the JSON contract, rounding and complement mapping are proprietary; switching provider means remapping.

The following three payloads are **illustrative — confirm against the linked provider docs**. Research confirms the provider's broad input approach, but not every exact JSON field in these blocks. Do not treat them as copy/paste contracts.

### Facturapi — JSON invoice

**Illustrative — confirm against https://docs.facturapi.io/api/**. Research confirms `POST /v2/invoices`, customer/items, product attributes, `payment_form` and `use` examples. The endpoint is a Facturapi API layer, not itself a named PAC; underlying PAC is **UNVERIFIED**. Test keys (`sk_test_`) select test mode on the same host.

```json
{
  "customer": {
    "legal_name": "ESCUELA KEMPER URGATE",
    "tax_id": "EKU9003173C9",
    "tax_system": "601",
    "address": {"zip": "42501"}
  },
  "items": [{
    "quantity": 1,
    "product": {
      "description": "Servicio",
      "product_key": "81112100",
      "price": 1000.00,
      "tax_included": false,
      "taxes": [{"type": "IVA", "rate": 0.16}]
    }
  }],
  "payment_form": "03",
  "use": "G03"
}
```

### FiscalAPI — JSON by values

**Illustrative — confirm against https://docs.fiscalapi.com/**. Research confirms `POST /api/v4/invoices`, by-values and by-references modes, API-key/tenant-key authentication and `Idempotency-Key`; exact invoice property names are **UNVERIFIED**. FiscalAPI says it builds XML, seals and stamps. Underlying PAC is **UNVERIFIED**.

```json
{
  "issuer": {"rfc": "EKU9003173C9", "regime": "601", "postalCode": "42501"},
  "recipient": {"rfc": "XAXX010101000", "name": "PUBLICO EN GENERAL", "usage": "S01"},
  "items": [{
    "productServiceKey": "81112100",
    "quantity": 1,
    "unitKey": "E48",
    "description": "Servicio",
    "unitPrice": 1000.00,
    "taxes": [{"tax": "002", "factor": "Tasa", "rate": 0.16}]
  }],
  "paymentMethod": "PUE",
  "paymentForm": "03"
}
```

### Facturama — API Web / Multiemisor

**Illustrative — confirm against https://facturama.mx/docs/es/bienvenidos**. Research confirms JSON endpoints `/3/cfdis` and `/api-lite/4/cfdis`, Basic auth, and per-RFC stored certificates for Multiemisor; exact nested JSON field names are not guaranteed by the captured facts. Facturama states that it uses authorized PACs; provider identity is **UNVERIFIED**.

```json
{
  "CfdiType": "I",
  "PaymentForm": "03",
  "PaymentMethod": "PUE",
  "Issuer": {"Rfc": "EKU9003173C9", "FiscalRegime": "601"},
  "Receiver": {"Rfc": "XAXX010101000", "CfdiUse": "S01", "FiscalRegime": "616", "TaxZipCode": "42501"},
  "Items": [{
    "ProductCode": "81112100",
    "Quantity": 1,
    "UnitCode": "E48",
    "Description": "Servicio",
    "UnitPrice": 1000.00,
    "Taxes": [{"Name": "IVA", "Rate": 0.16}]
  }]
}
```

### Mapping into CFDI nodes

| Input concept (meaning, not guaranteed property name) | CFDI target |
|---|---|
| Issuer RFC, legal name, regime | `cfdi:Emisor@Rfc`, `@Nombre`, `@RegimenFiscal` |
| Receiver RFC/name/postal code/regime/use | `cfdi:Receptor` matching attributes `Rfc`, `Nombre`, `DomicilioFiscalReceptor`, `RegimenFiscalReceptor`, `UsoCFDI` |
| Invoice type, issue place/date, currency, export value | `cfdi:Comprobante` attributes `TipoDeComprobante`, `LugarExpedicion`, `Fecha`, `Moneda`, `Exportacion` |
| Payment method/form | `MetodoPago`, `FormaPago`; PPD requires form 99 and later REP |
| Product/service key, quantity, unit, description, unit price, amount, object-of-tax | `cfdi:Concepto` attributes `ClaveProdServ`, `Cantidad`, `ClaveUnidad`, `Descripcion`, `ValorUnitario`, `Importe`, `ObjetoImp` |
| Tax base, tax code, factor, rate, tax amount | concept and summary `Impuestos` → `Traslado` / `Retencion` |
| Related invoice / partial payment | `CfdiRelacionados` or Pagos `DoctoRelacionado`, depending on operation |

Ask whether JSON values are computed by provider or passed through as exact XML values; how to retrieve immutable stamped XML; how corrections and custom complements map; and whether response is synchronous or job-based. Facturapi response includes an invoice object with UUID/status/cancellation status and XML/PDF/ZIP downloads. Exact FiscalAPI/Facturama result shapes are provider-specific; require response schemas and code lists.

**Idempotency/timeouts:** FiscalAPI supports `Idempotency-Key`. For Facturapi and Facturama, a guaranteed idempotency contract was not verified here. For any provider, ask key scope, retention window, same-key/different-body behavior, timeout semantics, lookup by external reference, and whether a retry can stamp twice. On unknown outcome, query the invoice/status before resubmitting. JSON mode is suited to an MVP or an ERP-led workflow when provider coupling and CSD custody are accepted.

## Mode 4 — Retenciones 2.0

Retenciones is its own document family (`Retenciones` version 2.0), separate from CFDI `TipoDeComprobante`; do not model it as a CFDI I/E/P value. Build a Retenciones XML and either sign it on our side and send for stamp-only, or use a provider's JSON/API capability if confirmed. Research identifies `http://www.sat.gob.mx/esquemas/retencionpago/2` and the XSD path ending `retencionpagov2.xsd`.

**Request/response:** exact XML/JSON provider contracts and all Retenciones fields were not included in the research, so no invented request payload is shown. Ask whether the service handles the 2.0 base document and the required complement for the specific withholding case. Facturama lists `POST /2/retenciones`; Facturapi's API includes retenciones tools; **SW Retenciones is revoked as Luna Soft since 13/11/2026** and SW says it now routes through Digital Factura and SIFEI. **Comercio Digital's retenciones stamping is revoked since 20/10/2026**; do not select it. Finkok's legal status is revoked since 2019 and current basis is **UNVERIFIED**. See [pacs.md](pacs.md).

Cancellation/status follows the Retenciones-specific service and SAT response codes (codes 1201–1205 and 1300–1314 appear in the 2026 Anexo 29 research); use the current matrix. Reconcile asynchronous acceptance/status, do not treat transport-level success as final. Idempotency guarantees are provider-specific and **UNVERIFIED**.

## Mode 5 — cancellation: signed request vs CSD at provider

Cancellation is a lifecycle request, not deletion of a stamped document. Persist original XML/UUID and request outcome. Motives: `01` errors with relationship (issue replacement first with `TipoRelacion=04`, set `FolioSustitucion` to new UUID); `02` error without relationship; `03` operation not carried out; `04` nominative operation in a global invoice. SAT requires replacement folio for 01. Facturapi's API asks `substitution` for 01 and 04; provider schema differs from SAT rule. Current acceptance, exemptions, response codes and deadlines are in [legal.md](legal.md).

### Client-signed XML mode

Our service builds and signs the SAT cancellation XML using the allowed credential, then sends it to the provider as a relay. Finkok (revoked since 2019; current legal basis **UNVERIFIED**) documents `cancel_signature`; Solución Factible and Prodigia expose signed XML request operations; Edicom has `cancelaCFDiSigned`. These are technical pathways only: authorization and current legal stamping entity still need verification. The signing XML example and algorithm caveat are in [technical.md](technical.md). The exact SAT/PAC response varies; store receipt, UUID, status and incidence codes.

### Provider signs with CSD

Send UUID, motive, replacement UUID when applicable; provider uses enrolled CSD or credentials passed with request. Examples include Facturapi `DELETE /v2/invoices/{id}?motive=...&substitution=...` using stored CSD, Facturama DELETE with `motive` and `uuidReplacement`, and provider-specific CSD/PFX services. Never assume property names are portable. Ask who holds key, whether it is stored or sent per call, and how access/deletion is audited.

If acceptance is required, SAT status may remain `En proceso`; receptor has the researched three-business-day window, with silence as acceptance under the stated first-request rule. A rejected request requires a new cancellation workflow. Since 2026-01-01, REP is excluded from the ≤MXN 1,000 no-acceptance exception according to RMF 2026. Poll status after submitting; an HTTP success or receipt is not the final cancelled state. 2026 Anexo 29 response codes include 201–210 for CFDI and 1201–1205 / 1300–1314 for retenciones; relevant codes and interpretations are in legal.md.

## Mode 6 — SAT descarga masiva using FIEL

This is a SAT web service workflow, not PAC stamping. The taxpayer authenticates with e.firma/FIEL, submits a download request, checks it asynchronously, then retrieves ZIP packages containing CFDIs and/or metadata. Keep FIEL custody separate from the CSD used to seal invoices.

1. Authenticate and obtain the SAT token using the FIEL certificate/private key.
2. `SolicitaDescarga`: submit filters/document type and request signature; store SAT request ID.
3. `VerificaSolicitudDescarga`: poll using the SAT request ID until complete or terminal status; record package IDs.
4. `Descargar`: retrieve each package and validate/extract the ZIP; persist source, dates, request and package metadata.

The status progression and precise SOAP message fields vary by the SAT service contract version; do not invent an XML request here. Confirm the current WSDL and signing rules. `NoCertificado` for descarga masiva uses decimal certificate serial, unlike CFDI `NoCertificado` ASCII serial conversion. `phpcfdi/sat-ws-descarga-masiva` and `satcfdi` are researched client options. A provider may offer a wrapper (FiscalAPI add-on or SW service); confirm whether it calls SAT directly and whose FIEL is used. Error handling must distinguish auth/signature failure, rejected request, incomplete packages and transient poll/download failures. Repeating a poll is expected; do not create duplicate business imports when packages are redelivered.

## Provider × mode matrix

“✓” means research found a documented or described path, not a guarantee of current availability. Authorization column refers to the stamping legal entity in the research snapshot (2026-12-01). “Layer” means provider is not itself on the SAT PAC list or the underlying PAC was undisclosed.

| Provider | JSON creates/seals/stamps | Unsealed XML PAC seals | Sealed XML stamp-only | Retenciones / cancellation | SAT status |
|---|---:|---:|---:|---|---|
| Facturapi | ✓ | Not found | Not found | Retenciones tools; cancel stored CSD; test keys | API layer; underlying PAC **UNVERIFIED** |
| FiscalAPI | ✓ | Not found | Not found | Retenciones/complements not confirmed in detailed provider list; cancellation supported, parameter details **UNVERIFIED** | Layer; underlying PAC **UNVERIFIED** |
| Facturama | ✓ | Not documented | Not documented | Retenciones endpoint; cancellation with stored CSD | Layer; underlying PAC **UNVERIFIED** |
| Gigstack | ✓ | Not found | Not found | Async cancel; Pagos and CP documented | Layer; actual PAC **UNVERIFIED** |
| Prodigia / PADE | Partial `cfdiJson` | ✓ `CALCULAR_SELLO` | ✓ SOAP/REST | Signed XML or CSD cancellation; complement versions partly **UNVERIFIED** | Authorized PAC in snapshot |
| Solución Factible | Connector format, not JSON | Not found | ✓ `timbrar` / `timbrarBase64` | Signed XML or credentials; complement coverage in pacs.md | Authorized PAC in snapshot |
| Diverza | Not found | ✓ `issue` | ✓ `stamp` | Cancel endpoint; CFDI 4.0 path **UNVERIFIED** | Authorized PAC in snapshot |
| Edicom | **UNVERIFIED** | **UNVERIFIED** | ✓ | Signed/PFX/async cancellation; complement matrix **UNVERIFIED** | Authorized PAC in snapshot |
| Timbox | Not found | Not found | ✓ | CSD in request; complement matrix **UNVERIFIED** | Authorized PAC in snapshot |
| Formas Digitales | **UNVERIFIED** | **UNVERIFIED** | ✓ `TimbrarCFDI` | CSD per cancellation request; complement versions **UNVERIFIED** | Authorized PAC in snapshot |
| **SW Sapien / SmarterWeb — revoked 13/11/2026** | ✓ | ✓ `issue` | ✓ `stamp` | Several cancel modes; routes now through Digital Factura/SIFEI per provider | Luna Soft authorization revoked; downstream route reported |
| **Finkok — revoked since 2019** | No JSON found | ✓ `sign_stamp` | ✓ `stamp` / `quick_stamp` | Signed and CSD cancellation; current legal basis **UNVERIFIED** | On SAT revoked list since 2019 |
| **Comercio Digital — revoked 20/10/2026** | Not evaluated for selection | Not evaluated | Sealed XML path in older research | Retenciones / cancel documented in old API research | Revoked; do not use |

No mode is inferred from “PAC” marketing. Check the current legal entity, RFC and mode docs with the re-verification procedure in [pacs.md](pacs.md).

## Questions to ask any provider

- Who legally stamps each CFDI? Give legal entity, RFC and current SAT authorization evidence. Does a subcontractor or downstream PAC stamp?
- Do you accept **sealed XML, unsealed XML, proprietary JSON, or more than one**? For each, who builds XML, who creates the cadena, who seals and who adds TFD?
- Exactly where does CSD/FIEL live? Stored, HSM, per-call upload, or customer-operated? Can we export/delete it on exit?
- Show the request/response schemas and real error catalog for CFDI 4.0, Retenciones, Pagos, Nómina, Carta Porte and Comercio Exterior versions in scope.
- What is synchronous? What is asynchronous? Provide request IDs, lookup operations, callback/polling rules, and final SAT status query path.
- What idempotency key is supported, how long is it retained, and what happens when a timeout occurs after SAT stamps?
- Can we recover original stamped XML, TFD, PDF, cancellation receipt and status after an outage or contract end?
- What are rate/size limits, SLA, sandbox boundaries, support escalation, retention/subprocessors, per-stamp and cancellation fees, and failover process?
- Can we exercise failover in sandbox and prove one business invoice cannot be stamped by two PACs?

## Sources

- [SAT authorized PAC list](https://www.sat.gob.mx/portal/public/tramites/lista-de-proveedores-autorizados-de-certificacion-de-cfdi)
- [SAT revoked PAC list](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/proveedores_revocados.htm)
- [SAT CFDI 4.0 XSD](https://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd)
- [CFDI 4.0 namespace identifier](http://www.sat.gob.mx/cfd/4)
- [Retenciones 2.0 namespace identifier](http://www.sat.gob.mx/esquemas/retencionpago/2)
- [SAT Anexo 20 and guides](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/anexo_20.htm)
- [SAT cancellation scheme 2026](https://www.sat.gob.mx/minisitio/Factura/documentos/Esquema_de_cancelacion_de_CFDI_2026.pdf)
- [Facturapi API reference](https://docs.facturapi.io/api/)
- [FiscalAPI modes and API docs](https://docs.fiscalapi.com/modes-of-operation)
- [Facturama docs](https://facturama.mx/docs/es/bienvenidos)
- [Prodigia docs](https://docs.prodigia.com.mx/)
- [Solución Factible integration center](https://solucionfactible.com/sfic/)
- [Diverza legacy API spec](https://diverza.docs.apiary.io/)
- [Edicom CFDI WSDL](https://cfdiws.sedeb2b.com/EdiwinWS/services/CFDi?wsdl)
- [Timbox integration reference](https://github.com/TimboxIntegracion/timbox-cfdi4.0)
- [Formas Digitales developer page](https://www.formasdigitales.mx/desarrolladores)
- [SW provider docs — SW authorization revoked 13/11/2026](https://developers.sw.com.mx/)
- [SAT download service reference](https://developers.sw.com.mx/knowledge-base/consumo-webservice-descarga-masiva-sat/)
- [phpcfdi SAT download client](https://github.com/phpcfdi/sat-ws-descarga-masiva)
- [SAT status SOAP service](https://consultaqr.facturaelectronica.sat.gob.mx/ConsultaCFDIService.svc?wsdl)
