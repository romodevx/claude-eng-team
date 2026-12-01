# CFDI libraries by language and PAC SDKs
Verified: 2026-12-01 against repository metadata and package registries in Sources.

The ecosystem snapshot below is dated; stars, releases and package coordinates age quickly. Research defines “maintained” as activity in roughly the past six months and a release in the past twelve months. Confirm current version, license, CFDI 4.0 support, complement coverage, security posture and transitive dependencies before adoption. “Build/seal” means create XML, cadena and seal; provider SDKs generally only call that provider.

## Per-language library choices

| Language | Build / seal / validate | Download, status or PDF | Recommendation and maturity |
|---|---|---|---|
| PHP | `eclipxe/cfdiutils` (MIT): CFDI 4.0, cadena, sello, XSD/business validation, Pagos 2.0, Nómina 1.2, Carta Porte 3.1, Comercio Exterior 2.0, Retenciones 2.0 and more. `phpcfdi/credentials` reads/signs CSD/FIEL. | `phpcfdi/sat-ws-descarga-masiva` (MIT); `phpcfdi/sat-estado-cfdi`; `phpcfdi/cfditopdf` (slower maintenance). | Recommended reference ecosystem. No PDF/PAC client in CfdiUtils itself. |
| Python | `satcfdi` (MIT): broad build/cadena/sign/validate, complements, PDF/HTML/JSON, PAC connectors and SAT services. | `satcfdi` includes descarga masiva and status; `python-cfdiclient` (`cfdiclient`, GPL-3.0) is a download/status alternative. | Recommended. Avoid GPL if copyleft is incompatible with distribution; `satcfdi` covers downloads under MIT. |
| Node / TypeScript | `@nodecfdi/cfdi-core`, `@nodecfdi/cfdi-elements` and `@nodecfdi/credentials` (MIT); elements package is new and complement coverage is **UNVERIFIED**. Alternative `@cfdi/xml` needs Node ≥22, Java JDK/Saxon-HE and OpenSSL. | `@nodecfdi/sat-ws-descarga-masiva`; `@nodecfdi/cfdi-to-pdf`. | Growing ecosystem. `@cfdi/xml` is broader but adoption is low and runtime dependencies are substantial. |
| Go | `github.com/Codigoaxaca/go-cfdi-utils` (MPL-2.0), young single-author port; `github.com/OrtaMarco/cfdi-go` reads/validates CFDI but is not a builder. | No production-grade download library found; `nibus-sat-ws` is prototype-grade. | Vendor/pin/review go-cfdi-utils, or delegate seal/build to PAC. MPL-2.0 is file-level copyleft. |
| Java / Kotlin | `GrupoCorasa/cfdi-base` supports CFDI 4.0 in source but Central coordinate is only 3.3.2 from 2018; generate JAXB from SAT XSD or build source. | No maintained generic download library identified. | Use JAXB plus provider SDK, or provider JSON API. Official provider SDKs are listed below. |
| C# / .NET | `sw-tools-dotnet` (MIT) includes CFDI 4.0 build/seal helpers; `Fiscalapi.Credentials` (MPL-2.0) reads/signs; `NubeFiscal.PdfGenerator` (MIT) creates PDF. | `Fiscalapi.XmlDownloader` (MPL-2.0) for descarga masiva. | Strongest researched in-process tooling for build/seal plus a provider adapter. MPL-2.0 requires license review. |
| Ruby | No maintained open-source CFDI builder found. `buho_cfdi` is a 3.3 generator; `cfdi` gem is archived. | Provider SDKs or plain REST. | Prefer provider JSON or a separately operated PHP/Python sidecar. |
| Rust | `orbita-pos/cfdi-cli` is an early parser/validator/converter; `tonogdlp/cfdi` is read-only and has no license. | No production-grade PAC/download library found. | Use provider REST or sidecar; review license before any use. |
| C++ | No CFDI library found in research. | — | Use provider REST or a PHP/Python sidecar. |
| Other: Elixir, Delphi, Visual FoxPro | `elixir-cfdi` has unverified depth; Delphi library is 3.3-era. | Only provider samples were found for Visual FoxPro. | No production recommendation from this research. |

## Install commands for researched packages

Commands are examples of package-manager syntax, not a claim that every version combination is production-ready. Pin a version after reviewing the current registry and license. No dependency was installed for this documentation task.

```sh
# PHP: core CFDI model and certificate support
composer require eclipxe/cfdiutils phpcfdi/credentials
composer require phpcfdi/sat-ws-descarga-masiva

# Python
pip install satcfdi

# Node / TypeScript: core, elements and credentials are separate packages
npm install @nodecfdi/cfdi-core @nodecfdi/cfdi-elements @nodecfdi/credentials

# Go: young MPL-2.0 implementation; pin and review before production
go get github.com/codigoaxaca/go-cfdi-utils

# .NET: credential utilities (MPL-2.0); package names from researched project
dotnet add package Fiscalapi.Credentials
dotnet add package Fiscalapi.XmlDownloader
```

For JVM, researched Maven coordinate is `mx.grupocorasa.cfdi:cfdi-base:3.3.2`, which is a legacy 3.3 artifact; CFDI 4.0 must be built from source or generated from the SAT XSD. No Ruby, Rust or C++ installable production builder was established by research.

### License notes

| License | Researched examples | Practical check |
|---|---|---|
| MIT | CfdiUtils, `satcfdi`, nodecfdi packages, `sw-tools-dotnet` | Permissive; keep notices and inspect dependencies. |
| Apache-2.0 | `cfdi-base` source | Permissive with notice/patent terms. |
| MPL-2.0 | `go-cfdi-utils`, FiscalAPI credential and download tools | File-level copyleft; review modifications and distribution obligations. |
| GPL-3.0 | `python-cfdiclient`, an older Go download client | Strong copyleft; counsel review before linking/distributing in proprietary software. |
| AGPL-3.0-or-later | OpenAccountants tax skills, not a library recommendation | Separate content/code licenses; do not vendor without compatibility review. |
| Unlicense / no license / “other” | SAT resource mirrors or small libraries listed in research | No license is not permission. Avoid copying code/assets until rights are clear. |

## PAC SDKs by language

An SDK wraps provider calls; it does not necessarily build valid CFDI or make the vendor a PAC. “API layer” means a product that may use an undisclosed downstream PAC. Verify the underlying legal entity and authorization in [pacs.md](pacs.md).

| Language | Provider SDKs/packages found | Status and use |
|---|---|---|
| PHP | Facturapi PHP, Facturama PHP, FiscalAPI PHP, Prodigia via community `satcfdi`, Solución Factible PHP samples, `sw-sdk-php` | **SW Sapien is revoked as Luna Soft since 13/11/2026**; its SDK is a reseller adapter to Digital Factura/SIFEI per provider. |
| Python | `satcfdi` clients for Facturama, Diverza, Prodigia, SW and other services; Facturapi/FiscalAPI SDKs; Solución Factible samples | **Comercio Digital client in `satcfdi` does not make it selectable: revoked 20/10/2026.** **Finkok client exists, but Finkok is revoked since 2019; current legal basis is UNVERIFIED.** |
| Node / TypeScript | `facturapi`; `fiscalapi`; `sw-sdk-nodejs`; Facturama Node/JS SDKs | **SW Sapien authorization revoked 13/11/2026**; confirm downstream stamp route and contract before use. |
| Go | `swsapiendev/sw-sdk-go`; FiscalAPI Go repository was empty in research | **SW Sapien is revoked as Luna Soft since 13/11/2026**; the SDK is for its routed service, not evidence of PAC authorization. |
| Java | `facturapi-java`, `facturama-java-sdk`, `fiscalapi-java`, `sw-sdk-java` / `sdk-java18` | **SW Sapien authorization revoked 13/11/2026**; verify the contracted stamping entity. |
| C# / .NET | Facturapi, Facturama, FiscalAPI and `sw-sdk-dotnet` / NetStandard / net6 | **SW Sapien authorization revoked 13/11/2026**; its stated downstream route is Digital Factura/SIFEI. |
| Ruby | `facturama-ruby-sdk`; old `facturapi-ruby` (2017); `sw-sdk-ruby` | Facturapi Ruby SDK is old; **SW Sapien authorization revoked 13/11/2026**. Prefer REST where SDK maintenance is unclear. |
| JavaScript/Perl/VFP and others | Solución Factible samples; Timbox examples; provider REST clients | Samples may be stale; check age, supported CFDI version and license. |
| Any language | Facturapi, FiscalAPI and Facturama REST APIs | Provider-specific schemas and underlying PAC identities; no general SDK is required to call REST. |

### Provider SDK install examples

Only package names confirmed by research are shown; some provider SDKs are repositories or samples without a captured registry package name. SW client names below refer to a provider layer whose own PAC authorization was revoked 13/11/2026.

```sh
npm install facturapi
npm install @nodecfdi/sat-ws-descarga-masiva
```

For provider SDKs without confirmed package identifiers, use the official repository/docs cited below rather than guessing a package name. **Finkok is revoked since 2019**; `phpcfdi/finkok` and `satcfdi` clients are technical connectors, not authorization evidence. **Comercio Digital is revoked 20/10/2026**; its old connector must not be used to select a stamping path.

## Language × mode decision table

| Language | Sealed XML / stamp-only | Unsealed XML / provider seals | JSON provider API | Descarga masiva |
|---|---|---|---|---|
| PHP | CfdiUtils + PAC adapter | CfdiUtils XML + provider operation | Provider REST SDK or HTTP | `phpcfdi/sat-ws-descarga-masiva` |
| Python | `satcfdi` builder/seal + PAC client | `satcfdi` XML + provider service | `satcfdi` provider client or REST | `satcfdi` (MIT); `cfdiclient` is GPL-3.0 |
| Node | nodecfdi core/elements (young; Saxon-B needed for its CLI builder path) | Build XML, PAC seals; exact provider operation required | Facturapi SDK or REST; FiscalAPI SDK | `@nodecfdi/sat-ws-descarga-masiva` |
| Go | go-cfdi-utils (young, vendor/pin) + PAC adapter | Go XML plus provider seal operation | REST generated/client; SW SDK exists but **SW Sapien revoked 13/11/2026** | No production-grade library found |
| Java | JAXB/SAT XSD or cfdi-base source + PAC SDK | JAXB XML + provider operation | Provider Java SDK or REST | No maintained general library found |
| C#/.NET | `sw-tools-dotnet` build/seal + authorized PAC | XML plus provider operation | Facturapi / FiscalAPI / Facturama SDK or REST | `Fiscalapi.XmlDownloader` |
| Ruby | No maintained builder; sidecar if sealing locally | Provider operation | Provider REST (Facturapi/FiscalAPI) | No maintained library found |
| Rust / C++ / Elixir | No production builder researched; sidecar | Provider operation | REST API | No production-grade general library found |

Mode vocabulary: sealed XML means our application built and sealed the CFDI; unsealed XML means the provider seals with a stored/received CSD; JSON means provider builds, seals and stamps; download is the SAT FIEL workflow. For provider coverage, see [integration-modes.md](integration-modes.md).

## Sources

- [CfdiUtils](https://github.com/eclipxe13/CfdiUtils)
- [phpcfdi credentials](https://github.com/phpcfdi/credentials)
- [phpcfdi SAT bulk download](https://github.com/phpcfdi/sat-ws-descarga-masiva)
- [Python satcfdi](https://github.com/SAT-CFDI/python-satcfdi)
- [Python satcfdi docs](https://satcfdi.readthedocs.io/)
- [nodecfdi projects](https://github.com/nodecfdi)
- [Go CFDI utilities](https://github.com/Codigoaxaca/go-cfdi-utils)
- [Go CFDI reader](https://github.com/OrtaMarco/cfdi-go)
- [Java cfdi-base](https://github.com/GrupoCorasa/cfdi-base)
- [.NET SW tools](https://github.com/swsapiendev/sw-tools-dotnet)
- [FiscalAPI .NET credentials](https://github.com/FiscalAPI/fiscalapi-credentials-net)
- [FiscalAPI .NET downloader](https://github.com/FiscalAPI/xml-downloader)
- [Facturapi SDK repositories](https://github.com/facturapi)
- [Facturama SDK repositories](https://github.com/Facturama)
- [Provider SDK directory — SW authorization revoked 13/11/2026](https://github.com/swsapiendev)
- [Timbox examples](https://github.com/TimboxIntegracion)
- [FiscalAPI SDK repositories](https://github.com/FiscalAPI)
