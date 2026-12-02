# CFDI 4.0 technical reference
Verified: 2026-12-01 against SAT Anexo 20, live XSD/XSLT and the research sources below.

This is an implementation reference, not a substitute for the current SAT XSD, guide, error matrix, complement guides or RMF. The research verified the Anexo 20 DOF text from 2022 and current SAT artifacts; it flags an alleged 2026 Anexo update as secondary. Re-check the current artifacts before release. Anything marked **UNVERIFIED** remains open.

## 1. Complete CFDI 4.0 shape

The example is a minimal income invoice with a taxable service. It demonstrates required nodes and order; replace all sample data with validated issuer and receptor data. The RFC, name, certificate, seal, UUID and tax scenario must match their actual source records. `Sello` and `Certificado` are placeholders, not usable credentials.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<cfdi:Comprobante xmlns:cfdi="http://www.sat.gob.mx/cfd/4"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.sat.gob.mx/cfd/4 http://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd"
  Version="4.0" Serie="A" Folio="1001" Fecha="2026-12-01T10:15:00"
  FormaPago="03" MetodoPago="PUE" SubTotal="1000.00" Moneda="MXN" Total="1160.00"
  TipoDeComprobante="I" Exportacion="01" LugarExpedicion="42501"
  NoCertificado="30001000000500003416" Certificado="BASE64_DER_PLACEHOLDER" Sello="SELLO_BASE64_PLACEHOLDER">
  <cfdi:Emisor Rfc="EKU9003173C9" Nombre="ESCUELA KEMPER URGATE" RegimenFiscal="601"/>
  <cfdi:Receptor Rfc="XAXX010101000" Nombre="PUBLICO EN GENERAL" DomicilioFiscalReceptor="42501"
    RegimenFiscalReceptor="616" UsoCFDI="S01"/>
  <cfdi:Conceptos>
    <cfdi:Concepto ClaveProdServ="81112100" Cantidad="1" ClaveUnidad="E48" Unidad="Servicio"
      Descripcion="Suscripción mensual" ValorUnitario="1000.00" Importe="1000.00" ObjetoImp="02">
      <cfdi:Impuestos>
        <cfdi:Traslados>
          <cfdi:Traslado Base="1000.00" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="160.00"/>
        </cfdi:Traslados>
      </cfdi:Impuestos>
    </cfdi:Concepto>
  </cfdi:Conceptos>
  <cfdi:Impuestos TotalImpuestosTrasladados="160.00">
    <cfdi:Traslados>
      <cfdi:Traslado Base="1000.00" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="160.00"/>
    </cfdi:Traslados>
  </cfdi:Impuestos>
  <cfdi:Complemento/>
</cfdi:Comprobante>
```

For a public/general global invoice, `XAXX010101000` also needs `InformacionGlobal` with the applicable periodicity, month(s) and year. Verify the catalog combinations and the official guide. In production the PAC inserts a `tfd:TimbreFiscalDigital` under `cfdi:Complemento`; the empty node above is only an illustration of location.

### Root attributes and XML order

| Area | Required / behavior |
|---|---|
| Root required | `Version=4.0`, `Fecha`, `Sello`, `NoCertificado`, `Certificado`, `SubTotal`, `Moneda`, `Total`, `TipoDeComprobante`, `Exportacion`, `LugarExpedicion` |
| Root optional | `Serie`, `Folio`, `FormaPago`, `CondicionesDePago`, `Descuento`, `TipoCambio`, `MetodoPago`, `Confirmacion` |
| Children | `InformacionGlobal` → `CfdiRelacionados` → `Emisor` → `Receptor` → `Conceptos` → summary `Impuestos` → `Complemento` → `Addenda` |
| Concept | Required product key, quantity, unit key, description, unit value, amount and `ObjetoImp`; optional identification, unit, discount and defined child nodes. |

Use UTF-8 and XML escaping (`&amp;`, `&quot;`, `&lt;`, `&gt;`, `&apos;`). `Fecha` is local time at the place of issue in `AAAA-MM-DDThh:mm:ss` form, without timezone. `NoCertificado` has 20 digits. CFDI amounts are nonnegative; `TasaOCuota` is written with six decimals. `TipoCambio` is required for foreign currency other than MXN/XXX, forbidden for XXX, and if supplied for MXN it is `1`. Nómina is MXN. `Confirmacion` enforcement depends on SAT publishing the procedure: **UNVERIFIED**.

For T/P, `SubTotal=0`, `Total=0`; no `FormaPago`, `MetodoPago` or `Impuestos`. N has no `FormaPago`, `CondicionesDePago` or `Impuestos`. N must include Nómina and P must include Pagos under the 2026 Anexo 29 change.

## 2. Decimal arithmetic, sums and tolerance

Use decimal arithmetic end to end; do not use binary floating point for money. Apply one consistent precision during concept calculations and round only at summary level: `SubTotal`, `Descuento`, and grouped taxes. `c_Moneda` controls permitted decimals at the comprobante level; concept amounts can carry up to six. `SubTotal` is the rounded sum of concept amounts for I/E/N; `Descuento` is required when any concept discounts; `Total = SubTotal − Descuento + transfers − withholdings`, including local taxes. See the catalogs reference for rates and tax-factor rules.

For the Anexo 20 acceptance intervals, let `dX` mean the number of decimal places used in that input. Truncate the lower bound and round the upper bound upward at the output's permitted decimals.

- Concept amount lower: `(Cantidad − 10^-dCant / 2) × (ValorUnitario − 10^-dVU / 2)`.
- Concept amount upper: `(Cantidad + 10^-dCant / 2 − 10^-12) × (ValorUnitario + 10^-dVU / 2 − 10^-12)`.
- Tax amount lower: `(Base − 10^-dBase / 2) × TasaOCuota`.
- Tax amount upper: `(Base + 10^-dBase / 2 − 10^-12) × TasaOCuota`.

**Worked research example:** with exact computed tax `924.224956` and MXN summary precision of two decimals, the accepted value interval is `924.22` through `924.23`. The exact sample amount and interval are from the Anexo 20 guide example. At concept level, calculate using the concept precision first; do not prematurely round each line before grouping summary tax rows. A property's boundary fixtures should include just-below, exactly-at and just-above both bounds.

`Retencion` requires `Base > 0` and a non-`Exento` factor. Currency tolerance uses the catalog `c_Moneda` percentage variation around FIX; outside it, `Confirmacion` may be required when SAT's procedure applies. Confirm current rules before implementing that branch.

## 3. Cadena original

Generate the cadena with the official SAT XSLT include tree or a tested equivalent. The published stylesheet declares XSLT 2.0. Its utility templates normalize whitespace, emit values (not attribute names), delimit values with `|`, and wrap the result so it begins and ends with delimiters. Absent optional fields add no empty placeholder. Tabs/CR/LF become spaces; whitespace runs collapse. Output encoding is UTF-8.

Order: root attributes; related CFDIs; issuer; receptor; each concept and its child nodes; summary retentions then `TotalImpuestosRetenidos`; summary transfers then `TotalImpuestosTrasladados`; complement nodes at the end in document order. `NoCertificado` is included. `Sello` and `Certificado` are excluded. **TimbreFiscalDigital is not part of the CFDI cadena.** ComplementoConcepto data is inline with its concept. A complement absent from the SAT XSLT include tree is not in the cadena.

Cache the complete XSLT and include tree locally: remote includes can be slow or flaky. Standard libxslt-based processors and .NET's `XslCompiledTransform` are XSLT 1.0, while the SAT stylesheet declares 2.0; current constructs reportedly work in 1.0, but that is not guaranteed if SAT begins using 2.0 features. Saxon-HE is an option for strict 2.0. Go has no mature native XSLT; library-specific behavior is **UNVERIFIED**. Compare a fixture corpus with Saxon output, including Pagos, Carta Porte and local tax complements.

## 4. CSD, certificate attributes and OpenSSL pipeline

The SAT `.cer` is X.509 DER. `.key` is encrypted PKCS#8 DER. `Certificado` is one-line base64 of the `.cer` DER. `NoCertificado` is the ASCII text obtained by hex-decoding the certificate serial. For descarga masiva signatures, the serial is represented in decimal; do not reuse the CFDI conversion rule for that protocol.

The commands below show the researched pipeline. They use filenames only as placeholders; use SAT test certificates in a nonproduction test environment. In production source secrets from a vault or environment manager and do not put passwords in command arguments, shell history, logs or persistent plaintext files. `PASS` should be injected by the secret manager.

```bash
# 1. Convert DER certificate to PEM and inspect issuer, serial and validity
openssl x509 -inform DER -in issuer.cer -out cert.pem
openssl x509 -in cert.pem -noout -subject -issuer -serial -startdate -enddate -ext keyUsage,extendedKeyUsage

# 2. CFDI NoCertificado: hexadecimal serial bytes to ASCII digits
openssl x509 -in cert.pem -noout -serial | cut -d= -f2 | xxd -r -p

# 3. Certificado attribute: base64 of DER, one line
base64 -i issuer.cer | tr -d '\n'

# 4. Decrypt the encrypted PKCS#8 DER key only inside a pipe; never write the decrypted PEM to
#    disk (local experiments with SAT test CSDs: at most a tmpfs file, deleted right after)
decrypted_key() { openssl pkcs8 -inform DER -in issuer.key -passin env:PASS; }

# 5. Compare public-key moduli; the hashes must match
openssl x509 -in cert.pem -noout -modulus | openssl sha256
decrypted_key | openssl rsa -noout -modulus | openssl sha256

# 6. Sign UTF-8 cadena; do not add a trailing newline
printf '%s' "$CADENA" | openssl dgst -sha256 -sign <(decrypted_key) | base64 | tr -d '\n'

# 7. Verify the generated sello against the public key from the certificate
printf '%s' "$CADENA" | openssl dgst -sha256 -verify <(openssl x509 -in cert.pem -pubkey -noout) \
  -signature <(printf '%s' "$SELLO" | base64 -d)
```

The Anexo algorithm is SHA-256 over UTF-8 cadena, RSA signature with CSD private key (practically PKCS#1 v1.5 `SHA256withRSA`), then base64 in `Sello`. Keep decrypted private material in memory only for signing, then clear it where runtime semantics permit. The exact RFC location in certificate subject and some key-usage differences between CSD and FIEL are **UNVERIFIED**; inspect the cert and validate RFC against trusted issuer data. Verify cert/key match, issuer RFC, validity window, certificate status and that the key is a CSD rather than FIEL before use.

## 5. Timbre Fiscal Digital 1.1

The PAC adds this node after validating and stamping. Attribute values shown are illustrative test-shaped values; do not reuse them as a real stamp.

```xml
<cfdi:Complemento xmlns:cfdi="http://www.sat.gob.mx/cfd/4"
  xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.sat.gob.mx/TimbreFiscalDigital http://www.sat.gob.mx/sitio_internet/cfd/TimbreFiscalDigital/TimbreFiscalDigitalv11.xsd">
  <tfd:TimbreFiscalDigital Version="1.1" UUID="ad662d33-6934-459c-a128-bdf0393e0f44"
    FechaTimbrado="2026-12-01T10:15:07" RfcProvCertif="SPR190613I52"
    SelloCFD="COPIA_DEL_COMPROBANTE_SELL0" NoCertificadoSAT="30001000000500003456"
    SelloSAT="SELLO_SAT_BASE64"/>
</cfdi:Complemento>
```

TFD attributes required by the researched XSD are `Version=1.1`, `UUID`, `FechaTimbrado`, `RfcProvCertif`, `SelloCFD`, `NoCertificadoSAT` and `SelloSAT`; `Leyenda` is optional. TFD cadena shape: `||Version|UUID|FechaTimbrado|RfcProvCertif|[Leyenda|]SelloCFD|NoCertificadoSAT||`. `SelloSAT` signs that cadena using the SAT certificate identified by `NoCertificadoSAT`. SAT certificate-repository URL for automated retrieval is **UNVERIFIED**.

The PAC response should include the stamped XML; the issuer's `Sello` remains unchanged and the TFD does not join the CFDI cadena. SAT visibility may lag after certification; the PAC's forwarding deadline was **UNVERIFIED**. PACs reject a future `Fecha` or one beyond the allowed interval. Research cites RMF 2.7.2.9 and a 72-hour window in prior versions; exact 2026 rule confirmation is **UNVERIFIED**. Use the postal-code timezone and reconcile status instead of assuming immediate SAT visibility.

## 6. Cancellation request XML

Cancellation motive 01 requires the replacement to be issued first with `TipoRelacion=04`, then the original is cancelled with `FolioSustitucion` set to the replacement UUID. Motive 02 has no relation, 03 means the operation did not occur, and 04 is a nominative operation included in a global invoice. The request is signed XML-DSig. This shape records the SAT/Finkok (revoked since 2019)-style signed request; exact acceptance and signature algorithms must be confirmed with the selected endpoint. The example is illustrative and must not be sent unchanged.

```xml
<Cancelacion xmlns="http://cancelacfd.sat.gob.mx"
  xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  Fecha="2026-12-01T12:00:00" RfcEmisor="EKU9003173C9">
  <Folios>
    <Folio UUID="11111111-2222-3333-4444-000000000001" Motivo="01"
      FolioSustitucion="11111111-2222-3333-4444-000000000002"/>
  </Folios>
  <Signature xmlns="http://www.w3.org/2000/09/xmldsig#">
    <SignedInfo>
      <CanonicalizationMethod Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"/>
      <SignatureMethod Algorithm="http://www.w3.org/2000/09/xmldsig#rsa-sha1"/>
      <Reference URI=""><Transforms><Transform Algorithm="http://www.w3.org/2000/09/xmldsig#enveloped-signature"/></Transforms>
        <DigestMethod Algorithm="http://www.w3.org/2000/09/xmldsig#sha1"/><DigestValue>BASE64_DIGEST</DigestValue>
      </Reference>
    </SignedInfo>
    <SignatureValue>BASE64_SIGNATURE</SignatureValue>
    <KeyInfo><X509Data><X509IssuerSerial>
      <X509IssuerName>ISSUER_DN</X509IssuerName><X509SerialNumber>DECIMAL_CERT_SERIAL</X509SerialNumber>
    </X509IssuerSerial><X509Certificate>BASE64_CERT</X509Certificate></X509Data></KeyInfo>
  </Signature>
</Cancelacion>
```

Research examples use RSA-SHA1, SHA1 digest and C14N 1.0 for this cancellation signature; whether SAT accepts SHA-256 here is **UNVERIFIED**. SAT portal cancellation can use CSD or e.firma; PAC APIs vary between self-signed XML, stored CSD and credentials sent with the request. Check the mode reference and provider contract.

## 7. SAT status request/response and QR

The SOAP `ConsultaCFDIService` WSDL takes an `expresionImpresa` containing UUID, issuer/receptor RFC and total. The service response includes `CodigoEstatus`, `Estado`, `EsCancelable`, `EstatusCancelacion` and `ValidacionEFOS`. The exact SOAP wrapper/operation name `Consulta` is **UNVERIFIED** against the WSDL; this schematic request/response shows field semantics only.

```xml
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <!-- Operation wrapper/namespace omitted: confirm them against the current WSDL. -->
    <expresionImpresa>?re=EKU9003173C9&amp;rr=XAXX010101000&amp;tt=1160.00&amp;id=11111111-2222-3333-4444-000000000001&amp;fe=SELLOFIN</expresionImpresa>
  </soap:Body>
</soap:Envelope>
```

```xml
<!-- Response field semantics from the research; wrapper/namespaces omitted. -->
<response>
  <CodigoEstatus>S - Comprobante obtenido satisfactoriamente</CodigoEstatus>
  <Estado>Vigente</Estado>
  <EsCancelable>Cancelable con aceptación</EsCancelable>
  <EstatusCancelacion>En proceso</EstatusCancelacion>
  <ValidacionEFOS>200</ValidacionEFOS>
</response>
```

Treat wrapper namespace and XML element names above as schematic; rely on current WSDL for the wire contract. `CodigoEstatus` examples: `S - Comprobante obtenido satisfactoriamente`, `N - 601` invalid expression, `N - 602` not found. `Estado`: Vigente, Cancelado or No Encontrado. `EsCancelable`: No cancelable, Cancelable sin aceptación or Cancelable con aceptación. Cancellation status can be En proceso, Plazo vencido, Cancelado con/sin aceptación or Solicitud rechazada. Poll after an async cancel; a PAC's synchronous acknowledgement only confirms request receipt.

The QR is ISO/IEC 18004, at least 2.75 cm per side, with this SAT verification URL and parameter order:

```text
https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?id=<UUID>&re=<RFC-emisor>&rr=<RFC-receptor>&tt=<Total>&fe=<ultimos-8-caracteres-de-Sello>
```

`tt` accepts a total with up to 18 integer and six fractional digits; SAT example zero-pads while library docs use non-padded form. `fe` uses the final eight seal characters. A printed representation should include UUID, issuer/SAT certificate numbers, certification date, seals, TFD cadena and QR; exact legal printed-field list is **UNVERIFIED** in this research.

## 8. Top implementation bugs to prevent

1. Signing a cadena with a trailing newline, the wrong encoding, wrong optional-field treatment or the wrong node order.
2. Including TFD in the issuer's CFDI cadena, or accidentally changing issuer `Sello` after stamping.
3. Reading certificate serial as decimal instead of hex-decoded ASCII for `NoCertificado`; using the decimal serial there is the descarga masiva distinction.
4. Using e.firma to seal a CFDI instead of a CSD; confusing FIEL requirements for descarga masiva with invoice sealing.
5. Premature rounding, float arithmetic, incorrect tax grouping, or assuming all currencies have two decimals.
6. Building a global CFDI without `InformacionGlobal`, or mixing incompatible receptor `UsoCFDI`/regime values.
7. Omitting `ObjetoImp`, using expired catalog values, or generating child nodes in an order rejected by XSD.
8. Reusing stale SAT XSD/XSLT/catalogs or fetching remote XSLT includes at runtime without a local cache.
9. Retrying a stamp blindly after timeout and creating duplicate/uncertain outcomes; reconcile by PAC request ID, UUID and SAT status first.
10. Treating HTTP success as final cancellation, or assuming sandbox UUIDs are visible at SAT.
11. Logging full XML, cadena, RFC/name, CSD key or passwords; see [security.md](security.md).
12. Treating unverified SOAP operation names, response-code mappings or 2026 rule numbering as confirmed.

## Sources

- [SAT Anexo 20 and current artifacts](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/anexo_20.htm)
- [SAT Anexo 20 CFDI 4.0 XSD](https://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd)
- [CFDI 4.0 namespace identifier](http://www.sat.gob.mx/cfd/4)
- [XML Schema instance namespace](http://www.w3.org/2001/XMLSchema-instance)
- [XML Schema namespace](http://www.w3.org/2001/XMLSchema)
- [SOAP 1.1 envelope namespace](http://schemas.xmlsoap.org/soap/envelope/)
- [SAT CFDI 4.0 guide](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/documentos/Anexo_20_Guia_de_llenado_CFDI.pdf)
- [SAT CFDI cadena XSLT](https://www.sat.gob.mx/sitio_internet/cfd/4/cadenaoriginal_4_0/cadenaoriginal_4_0.xslt)
- [SAT shared XSLT utilities](https://www.sat.gob.mx/sitio_internet/cfd/2/cadenaoriginal_2_0/utilerias.xslt)
- [SAT TFD 1.1 XSD](https://www.sat.gob.mx/sitio_internet/cfd/TimbreFiscalDigital/TimbreFiscalDigitalv11.xsd)
- [TimbreFiscalDigital namespace identifier](http://www.sat.gob.mx/TimbreFiscalDigital)
- [Cancellation XML namespace identifier](http://cancelacfd.sat.gob.mx)
- [XML Signature namespace](http://www.w3.org/2000/09/xmldsig#)
- [Canonical XML 1.0 algorithm](http://www.w3.org/TR/2001/REC-xml-c14n-20010315)
- [XML Signature RSA-SHA1 algorithm identifier](http://www.w3.org/2000/09/xmldsig#rsa-sha1)
- [XML Signature enveloped transform identifier](http://www.w3.org/2000/09/xmldsig#enveloped-signature)
- [XML Signature SHA1 digest identifier](http://www.w3.org/2000/09/xmldsig#sha1)
- [SAT TFD cadena XSLT](https://www.sat.gob.mx/sitio_internet/cfd/TimbreFiscalDigital/cadenaoriginal_TFD_1_1.xslt)
- [SAT cancellation scheme 2026](https://www.sat.gob.mx/minisitio/Factura/documentos/Esquema_de_cancelacion_de_CFDI_2026.pdf)
- [SAT cancellation FAQ 2026](https://www.sat.gob.mx/minisitio/Factura/documentos/PreguntasFrecuentes_CancelacionFactura25082026.pdf)
- [SAT CFDI status web service WSDL](https://consultaqr.facturaelectronica.sat.gob.mx/ConsultaCFDIService.svc?wsdl)
- [SAT online CFDI verification](https://verificacfdi.facturaelectronica.sat.gob.mx/)
- [SAT QR target page](https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx)
- [CfdiUtils certificate handling](https://cfdiutils.readthedocs.io/es/latest/componentes/certificado.html)
- [CfdiUtils cadena original](https://cfdiutils.readthedocs.io/es/latest/componentes/cadena-de-origen.html)
- [CfdiUtils SAT status and validators](https://cfdiutils.readthedocs.io/es/latest/componentes/estado-sat.html)
- [phpcfdi signed cancellation XML](https://github.com/phpcfdi/xml-cancelacion)
- [CFF compiled text](https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf)
