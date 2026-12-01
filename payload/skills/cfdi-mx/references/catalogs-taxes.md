# CFDI 4.0 catalogs and taxes
Verified: 2026-12-01 against SAT catalog XLS released 2026-11-20 and official sources below.

The exact changes in the 2026-11-20 catalog release are **UNVERIFIED**. Load the complete SAT catalogs as versioned data, including each code's start/end validity, and reject expired values from their end date. The list below is a decision aid, not a replacement for the XLS or validation matrix.

## Regímenes fiscales and UsoCFDI compatibility

`UsoCFDI` compatibility is based on the catalog column “Régimen Fiscal Receptor.” Do not let the caller choose arbitrary combinations. Regime codes: 601 General de Ley Personas Morales (company); 603 Personas Morales con Fines no Lucrativos (company); 605 Sueldos y Salarios (individual); 606 Arrendamiento (individual); 607 Enajenación o Adquisición de Bienes (individual); 608 Demás ingresos (individual); 610 Residentes en el extranjero sin establecimiento permanente (individual/company); 611 Dividendos (individual); 612 Actividades Empresariales y Profesionales (individual); 614 Intereses (individual); 615 Premios (individual); 616 Sin obligaciones fiscales (individual); 620 Cooperativas de producción (company); 621 Incorporación Fiscal/RIF (individual); 622 Agrícolas, ganaderas, silvícolas, pesqueras (company); 623 Opcional para grupos de sociedades (company); 624 Coordinados (company); 625 Plataformas Tecnológicas (individual); 626 RESICO (individual/company). The catalog has no 628, 629 or 630.

| UsoCFDI | Description | Allowed receiver regimes |
|---|---|---|
| G01 | Adquisición de mercancías | 601, 603, 606, 612, 620, 621, 622, 623, 624, 625, 626 |
| G02 | Devoluciones, descuentos o bonificaciones | 601, 603, 606, 612, 616, 620, 621, 622, 623, 624, 625, 626 |
| G03 | Gastos en general | 601, 603, 606, 612, 620, 621, 622, 623, 624, 625, 626 |
| I01–I08 | Investment uses | Same set as G03: 601, 603, 606, 612, 620, 621, 622, 623, 624, 625, 626 |
| D01–D10 | Personal deductions; individuals only | 605, 606, 607, 608, 611, 612, 614, 615, 625; not 626 |
| S01 | Sin efectos fiscales | All listed regimes: 601, 603, 605, 606, 607, 608, 610, 611, 612, 614, 615, 616, 620, 621, 622, 623, 624, 625, 626 |
| CP01 | Pagos | Same all-regime set as S01 |
| CN01 | Nómina | 605 only |

## Other high-impact catalogs

| Catalog | Researched values / rule |
|---|---|
| `c_TipoDeComprobante` | I Ingreso; E Egreso; T Traslado; N Nómina; P Pago. N needs Nómina and P needs Pagos under 2026 Anexo 29 change. T/P total and subtotal are zero. Retenciones is a separate document. |
| `c_TipoRelacion` | 01 credit note; 02 debit note; 03 return; 04 replacement; 05 previously invoiced transfer; 06 invoice generated from prior transfers; 07 advance application. Guide: 05 T→I/E, 06 I/E→T, 07 I/E→I/E, 04 same type or I/E↔I/E. |
| `c_ObjetoImp` | 01 not subject; 02 subject with concept tax breakdown; 03 subject, breakdown not required; 04 subject/no tax; 05 IVA credit PODEBI; 06 IVA subject/no IVA transfer; 07 no IVA transfer, IEPS breakdown; 08 no IVA transfer/no IEPS breakdown. No values beyond 08 in researched catalog. |
| `c_Exportacion` | 01 not applicable; 02 definitive export with A1 (Comercio Exterior required); 03 temporary; 04 definitive with other key or no sale. Detailed 03/04 rules **UNVERIFIED**. |
| `c_Impuesto` | 001 ISR (retention only); 002 IVA (retention and transfer); 003 IEPS (retention and transfer). Local taxes use Impuestos Locales complement. |
| `c_TipoFactor` | Tasa, Cuota, Exento. For Exento, provide Base, Impuesto and TipoFactor; no rate or amount. |

`c_FormaPago` values used in the research: 01 cash; 02 named check; 03 transfer; 04 credit card; 05 electronic wallet; 06 electronic money; 08 food vouchers; 12 payment in kind; 13 subrogation; 14 consignment; 15 forgiveness; 17 compensation; 23 novation; 24 confusion; 25 remission of debt; 26 prescription/expiry; 27 creditor satisfaction; 28 debit card; 29 service card; 30 advance application; 31 payment intermediary; 99 to be defined. Catalog also includes regex patterns for ordering/beneficiary accounts by form; apply those when present. `c_MetodoPago`: PUE or PPD. PPD requires form 99; each received installment produces REP. With mixed PUE forms, use the form covering the largest amount.

## Federal tax calculations

| Tax case | Researched catalog/rule | Caution |
|---|---|---|
| IVA transfer general rate | 16% (`0.160000`) | LIVA art. 1; zero/exempt cases follow LIVA 2-A, 9, 15. |
| IVA 0% | `0.000000` | Confirm transaction treatment from current law/guide. |
| Border 8% | Catalog `0.080000` represents a 50% IVA credit stimulus, not a general statutory rate | Extension reported only through 2026-12-31; renewal **UNVERIFIED**. |
| IVA withholding | Catalog range 0–0.16 | Use actual rule/scenario. |
| IEPS fixed rates | Includes 0.265, 0.30, 0.53, 0.50, 1.60, 0.304, 0.09, 0.08, 0.07, 0.06, 0.03 and 0 | Use exact code/rule and effective date. |
| IEPS cuota | Range 0–72.160500 in 2026 research | Range published/effective 2026-01-01; validate applicable product. |
| ISR withholding | Catalog range 0–0.35 | Scenario legal basis must be verified. |

Common withholding examples in the research were not re-read against LISR/LIVA in this pass and remain **UNVERIFIED**: company paying an individual's fees/rent, ISR 10% and IVA 2/3 of 16% (10.6667%); RESICO individual ISR 1.25%; freight IVA 4%. Do not bake these into a calculator without checking the applicable law and facts.

Reported 2027 fiscal-package changes (RESICO thresholds, optional effective 7% IVA, platform withholding, product-rate changes) were secondary and require DOF verification. Border-region stimulus for 8% ends 2026-12-31 according to secondary reporting; renewal is **UNVERIFIED**.

## Money, currency and rounding

- `c_Moneda` defines allowed decimal precision and percentage variation. MXN and USD use two decimals in the researched catalog; other currency requirements must come from the current code row.
- CFDI amount values are nonnegative. Concept amounts can have up to six decimals; summary values use currency decimals (Anexo 20 text also allows zero to four for relevant summary fields; apply current schema/guide per attribute).
- `SubTotal` is sum of concept amounts, discount is required if any concept has discount, and total adds transfers/local taxes and subtracts retentions/local taxes.
- Tax rows group by tax, factor and rate. Calculate at consistent precision, round at summary rather than rounding each concept early.
- Use decimal arithmetic. See tolerance formulas and worked example in [technical.md](technical.md).
- `TipoCambio` required for foreign currency except MXN/XXX; forbidden for XXX; if set on MXN, value 1. If outside `c_Moneda` variation around FIX, `Confirmacion` may apply only after SAT publishes procedure; enforcement is **UNVERIFIED**.

## Generic recipient, global invoices and export data

Generic domestic RFC is `XAXX010101000`; foreign RFC is `XEXX010101000`. Public/general receiver fields for a global invoice: name `PUBLICO EN GENERAL`, postal code equal to `LugarExpedicion`, regime 616 and use S01. Include `InformacionGlobal` and use current `c_Periodicidad`, `c_Meses`, `Año` values. Catalog periodicity: 01 daily, 02 weekly, 03 biweekly, 04 monthly, 05 bimonthly. Rule 2.7.1.21 names daily/weekly/monthly; bimonthly is for ex-RIF, and Quincenal legal basis is **UNVERIFIED**. See [legal.md](legal.md).

`Exportacion=02` requires Comercio Exterior for definitive export A1. Foreign receiver fields `ResidenciaFiscal` and `NumRegIdTrib` are required with the complement or when `NumRegIdTrib` is populated. Use catalog keys and the current complement guide; never infer country/aduana key descriptions from prior invoices.

## Catalog implementation checklist

1. Persist catalog release date and source artifact; diff releases before activation.
2. Store per-key validity start/end dates and use issue-date-effective values.
3. Validate RFC, receptor regime/use pair, place postal code, product/service key, unit, tax object and tax rate at boundary.
4. Keep border stimulus and other dated incentives configurable by effective dates.
5. Have a tax owner approve ambiguous treatment, especially 2027 changes, minor complement versions, RESICO calculations and unverified withholding scenarios.
6. Preserve raw source keys beside localized labels so updating labels does not mutate issued XML.

## Sources

- [SAT CFDI catalog XLS, release 2026-11-20](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/catCFDI_V_4_20261120.xls)
- [SAT Anexo 20 page](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/anexo_20.htm)
- [SAT CFDI 4.0 fill guide](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/Anexo_20_Guia_de_llenado_CFDI.pdf)
- [SAT global invoice guide](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/Guia_llenado_CFDI_global.pdf)
- [CFF compiled text](https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf)
- [SAT RMF 2026 portal](https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/normatividad_rmf_rgce2026.html)
- [Border stimulus summary, secondary](https://www.dfk.com.mx/wp-content/uploads/2026/01/Flash_Fiscal_2_2026.pdf)
- [2027 package summary, secondary](https://developers.sw.com.mx/knowledge-base/18-noviembre-2026-puntos-importantes-para-cfdi-del-paquete-fiscal-2027/)
