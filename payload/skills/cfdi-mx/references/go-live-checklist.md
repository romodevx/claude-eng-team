# CFDI production readiness checklist
Verified: 2026-12-01 against SAT rules, catalog and provider research in Sources.

Use this checklist for a production release or a material change to invoice mode, PAC, certificate custody, complement, cancellation flow or descarga masiva. Every applicable **UNVERIFIED** item needs a named owner and a current source before release. Scope and sign-off must identify issuer types, document types, regimes, complement versions and environments.

## 1. Tax and document scope

- [ ] Tax owner confirms operation type, issuer RFC/regime, receiver segments, UsoCFDI, issue postal codes, payment terms and tax treatment.
- [ ] Supported `c_TipoDeComprobante` values are explicit: I, E, T, N, P and separate Retenciones 2.0 documents where applicable.
- [ ] Complement scope and version are explicit: Pagos 2.0 rev B, Nómina 1.2 rev C, Carta Porte 3.1, Comercio Exterior 2.0, Retenciones 2.0 and any minor complement. Recheck Donatarias v2.0 publication and other **UNVERIFIED** versions.
- [ ] Current CFF, RCFF, RMF 2026 amendments, Anexo 20, Anexo 29, XSD/XSLT, guides, error matrix and catalog XLS are checked. Research is as of 2026-12-01; refresh before a later release.
- [ ] Legal timing rules implemented: RCFF art. 39 24-hour send; cited RMF 2.7.2.9 72-hour/future date validation; payroll 2.7.5.1 business-day window; REP fifth calendar day of next month; global CFDI within 24 hours after period close.
- [ ] Global invoice rules cover periodicity, `InformacionGlobal`, generic RFC, RESICO monthly total, IVA/IEPS breakdown and sales aggregation; quincenal legal basis remains **UNVERIFIED**.
- [ ] Current cancellation deadline/acceptance exceptions include 2026 REP change, hydrocarbon acceptance, replacement ordering, global invoice cases and annual return timing. Confirm exact implementation with tax owner.
- [ ] Tax calculator uses effective-dated catalog keys; 2027 changes, 8% border stimulus renewal, common withholding percentages, catalog delta and fifth-RMF advance are all **UNVERIFIED** until current DOF confirmation.

## 2. Provider, mode and contract

- [ ] Decision record/ADR says who builds XML, who computes cadena, who seals, who adds TFD, whether request input is sealed XML/unsealed XML/proprietary JSON, and who hosts CSD.
- [ ] PAC legal entity and RFC are checked against SAT authorized, revoked, non-renewed and ended-authorization lists on the verification date. Brand and API provider are not assumed to equal stamping PAC.
- [ ] Contract names actual certifying PAC, downstream route, subcontractors, data location/retention, key custody, breach notification, support, SLA, rates, per-stamp/cancel fees, quotas and exit/export behavior.
- [ ] Documented request/response schemas, error matrix, timeouts, rate/body limits, async request IDs, status polling and final SAT status path are captured for each operation.
- [ ] Idempotency scope, retention period, same-key behavior and timeout-after-stamp behavior are confirmed. If unsupported, our reconciliation prevents duplicate stamp attempts.
- [ ] Cancellation pathways are verified: client-signed XML vs provider CSD; motives 01–04; replacement UUID; receptor acceptance/rejection; async polling; SAT status and retenciones-specific codes.
- [ ] Sandbox covers chosen mode and all production complements. No unsupported mode is inferred from marketing or generic “PAC” status.
- [ ] Failover identifies primary and named backup that are currently authorized. Cutover after unknown outcome is blocked until primary status is reconciled.

## 3. XML, catalogs, seal and storage

- [ ] Every output validates against the pinned CFDI 4.0 XSD and all chosen complement schemas; current catalog keys and effective dates are verified.
- [ ] Child node order, namespaces, schema locations, UTF-8, escaping and required attributes pass fixtures. T/P zero totals, N restrictions and PPD rules are covered.
- [ ] Chain generation is compared with Saxon golden output; SAT XSLT include tree is pinned/cached. TFD is excluded from CFDI cadena.
- [ ] CSD serial conversion, certificate data, issuer RFC, key match, validity and seal verify pass. e.firma is never used to seal CFDI.
- [ ] Decimal rules use base-10 arithmetic; summary grouping/rounding/tolerances pass boundaries for currency and tax type.
- [ ] Stamped XML is immutable; replacements/cancellations create linked lifecycle records. Retain source and returned XML, UUID, TFD and provider correlation ID.
- [ ] Accounting XML/support retention is at least five years from filing of associated return under CFF art. 30; backup and restore path is defined.

## 4. Security and access

- [ ] Threat model covers spoofing, tampering, repudiation, information disclosure, denial of service and elevation of privilege across issuer, our service, PAC, SAT, support and MCP boundaries.
- [ ] CSD `.key`, password, FIEL and provider token are separate from source, image, client bundle and logs. Decrypted private material is memory-only; rotation, revoke and offboarding are tested.
- [ ] Certificate upload validates expected file format, cert/key match, issuer RFC, validity and tenant binding; invalid and wrong-tenant credentials fail safely.
- [ ] Tenant isolation, RLS policies and transaction context are tested. Service role is not table owner/BYPASSRLS.
- [ ] PII/XML/cadena/secrets are absent from logs, traces, metrics, crash reports, browser bundles and diagnostics. Support actions are audited.
- [ ] PAC/MCP data flows and scopes are reviewed; test API key/environment is explicit; no remote tool defaults to production unexpectedly.
- [ ] CI secret scanning, dependency review and static analysis are active; production artifact has no source maps or embedded secrets.

## 5. Tests and operational readiness

- [ ] Unit and property tests cover money/tolerance, PPD balance, effective catalog date, receiver-use matrix, cancellation motives and status transitions.
- [ ] Golden XML/cadena/TFD fixtures cover every complement. Seal/verify round trip uses only SAT public test CSD fixture.
- [ ] Contract suite covers each PAC adapter's success, application errors, malformed XML, timeout/unknown result, retries, duplicate prevention, cancellation and async status.
- [ ] One sandbox end-to-end path per integration mode and supported complement passed. Sandbox UUID “No Encontrado” at SAT is handled as expected; mock status service for sandbox.
- [ ] Primary/backup failover drill proves a timeout cannot lead to duplicate certification. Owner rehearsed provider revocation/credential failure response.
- [ ] Monitoring alerts on stamp success/error/latency, unknown outcomes, pending cancel age, CSD expiry/restriction, provider availability, queue backlog and package/balance low-water mark.
- [ ] Runbook names tax owner, integration on-call, PAC support, key-rotation authority, cancellation escalation and recovery steps.
- [ ] Outbox/email/PDF failure is independent of successful stamping; retries do not issue another CFDI.
- [ ] Release owner reviews outstanding **UNVERIFIED** list and accepts none silently.

## 6. Provider-specific preflight

Before production credentials are enabled, record:

| Check | Evidence |
|---|---|
| Authorized PAC | Dated SAT list row with legal name/RFC, plus revoked-list search |
| Stamp route | Contract and provider architecture response naming certifier per CFDI type |
| Input mode | Sample schemas from current docs and successful sandbox request |
| CSD custody | Data flow, encryption/access controls, export/delete terms, and key rotation process |
| Response handling | Stamped XML sample, UUID/TFD data, business error example and request correlation ID |
| Cancellation | Signed/provider CSD method, acceptance status, response code table and poll strategy |
| Idempotency | Contract/manual detail and timeout fault-injection evidence |
| Costs and limits | Current signed quote, limits, expiry, overage, support and SLA |
| Exit/failover | Backup authorized PAC, import/export process and no-duplicate rehearsal |

## Sources

- [CFF compiled text](https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf)
- [RCFF](https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_CFF.pdf)
- [RMF 2026 portal](https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/normatividad_rmf_rgce2026.html)
- [Anexo 29 second modification](https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/SegundaModificacion_Anexo29_DOF-06112026.pdf)
- [SAT Anexo 20 and current artifacts](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/anexo_20.htm)
- [SAT catalogs release 2026-11-20](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/catCFDI_V_4_20261120.xls)
- [SAT authorized PAC list](https://www.sat.gob.mx/portal/public/tramites/lista-de-proveedores-autorizados-de-certificacion-de-cfdi)
- [SAT revoked PAC list](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/proveedores_revocados.htm)
- [SAT cancel scheme 2026](https://www.sat.gob.mx/minisitio/Factura/documentos/Esquema_de_cancelacion_de_CFDI_2026.pdf)
- [SAT global invoice guide](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/Guia_llenado_CFDI_global.pdf)
- [SAT payment guide](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/Guia_llenado_pagos.pdf)
- [SAT online verification](https://verificacfdi.facturaelectronica.sat.gob.mx/)
- [FiscalAPI environments and idempotency docs](https://docs.fiscalapi.com/environments)
