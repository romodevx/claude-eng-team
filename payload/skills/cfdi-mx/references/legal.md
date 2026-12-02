# CFDI legal and regulatory reference
Verified: 2026-12-01 against CFF, RCFF, RMF 2026, SAT guides and official sources below; secondary facts are identified.

This is an engineering summary, not tax advice. Legal hierarchy: CFF arts. 29, 29 Bis and 29-A; RCFF art. 39; annual RMF, especially Chapter 2.7; Anexo 20/XSD/XSLT/catalogs; Anexo 29 PAC validations; SAT completion guides. Guides clarify field use but do not override law. **UNVERIFIED** items remain open and must be checked against current DOF/SAT publications before coding.

## Current CFDI ruleset

- CFDI 4.0 has been the only valid version since 2023-04-01. The SAT Anexo 20 page still identifies version 4.0 as in force since 2022-01-01. No CFDI 4.1/5.0 was found in the researched RMF 2026 or four modifications.
- Research snapshot artifacts: fill guide 2026-01-16; CFDI catalog XLS 2026-11-20; error matrix 2026-03-25; cadena XSLT 2026-04-17; `cfdv40.xsd` 2024-06-04; `catCFDI.xsd` 2024-12-13; standard PDF from 2022-01-13.
- The specific changes in the 2026-11-20 catalog release are **UNVERIFIED**. Import catalog values with their start/end validity and compare the new XLS before release.
- A secondary PAC summary says no new CFDI version or complements were announced in the 2027 package. Treat as **SECONDARY**.

## Who must issue and when

CFF art. 29 requires persons carrying out activities, receiving income or withholding taxes to issue CFDI. Buyers request them; partial/deferred payments create the basis for a REP. Exporters of goods given away or not sold also issue CFDI.

Issuer prerequisites under CFF art. 29: valid e.firma and active RFC obligations; CSD; compliance with art. 29-A and complements; send the CFDI to SAT/PAC before issuance for validation, folio UUID and TFD 1.1 seal; deliver XML and printed representation if requested. Do not use e.firma to seal CFDI; e.firma is used for CSD procedures and can be used in some SAT workflows.

| Rule | Deadline / boundary | Implementation note |
|---|---|---|
| RCFF art. 39 | Submit for certification no later than 24 hours after the transaction | This is the legal issue timing rule. |
| RMF 2.7.2.9 fr. I | PAC rejects a `Fecha` over 72 hours before certification or in the future | Use postal-code timezone (`LugarExpedicion`). Research confirms this rule in current cited versions; check 2026 wording when implementing. |
| RMF 2.7.5.1 payroll | Before payment or within 3/5/7/9/11 business days by headcount | Table below. |
| Global CFDI, RMF 2.7.1.21 | Within 24 hours after the period closes | Periodicity limits below. |
| REP, RMF 2.7.1.32 | No later than fifth calendar day of month after payment | Issue per payment or monthly for same receptor. |
| Complement publication, RMF 2.7.1.8 | Generally mandatory 30 calendar days after SAT publication | Unless a rule gives another effective date. |

Payroll headcount: 1–50 employees, 3 business days; 51–100, 5; 101–300, 7; 301–500, 9; over 500, 11. Monthly CFDI can cover sub-monthly pay periods. Severance and court-ordered payments are due by the last business day of the month.

## CFF art. 29-A invoice content

The current researched art. 29-A requirements include: issuer RFC/name/regime (and branch address if multiple branches); folio and issuer/SAT seals; place/date; receiver RFC/name/fiscal postal code/CFDI use; quantity/unit/catalog description; unit value; total and payment method; import data; other SAT rules. RMF 2.7.1.29 lets `LugarExpedicion` postal code satisfy branch address requirement. Hydrocarbon/petroleum issuers must include CNE permit under new inciso f (DOF 2025-11-07). New inciso IX requires invoices to cover real/existing operations or legal acts; false CFDIs are addressed by art. 29-A Bis and the CFF 49 Bis procedure.

Receptor data in CFDI 4.0 must match SAT records: RFC exists in `l_RFC` except generic RFC; receiver name matches registry; fiscal postal code corresponds to RFC; regime is valid; `UsoCFDI` is compatible with receiver regime. Physical RFC is 13 characters, corporate RFC 12. Foreign receiver uses RFC `XEXX010101000`, regime 616 and use S01; `ResidenciaFiscal` and `NumRegIdTrib` are required with Comercio Exterior or when `NumRegIdTrib` is present. CFF 83-IX makes it an infraction to condition invoice issuance on customer providing Constancia de Situación Fiscal/CIF.

## Payment method, REP and factura global

- **PUE:** paid when issued; use actual form of payment and no REP. If mixed methods, use method covering largest amount.
- **PPD:** unpaid/deferred/installments; use `FormaPago=99` and issue REP on collection. If an initial partial payment occurs at sale, issue the full amount as PPD plus a REP for that payment.
- REP is type P, total zero, with no `MetodoPago` or `FormaPago`; allocations are proportional to original concepts. One per payment or one per month for payments from the same receptor. If payer does not identify invoices, apply to oldest pending ones. Deadline is fifth calendar day of next month.
- A REP missing/late may trigger CFF 83-VII and 84-IV. Pagos 2.0 is revision B effective 2024-01-15; balances must reconcile as previous minus paid equals remaining.
- Global RFC `XAXX010101000`; receiver name `PUBLICO EN GENERAL`; receiver postal code matches issue postal code; regime 616; use S01. Global CFDI includes `InformacionGlobal` periodicity/month/year. Daily, weekly and monthly are named by RMF; bimonthly only former RIF with regime 621. The legal basis for catalog value quincenal is **UNVERIFIED**.
- RESICO individuals include only the monthly global total. Break out IVA and IEPS. Sales under MXN 100 need no individual invoice if not requested, but belong in the global. Global installment treatment differs by accrual/cash accounting; REP rule 2.7.1.32 does not apply to those cases. The exact details are in the SAT global guide.
- RESICO global cancellation: LISR 113-G says same month; RMF 3.13.29 allows until April 30 of following year. Anexo 29 codes 209, 313, 314 cover global deadline/validation cases.

## Cancellation — rules, acceptance, status

CFF art. 29-A (reformed DOF 2025-11-07) sets cancellation no later than the month in which the annual ISR return for the issue year is due, and requires receptor acceptance, subject to RMF exceptions. Annual return months (companies March, individuals April) are a reading of LISR 76/150, not explicit in art. 29-A. Current Anexo 29 includes code 208 for late request and 1313 for late Retenciones request. Income cancellations require documented justification. Failure to cancel erroneous income CFDI or cancellation after deadline can carry 5%–10% of the CFDI amount (CFF 81-XLVI / 82-XLII).

**Motivos:** `01` issued with errors and relationship; first issue the replacement related by `TipoRelacion=04`, then cancel original with `FolioSustitucion` set to replacement UUID. `02` errors without relation; cancel then reissue. `03` operation did not happen. `04` nominative transaction inside a global invoice; cancel global, issue named invoice, then issue adjusted global. Use official cancellation scheme for exact ordering and exception conditions.

**Status / acceptance:** Vigente may be `No cancelable` while valid related CFDIs exist; cancel related documents first (RMF 2.7.1.34). Otherwise status may be cancelable with/without acceptance. Receptor is notified through Buzón and, under the 2026 scheme, has three business days to accept/reject; silence is positive acceptance on first request. A later request after rejection needs explicit acceptance. Statuses include Cancelado, En proceso, Solicitud rechazada and Plazo vencido; “Plazo vencido” means still vigente. Poll final SAT/provider status.

**Exceptions to receptor acceptance (RMF 2.7.1.35):** I/E up to MXN 1,000 except hydrocarbon CFDI and, from 2026-01-01, Pagos/REP; Nómina; Egreso except hydrocarbon; Traslado except specified Carta Porte fuel cases; income to former RIF; Retenciones; public/general; foreign residents; cancellation next business day after issue; sector primary/PCECFDI/PCGCFDISP; financial system; federation DPA. The facility does not apply to hydrocarbon/petroleum income except public/general and foreign-resident cases. If operation remains after cancellation, issue a new CFDI related to cancelled one.

Hydrocarbon/petroleum I/E with the relevant complement and I with Carta Porte BienesTransp codes 15101505, 15101514 or 15101515 require explicit acceptance. Mass cancellation uses the same rules. Since 2026-01-01 REP cancellation always requires acceptance; this is supported by RMF 2026 and an SAT scheme/provider notice.

## 2026 cancellation response codes (Anexo 29, second modification DOF 2026-11-06)

| Code | Researched meaning |
|---|---|
| 201 / 202 / 203 | Received / already cancelled / not found or not issuer's |
| 204 / 205 / 206 | Folio not applicable to cancellation (reworded) / does not exist / not sector primary |
| 207 / 208 / 209 / 210 | Invalid replacement UUID / request after annual-return deadline / global cancellation deadline / invalid relation |
| 300 / 301 / 302 | Invalid user / malformed XML / malformed seal |
| 304 / 305 / 309 / 310 | Revoked or expired certificate / invalid certificate variants / invalid CSD |
| 311 / 312 / 313 / 314 | Invalid motive / substitution folio not related per motive / not a global invoice (codes 313–314) |
| 1201–1205; 1300–1314 | Retenciones cancellation responses; 1313 is request outside annual-return window |

Use current Anexo 29 wording and code-to-message mapping; do not infer detailed text for each grouped code from this summary.

## CSD, PAC obligations and SAT verification

CFF 17-D e.firma identifies taxpayer and signs a CSD application; CSD seals CFDI. Maximum CSD validity is four years. Request through SAT Certifica/CertiSAT per RMF 2.2.8. Cancellation portal accepts CSD or e.firma; e.firma must not be used to seal invoices. CSD can be restricted or revoked under CFF 17-H / 17-H Bis; new grounds include false CFDI, missing/invalid CNE permit or failure to correct false-CFDI receipt within 30 days. An issuer's CSD can stop mid-period; alert and surface PAC certificate errors.

A PAC under CFF 29 Bis / RMF 2.7.2 validates XML, assigns UUID and adds TFD; downloads LCO/LRFC/L_CNE daily; rejects `Fecha` beyond 72 hours under cited rule. Authorization revocation has a 90-day transition (first 30 days existing clients can continue under rule 2.7.2.12); confirm current application before migration planning. October/November 2026 had multiple revocations; see [pacs.md](pacs.md). Never assume a familiar brand remains authorized.

SAT verification web page checks UUID, issuer/receptor and total. SOAP `ConsultaCFDIService` returns `Estado`, `EsCancelable`, cancellation status and 69-B validation. Research reports cancellation motive/replacement detail in 2026 scheme. 69-B definitive EFOS counterparties create customer exposure; exact data download URL is **UNVERIFIED**.

## Penalties and record retention

Amounts below are the researched CFF figures updated by DOF 2025-12-28.

| Conduct | Provision | Consequence |
|---|---|---|
| No CFDI, no delivery/availability, missing global, or no printed copy when requested | 83-VII / 84-IV-a | MXN 22,300–127,530; repeat offenses may cause 3–15 day closure. RESICO/RIF individuals: MXN 1,910–3,800 under 84-IV-b. |
| CFDI omits required complement | 83-VII / 84-IV-d | MXN 450–670 per CFDI. |
| Wrong buyer RFC or conditioning issuance on CSF/CIF | 83-IX / 84-VI | MXN 21,420–122,440 on first offense. |
| Erroneous income CFDI not cancelled, or late cancellation | 81-XLVI / 82-XLII | 5%–10% of each CFDI amount. |
| Using definitive 69-B CFDIs / simulated operations | 83-XVIII/XIX / 84-XVI | 55%–75% of each CFDI amount. |
| Issuing/selling/buying/acquiring false or simulated CFDIs | 113 Bis | 2–9 years imprisonment in current compiled text. |

CFF art. 30: retain accounting records and support, including XML, for five years from filing the related return. Longer periods may apply to continuing acts, disputes or corporate records.

## 2025–2027 regulatory timeline and uncertainty

- **DOF 2025-11-07, CFF reform:** art. 29-A IX real operations, new art. 29-A Bis, CNE permit in fuel concept, annual-return cancellation deadline, expanded art. 17-H/17-H Bis, 49 Bis false-CFDI procedure, no CSF condition, expanded 113 Bis. Digital platforms art. 30-B real-time online access from 2026-04-01 is **SECONDARY** in research.
- **RMF 2026, effective 2026-01-01:** REP removed from ≤MXN 1,000 no-acceptance exception; hydrocarbon CFDIs require explicit acceptance; one-time 2025 payroll correction through 2026-02-28.
- **2026-01 catalogs:** IEPS cuota upper range 72.160500 effective 2026-01-01.
- **First RM / Anexo 29, July 2026:** certificate-restriction changes; type N must include Nómina and P must include Pagos.
- **Fourth RMF, DOF 2026-10-30:** rule 3.10.1.26 Donatarias complement requirement after v2.0 publication + 30 days; repeal rule 2.7.1.27; crowdfunding rules 2.7.1.49–51; Anexo 29 second modification published 2026-11-06 adds cancellation codes and L_CNE checks.
- A fifth RMF advance version was on SAT site as of 2026-11-26 but not DOF in this research; contents **UNVERIFIED**.
- Border-region 8% IVA stimulus reported extended through 2026-12-31 only; 2027 renewal **UNVERIFIED**.
- 2027 fiscal-package claims (RESICO thresholds, optional effective 7% IVA, platform withholding and product-rate changes) are secondary and require DOF verification. Reports conflict on a new cancellation deadline; **UNVERIFIED**.
- RMF 2027 not yet published in this research snapshot.

## Sources

- [CFF compiled text](https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf)
- [RCFF](https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_CFF.pdf)
- [SAT RMF 2026 portal](https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/normatividad_rmf_rgce2026.html)
- [RMF 2026 DOF PDF](https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/rmf/RMF_2026-DOF-28122025.pdf)
- [Fourth RMF modification, DOF 2026-10-30](https://dof.gob.mx/nota_detalle.php?codigo=5802597&fecha=30%2F10%2F2026)
- [Anexo 29 second modification](https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/SegundaModificacion_Anexo29_DOF-06112026.pdf)
- [SAT CFDI cancellation scheme 2026](https://www.sat.gob.mx/minisitio/Factura/documentos/Esquema_de_cancelacion_de_CFDI_2026.pdf)
- [SAT CFDI 4.0 fill guide](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/Anexo_20_Guia_de_llenado_CFDI.pdf)
- [SAT global invoice guide](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/Guia_llenado_CFDI_global.pdf)
- [SAT payment guide](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/Guia_llenado_pagos.pdf)
- [SAT authorized PAC list](https://www.sat.gob.mx/portal/public/tramites/lista-de-proveedores-autorizados-de-certificacion-de-cfdi)
- [SAT revoked PAC list](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/proveedores_revocados.htm)
- [SAT verification](https://verificacfdi.facturaelectronica.sat.gob.mx/)
- [SAT status SOAP WSDL](https://consultaqr.facturaelectronica.sat.gob.mx/ConsultaCFDIService.svc?wsdl)
- [Border stimulus summary, secondary](https://www.dfk.com.mx/wp-content/uploads/2026/01/Flash_Fiscal_2_2026.pdf)
- [2027 package CFDI summary, secondary](https://developers.sw.com.mx/knowledge-base/18-noviembre-2026-puntos-importantes-para-cfdi-del-paquete-fiscal-2027/)
