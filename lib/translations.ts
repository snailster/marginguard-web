export type Language = "EN" | "ES";
export type SpanishDialect = "es-MX" | "es-US" | "es-PR" | "es-CO" | "es-ES";

export interface DialectMeta {
  code: SpanishDialect;
  shortLabel: string;
  fullLabel: string;
  regionHint: string;
}

export const SPANISH_DIALECTS: DialectMeta[] = [
  {
    code: "es-MX",
    shortLabel: "México",
    fullLabel: "Español (México)",
    regionHint: "Mexican Spanish (natural North American construction & trade terminology)",
  },
  {
    code: "es-US",
    shortLabel: "EE.UU.",
    fullLabel: "Español (EE.UU.)",
    regionHint: "US Pan-American Spanish (clear everyday contractor and client terminology)",
  },
  {
    code: "es-PR",
    shortLabel: "Caribe",
    fullLabel: "Español (Caribe / PR / RD)",
    regionHint: "Caribbean Spanish (Puerto Rico, Dominican Republic, Cuba — natural phrasing)",
  },
  {
    code: "es-CO",
    shortLabel: "Colombia",
    fullLabel: "Español (Colombia)",
    regionHint: "Colombian Spanish (polite, clear Bogotá/Andean business phrasing)",
  },
  {
    code: "es-ES",
    shortLabel: "España",
    fullLabel: "Español (España)",
    regionHint: "Castilian Spanish from Spain (e.g., presupuesto, IVA, fontanería, trabajo adicional)",
  },
];

const baseEN = {
  stepIndicator: "Step {step} of 4",
  pricingDefaultsAria: "Account & Pricing Defaults",

  // Login / Contractor Profile Gate
  loginBadge: "CONTRACTOR ACCESS",
  loginTitle: "Sign in to MarginGuard",
  loginSub: "Enter your company and name to brand every Work Change Order and PDF.",
  companyNameLabel: "Company Name *",
  companyNamePlaceholder: "e.g., Apex Plumbing & Heating LLC",
  userNameLabel: "Your Name (User) *",
  userNamePlaceholder: "e.g., Greg Martinez",
  loginEmailLabel: "Company / Office Email (optional)",
  loginEmailPlaceholder: "billing@yourcompany.com",
  loginContinueBtn: "Continue to Jobsite",
  loginNote: "Saved on this device for instant access on site.",
  switchProfileBtn: "Switch User / Sign Out",

  // Step 1
  step1Title: "What changed on site?",
  step1Sub: "Hold the logo to speak, tap a quick preset, or type below.",
  speakBtn: "Hold to Speak Scope",
  listeningBtn: "Listening... Release to Stop",
  presetExtraLaborLabel: "Extra Labor",
  presetExtraLaborText: "Additional on-site labor required to complete scope modifications.",
  presetMaterialRunLabel: "Material Run",
  presetMaterialRunText: "Extra supply run and replacement materials required for job completion.",
  presetHiddenDamageLabel: "Hidden Damage",
  presetHiddenDamageText: "Uncovered concealed damage behind existing structure requiring remediation.",
  presetClientAddOnLabel: "Client Add-On",
  presetClientAddOnText: "Client-requested scope addition approved verbally on site.",
  scopeDetailsLabel: "Scope of Work Details",
  translateNowBtn: "Translate EN",
  charsLabel: "chars",
  clearScopeBtn: "Clear",
  scopePlaceholder: "Describe the extra work, materials, or site change...",
  nextStep1Btn: "Next: Site Photo",

  // Step 2
  step2Title: "Capture site evidence",
  step2Sub: "Take a quick photo of the issue or added work (optional).",
  uploadPhotoTitle: "Take or Upload Photo",
  uploadPhotoSub: "Opens camera on mobile devices",
  samplePhotoBtn: "Use Sample Jobsite Photo",
  retakePhotoBtn: "Remove & Retake Photo",
  siteEvidenceAlt: "Site evidence",
  nextStep2PhotoBtn: "Next: Price Change",
  nextStep2SkipBtn: "Skip Photo: Price Change",

  // Step 3
  step3Title: "Price the variation",
  step3Sub: "Includes {markup}% material markup & {tax}% tax automatically.",
  extraLaborLabel: "Extra Labor",
  hoursUnit: "hours",
  materialCostLabel: "Raw Material Cost",
  clientQuoteLabel: "Client Quote Total",
  silentMarkupBadge: "+${amount} silent margin",
  nextStep3Btn: "Review & Sign Off",

  // Step 4
  workOrderTitle: "Work Change Order",
  workOrderSub: "Client Authorization & Scope Approval",
  preparedByLabel: "Prepared by",
  dateLabel: "Date",
  refLabel: "Ref",
  scopeHeading: "Approved Scope of Work",
  editBtn: "Edit",
  cancelBtn: "Cancel",
  saveBtn: "Save",
  photoHeading: "Photographic Evidence",
  workEvidenceAlt: "Work evidence",
  subtotalLabel: "Subtotal",
  taxLabel: "Tax",
  totalLabel: "Total Due",
  clientNameLabel: "Client Name (optional)",
  clientNamePlaceholder: "e.g., Sarah Jenkins",
  emailLabel: "Recipient Emails (for instant PDF receipt)",
  emailPlaceholder: "client@example.com",
  addEmailBtn: "+ Add Email",
  additionalEmailPlaceholder: "additional@example.com",
  signHeading: "Client Signature",
  clearBtn: "Clear",
  signNotice:
    "By signing below, the client authorizes {company} to perform the additional work and approves the total amount listed above.",
  signPlaceholder: "Sign with finger or stylus here",
  backBtn: "Back",
  approveBtn: "Approve & Sign",
  approvingBtn: "Generating PDF...",
  signedDigitallyPdf: "Signed digitally via MarginGuard",

  // Confirmation
  confirmedTitle: "Change Order Approved",
  confirmedSub: "Signed & locked in",
  emailSentBadge: "PDF receipt emailed to all recipients",
  emailSkippedBadge: "Saved locally (ready to download PDF)",
  downloadPdfBtn: "Download Signed PDF",
  newVariationBtn: "Start New Change Order",

  // Settings Modal
  settingsTitle: "Account & Silent Pricing",
  settingsSub: "Company details appear on receipts; pricing stays hidden.",
  rateLabel: "Hourly ($)",
  markupLabel: "Markup (%)",
  taxPctLabel: "Tax (%)",
  dialectSettingLabel: "Spanish Dialect (Voice & Terms)",
  officeEmailLabel: "Office Copy Email",
  officeEmailPlaceholder: "billing@yourcompany.com",
  saveDefaultsBtn: "Save Settings",
};

const baseES = {
  stepIndicator: "Paso {step} de 4",
  pricingDefaultsAria: "Cuenta y Ajustes de Precios",

  // Login / Contractor Profile Gate
  loginBadge: "ACCESO CONTRATISTA",
  loginTitle: "Iniciar sesión en MarginGuard",
  loginSub: "Ingrese su empresa y su nombre para personalizar cada Orden de Cambio y PDF.",
  companyNameLabel: "Nombre de la Empresa *",
  companyNamePlaceholder: "ej., Plomería y Servicios Apex LLC",
  userNameLabel: "Su Nombre (Usuario) *",
  userNamePlaceholder: "ej., Greg Martínez",
  loginEmailLabel: "Correo de la Empresa / Oficina (opcional)",
  loginEmailPlaceholder: "facturacion@suempresa.com",
  loginContinueBtn: "Entrar a la Obra",
  loginNote: "Se guarda en este dispositivo para acceso rápido en obra.",
  switchProfileBtn: "Cambiar Usuario / Cerrar Sesión",

  // Step 1
  step1Title: "¿Qué cambió en la obra?",
  step1Sub: "Mantenga presionado el logo para dictar, toque una opción o escriba abajo.",
  speakBtn: "Mantenga para Dictar Alcance",
  listeningBtn: "Escuchando... Suelte para Parar",
  presetExtraLaborLabel: "Mano de Obra Extra",
  presetExtraLaborText: "Mano de obra adicional en sitio requerida para completar las modificaciones.",
  presetMaterialRunLabel: "Compra de Material",
  presetMaterialRunText: "Viaje adicional de suministros y materiales de reemplazo necesarios para terminar.",
  presetHiddenDamageLabel: "Daño Oculto",
  presetHiddenDamageText: "Daño oculto descubierto detrás de la estructura existente que requiere reparación.",
  presetClientAddOnLabel: "Extra del Cliente",
  presetClientAddOnText: "Trabajo adicional solicitado por el cliente y aprobado verbalmente en sitio.",
  scopeDetailsLabel: "Detalles del Alcance del Trabajo",
  translateNowBtn: "Traducir ES",
  charsLabel: "caract.",
  clearScopeBtn: "Borrar",
  scopePlaceholder: "Describa el trabajo extra, materiales o cambio en la obra...",
  nextStep1Btn: "Siguiente: Foto de Obra",

  // Step 2
  step2Title: "Capturar evidencia en obra",
  step2Sub: "Tome una foto rápida del problema o trabajo adicional (opcional).",
  uploadPhotoTitle: "Tomar o Subir Foto",
  uploadPhotoSub: "Abre la cámara en dispositivos móviles",
  samplePhotoBtn: "Usar Foto de Ejemplo",
  retakePhotoBtn: "Eliminar y Tomar Otra Foto",
  siteEvidenceAlt: "Evidencia en obra",
  nextStep2PhotoBtn: "Siguiente: Cotizar Cambio",
  nextStep2SkipBtn: "Omitir Foto: Cotizar Cambio",

  // Step 3
  step3Title: "Cotizar la variación",
  step3Sub: "Incluye {markup}% de margen en materiales y {tax}% de impuesto automáticamente.",
  extraLaborLabel: "Mano de Obra Extra",
  hoursUnit: "horas",
  materialCostLabel: "Costo Neto de Materiales",
  clientQuoteLabel: "Total Cotizado al Cliente",
  silentMarkupBadge: "+${amount} margen oculto",
  nextStep3Btn: "Revisar y Firmar",

  // Step 4
  workOrderTitle: "Orden de Cambio de Trabajo",
  workOrderSub: "Autorización del Cliente y Aprobación de Alcance",
  preparedByLabel: "Preparado por",
  dateLabel: "Fecha",
  refLabel: "Ref",
  scopeHeading: "Alcance de Trabajo Aprobado",
  editBtn: "Editar",
  cancelBtn: "Cancelar",
  saveBtn: "Guardar",
  photoHeading: "Evidencia Fotográfica",
  workEvidenceAlt: "Evidencia del trabajo",
  subtotalLabel: "Subtotal",
  taxLabel: "Impuesto",
  totalLabel: "Total a Pagar",
  clientNameLabel: "Nombre del Cliente (opcional)",
  clientNamePlaceholder: "ej., María González",
  emailLabel: "Correos de Destinatarios (para recibo PDF al instante)",
  emailPlaceholder: "cliente@ejemplo.com",
  addEmailBtn: "+ Agregar Correo",
  additionalEmailPlaceholder: "adicional@ejemplo.com",
  signHeading: "Firma del Cliente",
  clearBtn: "Borrar",
  signNotice:
    "Al firmar abajo, el cliente autoriza a {company} a realizar el trabajo adicional y aprueba el monto total detallado arriba.",
  signPlaceholder: "Firme aquí con el dedo o lápiz táctil",
  backBtn: "Atrás",
  approveBtn: "Aprobar y Firmar",
  approvingBtn: "Generando PDF...",
  signedDigitallyPdf: "Firmado digitalmente con MarginGuard",

  // Confirmation
  confirmedTitle: "Orden de Cambio Aprobada",
  confirmedSub: "Firmada y registrada",
  emailSentBadge: "Recibo PDF enviado a todos los destinatarios",
  emailSkippedBadge: "Guardado localmente (listo para descargar PDF)",
  downloadPdfBtn: "Descargar PDF Firmado",
  newVariationBtn: "Nueva Orden de Cambio",

  // Settings Modal
  settingsTitle: "Cuenta y Ajustes Ocultos",
  settingsSub: "La empresa aparece en recibos; los márgenes permanecen ocultos.",
  rateLabel: "Tarifa/Hr ($)",
  markupLabel: "Margen (%)",
  taxPctLabel: "Impuesto (%)",
  dialectSettingLabel: "Dialecto de Español (Voz y Términos)",
  officeEmailLabel: "Correo de Copia a Oficina",
  officeEmailPlaceholder: "facturacion@suempresa.com",
  saveDefaultsBtn: "Guardar Ajustes",
};

export const dialectTranslations: Record<SpanishDialect, typeof baseES> = {
  "es-MX": {
    ...baseES,
    presetMaterialRunLabel: "Vuelta por Material",
    presetMaterialRunText: "Vuelta adicional por material y refacciones necesarias para terminar el trabajo.",
    presetClientAddOnLabel: "Adicional del Cliente",
    presetClientAddOnText: "Trabajo adicional solicitado por el cliente y aprobado de palabra en la obra.",
    translateNowBtn: "Traducir MX",
  },
  "es-US": {
    ...baseES,
    translateNowBtn: "Traducir ES",
  },
  "es-PR": {
    ...baseES,
    step1Title: "¿Qué cambió en el proyecto?",
    presetMaterialRunLabel: "Compra de Materiales",
    presetMaterialRunText: "Viaje adicional para buscar materiales y piezas necesarias para completar el trabajo.",
    presetClientAddOnLabel: "Adicional del Cliente",
    presetClientAddOnText: "Trabajo adicional pedido por el cliente y aprobado verbalmente en el sitio.",
    translateNowBtn: "Traducir PR",
  },
  "es-CO": {
    ...baseES,
    presetMaterialRunLabel: "Compra de Insumos",
    presetMaterialRunText: "Compra adicional de insumos y materiales de reposición necesarios para finalizar la obra.",
    presetClientAddOnLabel: "Adicional del Cliente",
    presetClientAddOnText: "Alcance adicional solicitado por el cliente y aprobado verbalmente en obra.",
    translateNowBtn: "Traducir CO",
  },
  "es-ES": {
    ...baseES,
    step1Title: "¿Qué ha cambiado en la obra?",
    step1Sub: "Mantenga pulsado el logo para dictar, toque una opción o escriba abajo.",
    speakBtn: "Mantenga Pulsado para Dictar",
    listeningBtn: "Escuchando... Suelte para Parar",
    presetMaterialRunLabel: "Compra de Material",
    presetMaterialRunText: "Desplazamiento adicional para suministro y materiales de sustitución necesarios.",
    presetClientAddOnLabel: "Extra del Cliente",
    presetClientAddOnText: "Ampliación de trabajo solicitada por el cliente y aprobada verbalmente en obra.",
    translateNowBtn: "Traducir ES",
    step3Title: "Presupuestar la modificación",
    step3Sub: "Incluye {markup}% de margen en materiales y {tax}% de IVA automáticamente.",
    nextStep2PhotoBtn: "Siguiente: Presupuestar",
    nextStep2SkipBtn: "Omitir Foto: Presupuestar",
    clientQuoteLabel: "Total Presupuestado al Cliente",
    taxLabel: "IVA / Impuesto",
    taxPctLabel: "IVA (%)",
  },
};

export function getTranslations(lang: Language, dialect: SpanishDialect = "es-MX") {
  if (lang === "EN") return baseEN;
  return dialectTranslations[dialect] || baseES;
}

export const translations = {
  EN: baseEN,
  ES: baseES,
} as const;
