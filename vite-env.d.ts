interface ImportMetaEnv {
  readonly VITE_DOCTOR_API_URL: string;
  readonly VITE_APPOINTMENT_API_URL: string;
  readonly VITE_BILLING_API_URL: string;
  readonly VITE_PHARMACY_API_URL: string;
  readonly VITE_LAB_API_URL: string;
  readonly VITE_AUTH_API_URL: string;
  // Add any other env variables you have
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}