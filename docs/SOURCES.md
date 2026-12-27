# Références techniques

L'architecture API et les projections de données sont fondées sur la documentation Microsoft Learn (consultée le 26 décembre 2026). Le code n'est pas un export de Microsoft ni une reproduction d'interface.

- [API endpoint structure](https://learn.microsoft.com/en-gb/dynamics365/business-central/dev-itpro/webservices/api-endpoint-structure)
- [GET companies](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/api-reference/v2.0/api/dynamics_company_get)
- [Customer](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/api-reference/v2.0/resources/dynamics_customer)
- [Vendor](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/api-reference/v2.0/resources/dynamics_vendor)
- [Item](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/api-reference/v2.0/resources/dynamics_item)
- [Sales order](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/api-reference/v2.0/resources/dynamics_salesorder)
- [Purchase order](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/api-reference/v2.0/resources/dynamics_purchaseorder)
- [Sales invoice](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/api-reference/v2.0/resources/dynamics_salesinvoice)
- [Microsoft Entra S2S authentication](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/administration/automation-apis-using-s2s-authentication)
- [Web client URL / View mode / Sales Order List](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-web-client-urls)
- [Customer List page 22](https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.sales.customer.customer-list)
- [Vendor List page 27](https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.purchases.vendor.vendor-list)
- [Item List page 31](https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.inventory.item.item-list)
- [Purchase Order List page 9307](https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.purchases.document.purchase-order-list)
- [Chat Completions API](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create)

Source personnelle : l'archive de l'ancien projet C# a été consultée en lecture seule. La copie accessible contient le parcours Login/Logout, Azure AD Page Object et génération de rapport. Aucun code de connexion ni fichier privé C# n'a été repris. Les scénarios métier du portfolio antérieur sont utilisés comme périmètre conceptuel (voir QA-PLAN). Le nouveau projet TypeScript est indépendant.
