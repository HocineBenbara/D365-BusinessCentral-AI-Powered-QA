# Traçabilité des exigences

| Exigence | Cas | Risque | Contrôle | Preuve locale |
|---|---|---|---|---|
| REQ-SEC-01 | BC001 | high | Correct company identity | Contrat synthétique |
| REQ-SEC-02 | BC002 | high | Reject anonymous access | Contrat synthétique |
| REQ-CUS-01 | BC003 | medium | Read customer list | Contrat synthétique |
| REQ-CUS-02 | BC004 | high | Customer lookup consistency | Contrat synthétique |
| REQ-VEN-01 | BC005 | medium | Read vendors | Contrat synthétique |
| REQ-ITM-01 | BC006 | high | Inventory and price data type | Contrat synthétique |
| REQ-ITM-02 | BC007 | high | Item lookup consistency | Contrat synthétique |
| REQ-SAL-01 | BC008 | high | Sales order totals reconcile | Contrat synthétique |
| REQ-PUR-01 | BC009 | high | Purchase order totals reconcile | Contrat synthétique |
| REQ-FIN-01 | BC010 | high | Sales invoice totals reconcile | Contrat synthétique |
| REQ-UI-01 | BC011 | medium | Open Customers list | UI CRONUS réussie · 312994 |
| REQ-UI-02 | BC012 | medium | Open Vendors list | UI CRONUS réussie · 312994 |
| REQ-UI-03 | BC013 | high | Open Items list | UI CRONUS réussie · 312994 |
| REQ-UI-04 | BC014 | high | Open Sales Orders list | UI CRONUS réussie · 312994 |
| REQ-UI-05 | BC015 | medium | Open Purchase Orders list | UI CRONUS réussie · 312994 |
| REQ-LOG-01 | BC016 | high | Read salesShipments | Contrat synthétique |
| REQ-LOG-02 | BC017 | high | Read purchaseReceipts | Contrat synthétique |
| REQ-UI-06 | BC018 | medium | Customers - Find one exact match | UI CRONUS réussie · 312994 |
| REQ-UI-07 | BC019 | medium | Customers - Show an empty result | UI CRONUS réussie · 312994 |
| REQ-UI-08 | BC020 | medium | Customers - Clear a search filter | UI CRONUS réussie · 312994 |
| REQ-UI-09 | BC021 | medium | Vendors - Find one exact match | UI CRONUS réussie · 312994 |
| REQ-UI-10 | BC022 | medium | Vendors - Show an empty result | UI CRONUS réussie · 312994 |
| REQ-UI-11 | BC023 | medium | Vendors - Clear a search filter | UI CRONUS réussie · 312994 |
| REQ-UI-12 | BC024 | medium | Items - Find one exact match | UI CRONUS réussie · 312994 |
| REQ-UI-13 | BC028 | medium | Items - Show an empty result | UI CRONUS réussie · 312994 |
| REQ-UI-14 | BC026 | medium | Items - Clear a search filter | UI CRONUS réussie · 312994 |
| REQ-UI-15 | BC027 | high | Items - Verify inventory and unit price | UI CRONUS réussie · 312994 |
| REQ-UI-16 | BC028 | medium | Sales orders - Document identity | UI CRONUS · 312994 |
| REQ-UI-17 | BC029 | medium | Purchase orders - Document identity | UI CRONUS · 312994 |
| REQ-UI-18 | BC030 | medium | Posted sales invoices - Document identity | UI CRONUS · 312994 |
| REQ-UI-19 | BC031 | medium | Posted purchase invoices - Document identity | UI CRONUS · 312994 |
| REQ-UI-20 | BC032 | medium | Posted sales shipments - Document identity | UI CRONUS · 312994 |
| REQ-UI-21 | BC033 | medium | Posted purchase receipts - Document identity | UI CRONUS · 312994 |
| REQ-UI-22 | BC034 | medium | Sales orders - Search consistency | UI CRONUS · 312994 |
| REQ-UI-23 | BC035 | medium | Purchase orders - Search consistency | UI CRONUS · 312994 |
| REQ-UI-24 | BC036 | medium | Posted sales invoices - Search consistency | UI CRONUS · 312994 |
| REQ-UI-25 | BC037 | medium | Posted purchase invoices - Search consistency | UI CRONUS · 312994 |
| REQ-UI-26 | BC038 | medium | Posted sales shipments - Search consistency | UI CRONUS · 312994 |
| REQ-UI-27 | BC039 | medium | Posted purchase receipts - Search consistency | UI CRONUS · 312994 |
| REQ-UI-28 | BC040 | high | Sales orders - Dates and amounts | UI CRONUS · 312994 |
| REQ-UI-29 | BC041 | high | Purchase orders - Dates and amounts | UI CRONUS · 312994 |
| REQ-UI-30 | BC042 | high | Posted sales invoices - Dates and amounts | UI CRONUS · 312994 |
| REQ-UI-31 | BC043 | high | Posted purchase invoices - Dates and amounts | UI CRONUS · 312994 |
| REQ-UI-32 | BC044 | medium | Sales orders - Unknown document | UI CRONUS · 312994 |
| REQ-UI-33 | BC045 | medium | Purchase orders - Unknown document | UI CRONUS · 312994 |
| REQ-UI-34 | BC046 | medium | Posted sales invoices - Unknown document | UI CRONUS · 312994 |
| REQ-UI-35 | BC047 | medium | Posted purchase invoices - Unknown document | UI CRONUS · 312994 |
| REQ-UI-36 | BC048 | medium | Posted sales shipments - Unknown document | UI CRONUS · 312994 |
| REQ-UI-37 | BC049 | medium | Posted purchase receipts - Unknown document | UI CRONUS · 312994 |
| REQ-UI-38 | BC050 | medium | Sales orders - Last rendered record | UI CRONUS · 312994 |
| REQ-UI-39 | BC051 | medium | Purchase orders - Last rendered record | UI CRONUS · 312994 |
| REQ-UI-40 | BC052 | medium | Posted sales invoices - Last rendered record | UI CRONUS · 312994 |
| REQ-UI-41 | BC053 | medium | Posted purchase invoices - Last rendered record | UI CRONUS · 312994 |
| REQ-UI-42 | BC054 | medium | Posted sales shipments - Last rendered record | UI CRONUS · 312994 |
| REQ-UI-43 | BC055 | medium | Posted purchase receipts - Last rendered record | UI CRONUS · 312994 |
| REQ-UI-44 | BC056 | medium | Sales orders - Replace a search | UI CRONUS · 312994 |
| REQ-UI-45 | BC057 | medium | Purchase orders - Replace a search | UI CRONUS · 312994 |
| REQ-UI-46 | BC058 | medium | Posted sales invoices - Replace a search | UI CRONUS · 312994 |
| REQ-UI-47 | BC059 | medium | Posted purchase invoices - Replace a search | UI CRONUS · 312994 |
| REQ-UI-48 | BC060 | medium | Posted sales shipments - Replace a search | UI CRONUS · 312994 |
| REQ-UI-49 | BC061 | medium | Posted purchase receipts - Replace a search | UI CRONUS · 312994 |
| REQ-UI-50 | BC062 | high | Sales orders - Gross amount check | UI CRONUS · 312994 |
| REQ-UI-51 | BC063 | high | Purchase orders - Gross amount check | UI CRONUS · 312994 |
| REQ-UI-52 | BC064 | high | Posted sales invoices - Gross amount check | UI CRONUS · 312994 |
| REQ-UI-53 | BC065 | high | Posted purchase invoices - Gross amount check | UI CRONUS · 312994 |
| REQ-UI-54 | BC066 | high | Posted sales invoices - Open balance bounds | UI CRONUS · 312994 |
| REQ-UI-55 | BC067 | high | Posted purchase invoices - Open balance bounds | UI CRONUS · 312994 |
| REQ-UI-56 | BC068 | medium | Customers - Case insensitive lookup | UI CRONUS · 312994 |
| REQ-UI-57 | BC069 | medium | Vendors - Case insensitive lookup | UI CRONUS · 312994 |
| REQ-UI-58 | BC070 | medium | Items - Case insensitive lookup | UI CRONUS · 312994 |
| REQ-UI-59 | BC071 | medium | Items - Unit cost | UI CRONUS · 312994 |
| REQ-UI-60 | BC072 | medium | Items - Base unit and description | UI CRONUS · 312994 |

Les contrats utilisent exclusivement le serveur simulé local. C011 à C025 couvrent le framework. Les rapports par exécution détaillent les verdicts et les exigences observées.
