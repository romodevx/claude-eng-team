# CFDI complements and related document patterns
Verified: 2026-12-01 against the SAT pages and regulatory research listed in Sources.

Version and publication status can change. A complement published on the SAT portal generally becomes mandatory 30 calendar days after publication under RMF 2.7.1.8, unless a rule sets another date. Validate each document against the current XSD, guide, catalog and Anexo 29 matrix. A complemento not included in the SAT cadena XSLT is not part of the cadena original.

## Pagos 2.0, revision B — PPD invoice through two partial REPs

Revision B is effective 2024-01-15. The first transaction is an income CFDI for MXN 1,160.00, made up of a MXN 1,000.00 taxable base plus MXN 160.00 IVA. Because it is not fully paid at issue, set `MetodoPago="PPD"`, `FormaPago="99"`; issue a type P CFDI with total zero for each payment received, or one monthly REP for payments from the same receptor. Each REP is due no later than the fifth calendar day of the month after payment.

Assume two equal MXN 580.00 transfers, received in separate months. The allocated tax in each payment is MXN 500.00 base plus MXN 80.00 IVA, subject to the exact source invoice allocation and current guide. The example leaves nonessential root and tax nodes abbreviated only where noted; it shows the required balance sequence and the Pagos structure. Fill every mandatory catalog field and required `Totales`, `ImpuestosP`, `ImpuestosDR` and CFDI 4.0 root attribute from the guide. Do not copy the placeholder UUID or timestamps.

```xml
<!-- Demonstration wrapper only; each cfdi:Comprobante is a separate CFDI document. -->
<examples xmlns:cfdi="http://www.sat.gob.mx/cfd/4"
  xmlns:pago20="http://www.sat.gob.mx/Pagos20">
<!-- Invoice I: complete amount MXN 1,160.00; PPD and FormaPago 99 -->
<cfdi:Comprobante Version="4.0" TipoDeComprobante="I" MetodoPago="PPD" FormaPago="99"
  SubTotal="1000.00" Total="1160.00" Moneda="MXN" Exportacion="01" LugarExpedicion="42501">
  <!-- Emisor, Receptor, Concepto and summary IVA 002 at 0.160000 omitted here for focus -->
</cfdi:Comprobante>

<!-- First partial payment: remaining 580.00, partiality 1 -->
<cfdi:Comprobante Version="4.0" TipoDeComprobante="P" SubTotal="0" Total="0"
  Moneda="XXX" Exportacion="01" LugarExpedicion="42501">
  <cfdi:Emisor Rfc="EKU9003173C9" Nombre="ESCUELA KEMPER URGATE" RegimenFiscal="601"/>
  <cfdi:Receptor Rfc="XAXX010101000" Nombre="PUBLICO EN GENERAL" DomicilioFiscalReceptor="42501"
    RegimenFiscalReceptor="616" UsoCFDI="CP01"/>
  <cfdi:Conceptos><cfdi:Concepto ClaveProdServ="84111506" Cantidad="1" ClaveUnidad="ACT"
    Descripcion="Pago" ValorUnitario="0" Importe="0" ObjetoImp="01"/></cfdi:Conceptos>
  <cfdi:Complemento>
    <pago20:Pagos Version="2.0">
      <pago20:Totales MontoTotalPagos="580.00" TotalTrasladosBaseIVA16="500.00"
        TotalTrasladosImpuestoIVA16="80.00"/>
      <pago20:Pago FechaPago="2026-12-10T10:00:00" FormaDePagoP="03" MonedaP="MXN" Monto="580.00">
        <pago20:DoctoRelacionado IdDocumento="UUID_FACTURA_ORIGEN" MonedaDR="MXN"
          NumParcialidad="1" ImpSaldoAnt="1160.00" ImpPagado="580.00" ImpSaldoInsoluto="580.00"
          ObjetoImpDR="02">
          <pago20:ImpuestosDR><pago20:TrasladosDR><pago20:TrasladoDR BaseDR="500.00"
            ImpuestoDR="002" TipoFactorDR="Tasa" TasaOCuotaDR="0.160000" ImporteDR="80.00"/>
          </pago20:TrasladosDR></pago20:ImpuestosDR>
        </pago20:DoctoRelacionado>
        <pago20:ImpuestosP><pago20:TrasladosP><pago20:TrasladoP BaseP="500.00"
          ImpuestoP="002" TipoFactorP="Tasa" TasaOCuotaP="0.160000" ImporteP="80.00"/>
        </pago20:TrasladosP></pago20:ImpuestosP>
      </pago20:Pago>
    </pago20:Pagos>
  </cfdi:Complemento>
</cfdi:Comprobante>

<!-- Second partial payment: balance is exhausted, partiality 2 -->
<cfdi:Comprobante Version="4.0" TipoDeComprobante="P" SubTotal="0" Total="0"
  Moneda="XXX" Exportacion="01" LugarExpedicion="42501">
  <cfdi:Complemento>
    <pago20:Pagos Version="2.0">
      <pago20:Totales MontoTotalPagos="580.00" TotalTrasladosBaseIVA16="500.00"
        TotalTrasladosImpuestoIVA16="80.00"/>
      <pago20:Pago FechaPago="2027-01-10T10:00:00" FormaDePagoP="03" MonedaP="MXN" Monto="580.00">
        <pago20:DoctoRelacionado IdDocumento="UUID_FACTURA_ORIGEN" MonedaDR="MXN"
          NumParcialidad="2" ImpSaldoAnt="580.00" ImpPagado="580.00" ImpSaldoInsoluto="0.00"
          ObjetoImpDR="02">
          <pago20:ImpuestosDR><pago20:TrasladosDR><pago20:TrasladoDR BaseDR="500.00"
            ImpuestoDR="002" TipoFactorDR="Tasa" TasaOCuotaDR="0.160000" ImporteDR="80.00"/>
          </pago20:TrasladosDR></pago20:ImpuestosDR>
        </pago20:DoctoRelacionado>
        <pago20:ImpuestosP><pago20:TrasladosP><pago20:TrasladoP BaseP="500.00"
          ImpuestoP="002" TipoFactorP="Tasa" TasaOCuotaP="0.160000" ImporteP="80.00"/>
        </pago20:TrasladosP></pago20:ImpuestosP>
      </pago20:Pago>
    </pago20:Pagos>
  </cfdi:Complemento>
</cfdi:Comprobante>
<!-- End of three-document arithmetic example. -->
</examples>
```

The snippets focus on balance arithmetic; they are **not complete XSD-valid invoice fixtures**. In the real XML declare `cfdi`, `pago20` and `xsi` namespaces and schema locations, include all required attributes/nodes, and calculate the root `Totales` from actual payments. `MonedaP` is the payment currency; `MonedaDR` is the related invoice currency. If currencies differ, set and validate `TipoCambioP` / `EquivalenciaDR` with up to 10 decimals in tolerance calculations. Balance invariant: `ImpSaldoInsoluto = ImpSaldoAnt − ImpPagado`; `NumParcialidad` increments for each payment against that UUID. Apply payment proportionally to source concepts; include related document and payment taxes prorated to the actual applied amount. Compensation uses form 17; applying an advance uses form 30.

A P CFDI has `Total=0`, no `MetodoPago` or `FormaPago`, `UsoCFDI=CP01`, and Pagos complement. `Totales` in MXN includes `MontoTotalPagos`, applicable retained-tax totals, transferred bases and transferred-tax totals grouped by IVA rate, and exempt base where applicable. Payment details include `FechaPago`, `FormaDePagoP`, `MonedaP`, `TipoCambioP` when required, `Monto`, related document UUID, currency, partiality, prior/paid/remaining amounts and `ObjetoImpDR`. The official guide defines when each tax group is present. Missing or late REP can trigger CFF 83-VII / 84-IV penalties. A 2026 rule change means REP cancellations are subject to receptor acceptance; see [legal.md](legal.md).

## Nómina 1.2, revision C

Current researched version is 1.2 revision C, effective with CFDI 4.0 on 2022-01-01; it is not revision E. Revision B ended 2023-06-30. CFDI type is N; the Nómina complement is mandatory under the 2026 Anexo 29 modification. N has no `FormaPago`, `CondicionesDePago` or `Impuestos`; Nómina must be MXN. Use the current SAT guide and catalog for employee, employer, perceptions, deductions, other payments, incapacities, pension/severance and payroll period details. Do not synthesize missing node names from a provider's JSON model.

**Issuance timing (RMF 2.7.5.1):** issuer can create before payment or within the allowed business days after payment: 1–50 employees: 3 days; 51–100: 5; 101–300: 7; 301–500: 9; over 500: 11. Monthly CFDI is allowed for sub-monthly payrolls. Severance and court-ordered payments are due by the last business day of the month. A one-time correction for 2025 payroll CFDIs ran through 2026-02-28 under RMF 2.7.5.6; that window has passed.

## Carta Porte 3.1

Research identifies version 3.1, published 2024-06-17 and mandatory 2024-07-17; the 3.1 page listed catalogs dated 2024-12-13 and instructives dated 2024-08-07. Transport scenarios determine required goods, origin/destination, vehicle, operator and route information; use the SAT scenario guide and XSD rather than a one-size-fits-all payload. A traslado CFDI has total zero and no payment method or taxes. Foreign-trade transport has been required since 2024-01-01. The research found no 3.2 version; strict 2026 validation reports are secondary and should be rechecked.

## Comercio Exterior 2.0

Version 2.0 became effective 2024-01-18; version 1.1 ended 2024-01-17. Apply for `Exportacion="02"` (definitive export with key A1), which requires the complement. Foreign receivers use RFC `XEXX010101000`, regime 616 and use S01; `ResidenciaFiscal` and `NumRegIdTrib` are required with Comercio Exterior or when `NumRegIdTrib` is present. The SAT page did not load in this research, so current page/version detail is **UNVERIFIED**. Confirm data attributes with the current SAT XSD/guide.

## Retenciones e información de pagos 2.0

Retenciones is a separate base document, not a `c_TipoDeComprobante` value. The guide says its version is `2.0`; namespace is `http://www.sat.gob.mx/esquemas/retencionpago/2` and the researched schema path ends in `retencionpagov2.xsd`. Use for withholding and information-of-payments cases defined by the applicable rules. Platforms withholding ISR/IVA/IEPS have an RMF 12.2.2 requirement for the Servicios Plataformas Tecnológicas complement; its version number is **UNVERIFIED**. Provider retenciones API schemas are not interchangeable with this XML document.

## Factura global

The periodic global invoice uses `InformacionGlobal` (`Periodicidad`, `Meses`, `Año`) and the public/general receiver: RFC `XAXX010101000`, name `PUBLICO EN GENERAL`, place-of-issue postal code as receiver fiscal postal code, regime 616 and use S01. Periodicity is daily, weekly or monthly; bimonthly is permitted for former RIF taxpayers (`Periodicidad=05` with regime 621). Catalog also contains quincenal, but its legal basis is **UNVERIFIED**. RESICO individuals include only monthly total. Issue within 24 hours after period close. IVA and IEPS are broken out separately; sales under MXN 100 need no individual ticket invoice if customer does not ask, but remain in the global invoice. Global CFDI installments can be included under the described accrual/cash treatment; REP rule 2.7.1.32 does not apply to those operations. See [legal.md](legal.md) for global cancellation windows.

## Donatarias and smaller complements

The fourth RMF 2026 modification added rule 3.10.1.26 requiring donatarias to attach the Donatarias complement to all income CFDIs once version 2.0 is published plus 30 days. Portal still showed 1.1; version 2.0 was not published as of approximately 2026-11-25 per secondary reporting. Publication status is **UNVERIFIED**; confirm SAT before deciding whether the requirement is active. Other complements reported on SAT include Impuestos Locales, Leyendas Fiscales, INE, vehicle sales, IEDU, Divisas, Hidrocarburos/Petrolíferos and others. Current version numbers for several minor complements are **UNVERIFIED**. `ACuentaTerceros` replaced the prior PorCuentadeTerceros complement in CFDI 4.0.

## Complement version checklist

| Item | Researched position | Open verification |
|---|---|---|
| Pagos | 2.0 revision B, effective 2024-01-15 | Current guide and matrix |
| Nómina | 1.2 revision C | Employee/payroll catalog and guide |
| Carta Porte | 3.1, mandatory 2024-07-17 | Scenario, catalog and 2026 matrix |
| Comercio Exterior | 2.0 effective 2024-01-18 | SAT page did not load; **UNVERIFIED** |
| Retenciones | Base document 2.0 | Complement-specific provider capabilities vary |
| Donatarias | New 3.10.1.26 requirement after v2.0 plus 30 days | v2.0 publication **UNVERIFIED** |
| Impuestos Locales, INE, Leyendas, vehicle sales | Supported concepts exist | Current versions **UNVERIFIED** |

## Sources

- [SAT Anexo 20](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/anexo_20.htm)
- [SAT CFDI 4.0 guide](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/Anexo_20_Guia_de_llenado_CFDI.pdf)
- [SAT payment complement page](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/recepcion_de_pagos.htm)
- [SAT payment guide](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/Guia_llenado_pagos.pdf)
- [SAT Pagos 2.0 XSD](http://www.sat.gob.mx/sitio_internet/cfd/Pagos/Pagos20.xsd)
- [Pagos 2.0 namespace identifier](http://www.sat.gob.mx/Pagos20)
- [CFDI 4.0 namespace identifier](http://www.sat.gob.mx/cfd/4)
- [SAT Retenciones 2.0 namespace](http://www.sat.gob.mx/esquemas/retencionpago/2)
- [SAT Nómina page](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/complemento_nomina.htm)
- [SAT Carta Porte page](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/complemento_carta_porte.htm)
- [SAT RMF 2026 portal and modifications](https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/normatividad_rmf_rgce2026.html)
- [Fourth RMF modification, DOF 2026-10-30](https://dof.gob.mx/nota_detalle.php?codigo=5802597&fecha=30%2F10%2F2026)
- [CFF compiled text](https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf)
- [Comercio Exterior 2.0 dates, secondary source](https://www.elcontribuyente.mx/2024/01/anuncian-cambio-al-complemento-de-comercio-exterior-2-0/)
- [Donatarias 2.0 status, secondary source](https://www.facturando.mx/blog/2026/11/24/complemento-donatarias-2-0/)
