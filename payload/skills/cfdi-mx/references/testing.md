# CFDI testing strategy and sandbox inventory
Verified: 2026-12-01 against SAT test resources, library docs and provider docs in Sources.

Use synthetic invoices and public SAT test CSDs only. Never use production customer XML, CSD/FIEL files, PAC production tokens or live customer data in tests. Test CSDs do not work in production. Sandbox stamps are not SAT-valid CFDIs and their UUIDs are not found by SAT verification.

## Test RFC fixtures and CSD

The research identifies SAT public test CSDs and a Facturama mirror. A common legal-entity fixture is RFC `EKU9003173C9`, name `ESCUELA KEMPER URGATE`, postal code `42501`; other listed RFCs include H&E951128469, IIA040805DZ4, URE180429TM6, and individuals CACX7605101P8 and FUNK671228PH6. Facturama's mirror lists test-certificate password `12345678a`. The password applies only to that public test set; never treat it as a production secret. Obtain the current certificates from SAT's test-certificate page and confirm fixture validity before use. Do not commit downloaded `.cer`, `.key`, `.pem`, `.p12` or `.pfx` files.

Use fixtures that cover: individual and company; taxable and exempt concepts; currencies and decimal boundaries; PUE/PPD/REP; cancellation replacement; at least one complement per supported family; generic/public and foreign receivers; expired/revoked test certificate handling; malformed XML; invalid catalog date; CSD mismatch; timeout after request submission.

## Sandbox inventory from research

| Provider | Researched test setup | Restrictions / caveat |
|---|---|---|
| Facturapi | `sk_test_` API keys, same host; key chooses mode | Test invoices are not sent to SAT; test UUID is not visible there. |
| FiscalAPI | `https://test.fiscalapi.com` | Separate test account; research says free for 30 days. Confirm current access. |
| Facturama | `https://apisandbox.facturama.mx`; registration via `https://dev.facturama.mx/api/registro` | Free sandbox, no fiscal validity; production host differs. |
| Solución Factible | `https://testing.solucionfactible.com/ws/services/Timbrado`, public demo credentials documented in research | Issuance test service has a separate test URL; confirm credentials on provider docs. |
| Prodigia | `https://pruebas.pade.mx` with separate DB/users or `prueba=true` | No public demo credentials found; registration required. |
| Timbox | `https://staging.ws.timbox.com.mx/timbrado_cfdi40/wsdl` | Credentials assigned by provider; public creds **UNVERIFIED**. |
| Formas Digitales | `https://dev33.facturacfdi.mx/WSTimbradoCFDIService?wsdl` | SOAP test endpoint. |
| Diverza | Demo host `serviciosdemo.diverza.com` | Host came from community library and is **UNVERIFIED**; captured API spec is legacy. |
| Edicom | `*Test` operations on same WSDL endpoint | The exact test operation names include `getCfdiTest`, `getTimbreCfdiTest`, `getUUIDTest`. |
| **SW Sapien — revoked as Luna Soft 13/11/2026** | Research lists `services.test.sw.com.mx`, management test host, test portal and test creds on request | Stated route is now Digital Factura/SIFEI; confirm sandbox actually exercises intended downstream authorized PAC. |
| **Finkok — revoked since 2019** | Research listed `demo-facturacion.finkok.com` SOAP demo and self-signup | Technical sandbox existence does not resolve revoked authorization or current legal basis. |

Provider test URLs and access can change; use the linked official docs and never infer production host from a test endpoint. Do not put test API credentials in committed files.

## Test pyramid

### Unit and property tests

- Decimal rounding/tolerance lower and upper bounds, MXN/foreign-currency precision, grouped tax totals, discount/subtotal/total conservation.
- PPD/REP balance invariant `ImpSaldoInsoluto = ImpSaldoAnt − ImpPagado`, increasing `NumParcialidad`, proportional tax allocation and zero final balance.
- Catalog effective dates and full `UsoCFDI` ↔ `RegimenFiscalReceptor` matrix.
- Cancellation motive workflow: replacement relation before motive 01; no substitution for 02/03; global replacement path for 04.
- CSD serial conversion (hex bytes to ASCII for CFDI), cert/key match, validity and seal/verify round trip.
- Date timezone conversion, 72-hour boundary and future-date rejection; use deterministic fixed clocks.

### XML and cadena golden fixtures

- Validate against pinned SAT XSD plus each complement XSD and the current error matrix.
- Golden cadena fixtures should compare our builder against Saxon output for base CFDI, Pagos, Nómina, Carta Porte, Comercio Exterior, Retenciones and local tax examples where source is available.
- Include optional attributes absent/present, whitespace collapse, tabs/CR/LF, XML entities, namespaces and child order. TFD must not enter CFDI cadena.
- Verify issuer seal and TFD seal independently; test malformed Base64, bad certificate, wrong RFC and modified XML.
- Keep each fixture tied to a source artifact version and catalog release date.

### Contract and lifecycle tests

For every PAC adapter, contract-test request content type/encoding, success response, stamped XML, errors, idempotency behavior, timeout/unknown outcome, status lookup, cancellation response, pending acceptance, rejection and duplicate prevention. Use a deterministic mock for normal CI. Test each feature flag both ON and OFF.

Test state transitions such as `draft → sealed → stamped → cancel-requested → cancelled` and rejection back to current-valid status. Ensure retry after lost response consults existing request/UUID before resubmitting. Async providers need request IDs, callback/poll logic and terminal-state handling. Test multi-PAC failover only after the primary response is reconciled.

### Integration / sandbox tests

Run one sandbox E2E per chosen integration mode and supported complement before go-live: sealed XML; unsealed XML; proprietary JSON; Retenciones if used; signed cancellation and CSD-at-provider cancellation if used; SAT descarga masiva if product requires it. Cover stamped XML download and provider status. Use mocks for SAT status of sandbox UUIDs, because SAT returns not found for sandbox stamps. No live customer data.

For SOAP services, exercise encoding, certificate handling and response parsing using provider test credentials. For REST, assert headers, idempotency key, environment selection and access-denied behavior without printing keys. Record latency, HTTP/SOAP status, business result and provider correlation ID.

## Before interpreting failures

- Distinguish XSD errors from Anexo 20 business-rule errors and PAC authorization/account errors.
- A transport `200` or SOAP response can still contain a CFDI incidence; parse application-level status.
- A PAC stamping success is not proof the CFDI is already visible on the SAT verification portal; visibility can lag.
- A cancellation receipt can mean request accepted, not cancellation completed; poll SAT/provider state.
- SAT error-code mapping changes with Anexo 29; refresh matrix before updating tests.
- Sandbox UUID “No Encontrado” is expected; do not interpret it as a broken production workflow.

## Sources

- [SAT test CSD portal](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/certificado_sello_digital.htm)
- [Facturama test CSD references](https://facturama.mx/docs/es/catalogos/csds-pruebas)
- [Facturapi API and test mode](https://docs.facturapi.io/en/api/)
- [FiscalAPI environment guide](https://docs.fiscalapi.com/environments)
- [Facturama developer docs](https://facturama.mx/docs/es/bienvenidos)
- [Solución Factible integration center](https://solucionfactible.com/sfic/)
- [Prodigia docs](https://docs.prodigia.com.mx/)
- [Timbox integration](https://github.com/TimboxIntegracion/timbox-cfdi4.0)
- [SAT CFDI XSD](https://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd)
- [SAT Anexo 20](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/anexo_20.htm)
- [SAT verification portal](https://verificacfdi.facturaelectronica.sat.gob.mx/)
- [SAT cancellation scheme 2026](https://www.sat.gob.mx/minisitio/Factura/documentos/Esquema_de_cancelacion_de_CFDI_2026.pdf)
- [SAT WSDL status service](https://consultaqr.facturaelectronica.sat.gob.mx/ConsultaCFDIService.svc?wsdl)
- [FiscalAPI test host](https://test.fiscalapi.com)
- [Facturama sandbox host](https://apisandbox.facturama.mx)
- [Facturama developer sandbox registration](https://dev.facturama.mx/api/registro)
- [Solución Factible test timbrado service](https://testing.solucionfactible.com/ws/services/Timbrado)
- [Prodigia test host](https://pruebas.pade.mx)
- [Timbox staging WSDL](https://staging.ws.timbox.com.mx/timbrado_cfdi40/wsdl)
- [Formas Digitales test WSDL](https://dev33.facturacfdi.mx/WSTimbradoCFDIService?wsdl)
- [Diverza demo host](https://serviciosdemo.diverza.com)
- [Edicom CFDI WSDL test operations](https://cfdiws.sedeb2b.com/EdiwinWS/services/CFDi?wsdl)
- [SW test environment — SW authorization revoked 13/11/2026](https://developers.sw.com.mx/)
- [SW CFDI test service — SW authorization revoked 13/11/2026](https://services.test.sw.com.mx)
- [SW management test service — SW authorization revoked 13/11/2026](https://api.test.sw.com.mx)
- [SW test portal — SW authorization revoked 13/11/2026](https://portal.test.sw.com.mx)
- [Finkok demo docs — Finkok revoked since 2019](https://wiki.finkok.com/)
- [Finkok demo endpoint — Finkok revoked since 2019](https://demo-facturacion.finkok.com/servicios/soap/stamp.wsdl)
