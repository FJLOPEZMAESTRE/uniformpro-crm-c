# UniformPro CRM

Sistema de gestión comercial B2B y cotizador técnico para empresas de confección, uniformes corporativos y dotación industrial.

## Funcionalidades principales

- **Embudo comercial Kanban (7 etapas):** Seguimiento de oportunidades desde la solicitud inicial hasta aprobación de arte/tallas y pase a producción, con registro obligatorio de motivo en negocios perdidos.
- **Cotizador por volumen y curva de tallas (`XS`–`3XL`):**
  - Escalas automáticas de descuento según cantidad total de piezas (`12–49 uds: -8%`, `50–199 uds: -15%`, `200+ uds: -22%`).
  - Cálculo de recargo (`+15%`) para tallas especiales (`2XL` y `3XL`).
  - Costos unitarios de personalización (bordado, serigrafía, cintas reflectivas) y resumen formateado para enviar por WhatsApp.
- **Directorio de clientes y alertas de renovación:** Control de cuentas corporativas y alertas automáticas cuando faltan 45 días o menos para cumplir el ciclo de dotación (trimestral, semestral o anual).
- **Persistencia local o en la nube:** Funciona de inmediato usando `localStorage` del navegador y soporta conexión a PostgreSQL mediante Supabase.

## Stack técnico

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (`@supabase/supabase-js`)
- Lucide React

## Instalación y ejecución local

```bash
npm install
npm run dev
```

La aplicación quedará disponible en `http://localhost:3000`.

## Configuración de base de datos (Opcional)

Si deseas persistir los datos en PostgreSQL en lugar del almacenamiento local del navegador:

1. Crea un proyecto en Supabase y ejecuta el script `supabase/schema.sql` en el editor SQL.
2. Copia `.env.example` a `.env.local` y completa las credenciales:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-instancia.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-publica
```

## Estructura del proyecto

```text
├── .github/workflows/ci.yml   # Validación de lint, tipos y build
├── supabase/schema.sql        # Esquema relacional PostgreSQL
└── src/
    ├── app/                   # Rutas y layout principal (Next.js)
    ├── components/            # Tablero Kanban, cotizador, modal y directorio
    ├── data/                  # Catálogo base y datos iniciales
    ├── lib/                   # Cliente Supabase
    └── types/                 # Definiciones TypeScript
```

## Licencia

Distribuido bajo licencia MIT. Consulta `LICENSE` para más información.
