# PACs, API layers and developer integrations
Verified: 2026-12-01 against SAT authorization data and provider documentation in Sources.

Authorization snapshot is a point in time, not a guarantee. Check legal name and RFC on SAT's authorized and revoked lists before contract, production cutover, and periodically thereafter. Existing stamped CFDIs are not voided by provider revocation, but the provider can no longer stamp once its authorization ends. “PAC” below means SAT-authorized certification provider; an invoicing API layer can build JSON/XML while a different PAC stamps.

## SAT authorization and revocation snapshot

SAT machine-readable authorization endpoint captured 43 providers, with `Last-Modified: 2026-11-20`; it is undocumented and may change. Related SAT lists cover revoked, non-renewed and ended authorizations. Exact PAC legal entity/RFC is the reliable lookup key, not commercial brand.

| Provider / entity | SAT snapshot | Integration or contract note |
|---|---|---|
| Edicom, Diverza, Ecodex, Formas Digitales, Prodigia, Timbox, Solución Factible, Digibox, Expide tu factura, SIFEI, Digital Factura | Authorized | Confirm specific operation, sandbox and complement version; authorization alone does not establish mode support. |
| SW Sapien / SmarterWeb (Luna Soft S.A. de C.V.) | **Revoked 13/11/2026** | Provider says it now routes stamps through Digital Factura and SIFEI. Existing API is a reseller/service layer; downstream route stability **UNVERIFIED**. |
| Finkok S.A.P.I. de C.V. | **Revoked since 12/07/2019** | Still markets stamping. Current legal basis or underlying PAC **UNVERIFIED**; require written evidence before contracting. |
| Comercio Digital (Sistemas de Comercio Digital) | **Revoked 20/10/2026** | Do not choose it for stamping. |
| Facturadorelectronico.com, DigiFact, EdiFactMx, FactureYa | Revoked 2026-07-06, 2026-08-28, 2026-09-15, 2026-09-30 | Do not treat historic authorization or SDK support as current certification eligibility. |
| Másfacturación / CONTPAQi PAC | Revoked 2026-11-20 | Verify exact legal entity in SAT source. |
| Facturapi, Facturama, FiscalAPI, Gigstack, Alegra, FacturoPorTi, FiscalPOP | API layer / SaaS; not on PAC list | Underlying stamping PAC is undisclosed or **UNVERIFIED** in research. Require actual PAC identity contractually. |

The 2026 revocation wave was linked to EFOS: Communicado 121 (2026-10-18) says SAT audit found seven providers; five revoked and two procedures pending, representing about 20.53% of invoicing. Research separately confirms Luna Soft (13/11/2026) and Másfacturación (20/11/2026). Whether they were the two pending entities is **UNVERIFIED**.

## Provider comparison

“JSON” means provider accepts its own structured input and creates/seals/stamps; it does not mean SAT accepts a standard JSON CFDI. “XML unsealed” means provider seals using a stored/received CSD. “XML sealed” means caller sends pre-sealed XML for certification. The “complements” column lists research-confirmed support or explicitly marks uncertainty. Pricing is a dated public snapshot; get a written current quote.

| Provider | PAC status | JSON / unsealed XML / sealed XML | Complement coverage in research | Sandbox / auth | Public pricing snapshot | SDKs / docs |
|---|---|---|---|---|---|---|
| Facturapi | API layer; actual PAC **UNVERIFIED** | Yes `/v2/invoices` / not found / not found | Pagos, Nómina, Carta Porte, Comercio Exterior; versions mostly **UNVERIFIED**; custom XML nodes | `sk_test_` same host; Bearer REST | MXN $299/month + $0.60/CFDI IVA incl. | Node/TS, .NET, PHP, Java, Ruby, Python; [docs](https://docs.facturapi.io/api/) |
| Facturama Web / Multiemisor | API layer; actual PAC **UNVERIFIED** | Yes `/3/cfdis`, `/api-lite/4/cfdis` / not documented / not documented | Pagos, Nómina, Carta Porte, Comercio Exterior, Retenciones, local taxes; versions **UNVERIFIED** | `apisandbox.facturama.mx`; HTTP Basic REST | MXN $1,650/year + $0.40–0.50/folio | PHP, Python, .NET, JS/Node, Java, Ruby (some stale); [docs](https://facturama.mx/docs/es/bienvenidos) |
| FiscalAPI | API layer; actual PAC **UNVERIFIED** | Yes `/api/v4/invoices` / not found / not found | Pagos 2.0, Nómina 1.2, Carta Porte 3.1, Comercio Exterior 2.0 | `test.fiscalapi.com`; API/tenant keys + `Idempotency-Key` | MXN $199/month + prepaid $0.49–1.71/stamp | .NET, Node, Python, PHP, Java; [docs](https://docs.fiscalapi.com/) |
| Gigstack | API layer; “own PAC” mentioned but SAT status **UNVERIFIED** | Yes / not found / not found | Pagos 2.0, Carta Porte 3.1; Nómina/CCE not documented | Test key same host; Bearer REST | Usage based; example figures in source are **UNVERIFIED** as current | No SDK found; [docs](https://docs.gigstack.io/) |
| Alegra | ERP/API; underlying PAC **UNVERIFIED** | ERP JSON + stamp / no / no | Carta Porte path; Factura global; Pagos/Nómina/CCE **UNVERIFIED** | No sandbox documented; Basic REST | Tied to ERP plan | No SDK found; [docs](https://developer.alegra.com/) |
| FiscalPOP | No public developer API found | No public modes verified | **UNVERIFIED** | No API sandbox/auth verified | MXN $120–3,000/month app plans | No SDK found; e-commerce SaaS |
| Prodigia (PADE) | Authorized | Partial `cfdiJson` / `CALCULAR_SELLO` / SOAP `timbradoCfdi`, REST `timbrarCfdi` | Nómina, CP, CCE listed; exact versions **UNVERIFIED** | `pruebas.pade.mx` or `prueba=true`; REST Basic/SOAP credentials | Custom quote, no figures | No official SDK found; [docs](https://docs.prodigia.com.mx/) |
| Solución Factible | Authorized | Connector TXT/XML / not found / `timbrar`, `timbrarBase64` | Nómina 1.2, CCE 2.0, CP 3.1 documented; Pagos version **UNVERIFIED** | `testing.solucionfactible.com`, published test credentials; SOAP | Per stamp, no figures | DLL/JAR, PHP/Python/Perl samples; [integration center](https://solucionfactible.com/sfic/) |
| Diverza | Authorized | Not found / `/documents/issue` / `/documents/stamp` | Generic and Nómina media types; P20/CP/CCE **UNVERIFIED** | Demo host from community library (**UNVERIFIED**); REST JSON/base64 | Quote | No official SDK; community `satcfdi`; [legacy spec](https://diverza.docs.apiary.io/) |
| Edicom | Authorized | **UNVERIFIED** / **UNVERIFIED** / `getCfdi`, `getTimbreCfdi` | Retenciones variants; complement matrix **UNVERIFIED** | `*Test` operations; SOAP user/password per call | Quote | No SDK found; [WSDL](https://cfdiws.sedeb2b.com/EdiwinWS/services/CFDi?wsdl) |
| Timbox | Authorized | No / no / `timbrar_cfdi` | Any valid complement expected for stamp-only; matrix **UNVERIFIED** | Staging service, assigned credentials; SOAP | On-demand or prepaid 100-stamp minimum; quote | .NET/Java/PHP/Python/Ruby/Node samples (mostly older); [docs](https://github.com/TimboxIntegracion/timbox-cfdi4.0) |
| Formas Digitales | Authorized | **UNVERIFIED** / **UNVERIFIED** / `TimbrarCFDI`, `TimbrarCFDIV2`, `TimbrarZip` | Published XSDs, named complement versions **UNVERIFIED** | Test WSDL `dev33.facturacfdi.mx`; SOAP | No public figures | No SDK found; [developer page](https://www.formasdigitales.mx/desarrolladores) |
| Ecodex | Authorized | **UNVERIFIED** / **UNVERIFIED** / WsDex stamping advertised | **UNVERIFIED** | Protocol/sandbox/auth **UNVERIFIED** | No public figures | No SDK confirmed; [WsDex](https://ecodex.com.mx/soluciones/wsdex.html) |
| **SW Sapien / SmarterWeb — revoked 13/11/2026** | Luna Soft authorization revoked; API layer says routes via Digital Factura/SIFEI | Yes JSON / yes `issue` / yes `stamp` | All four researched complements: Pagos 2.0, Nómina 1.2, Carta Porte 3.1, Comercio Exterior 2.0 | Test service; user/password then 2-hour bearer or long-lived token | Quote | Go, Java, .NET, Node, PHP, Python, Ruby, VFP; [docs](https://developers.sw.com.mx/) |
| **Finkok — revoked since 2019** | On SAT revoked list since 2019-07-12; current basis **UNVERIFIED** | No JSON / yes `sign_stamp` / yes `stamp`, `quick_stamp` | Pagos 2.0, Nómina 1.2, Carta Porte 3.1, Comercio Exterior 2.0 listed | Self-signup demo; SOAP username/password | OnDemand or prepaid; figures unavailable | No official SDK; community clients; [wiki](https://wiki.finkok.com/) |
| **Comercio Digital — revoked 20/10/2026** | Revoked; do not use | Old API supported sealed XML; historical local seal tools | Retenciones and CFDI 4.0 historically described; not a current option | Do not select | Historical per stamp | Old developer docs are not authorization evidence |

The research also lists Digibox, Expide tu factura and SIFEI as authorized in the SAT snapshot; detailed request modes, complementary matrix, pricing and SDKs were not all captured. Do not infer those details. The authorized list snapshot contained 43 entries; see its SAT source for the complete live list.

## API layers vs PACs: procurement rule

1. Ask **which legal entity/RFC adds the TFD** for each document. Obtain written identification and check the SAT authorized list on that day.
2. Put the entity, downstream PAC, certificate custody, subprocessors and change notice in the contract. An API company can create XML and store CSD without being the PAC.
3. Ask which authorized PAC is used for production and test, whether failover changes the certifier, and how the UUID/TFD identifies it.
4. Ask for stamped XML recovery, the SAT acuse/status path, cancellation support, and a data export/exit plan.
5. If the provider says it is a PAC but the SAT entity does not match, stop procurement until legal/compliance resolves it.

## Failover and resilience

- Define a provider-neutral application port with a per-provider adapter; keep business invoice identity separate from PAC request ID and SAT UUID.
- Persist invoice intent, idempotency key and chosen PAC before the call; persist response/XML after. On timeout, query request/UUID/status before sending elsewhere.
- Failover is safe only after primary outcome is known or reconciled. Never send an uncertain invoice to a backup PAC: that can produce duplicate certification or mismatched folios.
- Test both providers with the same fixture, complements, cancellation/acceptance workflow and error mapping. Keep catalogs/XSD local and independent of the vendor.
- Retain original request/response, stamped XML, UUID and cancellation receipts under the XML retention policy; redact secrets and PII from logs.
- Monitor stamp success/error/latency, unknown outcomes, pending cancellations, CSD validity, provider availability and balance/package depletion.
- Test backup routing after authorization revocation, planned maintenance and credential failure. Revocation is a legal event; failover procedure must name the approved alternate and the owner who activates it.

## Re-verify procedure

Before contracting, monthly during onboarding, and immediately before go-live: (1) look up legal name and RFC in the SAT authorized JSON and human page; (2) search revoked, non-renewed and authorization-ended SAT lists; (3) save dated evidence and contract entity; (4) repeat on any corporate/API routing change. The machine-readable JSON is undocumented; its freshness field is absent in research, so independently check the visible SAT list.

- [SAT human authorized-PAC page](https://www.sat.gob.mx/portal/public/tramites/lista-de-proveedores-autorizados-de-certificacion-de-cfdi)
- [SAT machine-readable authorized-PAC list](https://www.sat.gob.mx/public/data/tramites/3036AGSCLPACCFDI.json)
- [SAT revoked PAC list](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/proveedores_revocados.htm)
- [SAT related authorization-obligation lists](https://www.sat.gob.mx/minisitio/Factura/proveedores_obligaciones.htm)

## MCP notes

MCP adds another credential/data processor; only use it when provider, tool scopes and environment are explicit. No MCP is installed by this skill.

- **Facturapi MCP:** vendor-hosted `https://mcp.facturapi.io/mcp`, OAuth or bearer key, tools for organizations, customers/products, invoices, cancel/download, e-receipts, retenciones and webhooks. Closed source; all data travels to Facturapi. Research says it defaults to production unless asked for “modo pruebas”; prefer a test API key and review scopes. Relevant only if Facturapi is selected.
- **Timbrix MCP:** small vendor server at `https://mcp.timbrix.mx/mcp`, MIT source repo, four tools; young vendor. Review its deployment and credentials before use.
- Community `mcp-cfdi-mx` can build/seal locally and handles CSD private keys/passwords; no PAC submission. Security review required before use.
- `mx-fiscal-mcp-server` is read-only for parsing/catalog/status and queries SAT; its source is new/small. Verify repository and network behavior.
- Do not use hosted third-party proxies for PAC credentials unless their access, storage and legal processing are approved. One Facturama MCP repository could not be verified in the research.

## Sources

- [SAT authorized PAC page](https://www.sat.gob.mx/portal/public/tramites/lista-de-proveedores-autorizados-de-certificacion-de-cfdi)
- [SAT authorized PAC JSON](https://www.sat.gob.mx/public/data/tramites/3036AGSCLPACCFDI.json)
- [SAT revoked PAC list](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/proveedores_revocados.htm)
- [SAT other authorization lists](https://www.sat.gob.mx/minisitio/Factura/proveedores_obligaciones.htm)
- [SAT revocation comunicado](https://www.gob.mx/buengobierno/prensa/buen-gobierno-fortalece-el-combate-a-las-factureras-coadyuvando-para-la-revocacion-de-la-autorizacion-de-7-proveedores-de)
- [Facturapi API docs](https://docs.facturapi.io/api/)
- [Facturama docs](https://facturama.mx/docs/es/bienvenidos)
- [FiscalAPI docs](https://docs.fiscalapi.com/)
- [Gigstack docs](https://docs.gigstack.io/)
- [Alegra developer docs](https://developer.alegra.com/)
- [Prodigia docs](https://docs.prodigia.com.mx/)
- [Solución Factible integration docs](https://solucionfactible.com/sfic/)
- [Diverza legacy spec](https://diverza.docs.apiary.io/)
- [Edicom WSDL](https://cfdiws.sedeb2b.com/EdiwinWS/services/CFDi?wsdl)
- [Timbox integration repo](https://github.com/TimboxIntegracion/timbox-cfdi4.0)
- [Formas Digitales developer docs](https://www.formasdigitales.mx/desarrolladores)
- [Ecodex WsDex](https://ecodex.com.mx/soluciones/wsdex.html)
- [SW docs — SW authorization revoked 13/11/2026](https://developers.sw.com.mx/)
- [Finkok docs — Finkok revoked since 2019](https://wiki.finkok.com/)
- [Facturapi MCP guide](https://github.com/FacturAPI/facturapi-docs/blob/main/website/docs/guides/mcp-server.mdx)
- [Facturapi MCP endpoint](https://mcp.facturapi.io/mcp)
- [Timbrix MCP](https://github.com/Timbrix/mcp)
- [Timbrix MCP endpoint](https://mcp.timbrix.mx/mcp)
- [Community CFDI MCP](https://github.com/cmendezs/mcp-cfdi-mx)
- [Read-only fiscal MCP](https://github.com/OrtaMarco/mx-fiscal-mcp-server)
