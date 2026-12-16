CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS empresas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tax_id VARCHAR(30) UNIQUE NOT NULL,
    razon_social VARCHAR(180) NOT NULL,
    sector VARCHAR(80) NOT NULL,
    direccion_fiscal TEXT,
    condicion_pago VARCHAR(80) DEFAULT '50% Anticipo / 50% Entrega',
    ciclo_dotacion VARCHAR(40) DEFAULT 'Semestral',
    empleados_aprox INTEGER DEFAULT 0,
    ejecutivo_id VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contactos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    nombre VARCHAR(120) NOT NULL,
    cargo VARCHAR(100),
    telefono_whatsapp VARCHAR(40),
    email VARCHAR(140),
    es_decisor BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS oportunidades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo VARCHAR(30) UNIQUE NOT NULL,
    empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    contacto_id UUID REFERENCES contactos(id) ON DELETE SET NULL,
    linea_producto VARCHAR(80) NOT NULL,
    etapa VARCHAR(60) NOT NULL DEFAULT '1. Solicitud / Lead',
    fecha_cierre_est DATE,
    fecha_entrega_ultima DATE,
    moneda VARCHAR(10) DEFAULT 'USD',
    monto_estimado NUMERIC(12, 2) DEFAULT 0,
    probabilidad INTEGER DEFAULT 10,
    requiere_muestra BOOLEAN DEFAULT FALSE,
    estado_muestra VARCHAR(40) DEFAULT 'No aplica',
    motivo_perdida VARCHAR(120),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cotizaciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    oportunidad_id UUID NOT NULL REFERENCES oportunidades(id) ON DELETE CASCADE,
    correlativo VARCHAR(30) UNIQUE NOT NULL,
    tasa_cambio NUMERIC(12, 4) NOT NULL DEFAULT 1.0000,
    subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
    iva NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total NUMERIC(12, 2) NOT NULL DEFAULT 0,
    validez_dias INTEGER DEFAULT 15,
    estado VARCHAR(40) DEFAULT 'Enviada',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cotizacion_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cotizacion_id UUID NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE,
    producto_nombre VARCHAR(160) NOT NULL,
    linea VARCHAR(80),
    tela VARCHAR(100),
    color VARCHAR(60),
    detalle_personalizacion TEXT,
    costo_personalizacion_unit NUMERIC(10, 2) DEFAULT 0,
    cantidad_total INTEGER NOT NULL DEFAULT 0,
    precio_unitario NUMERIC(10, 2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS curva_tallas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID NOT NULL REFERENCES cotizacion_items(id) ON DELETE CASCADE,
    xs INTEGER NOT NULL DEFAULT 0,
    s INTEGER NOT NULL DEFAULT 0,
    m INTEGER NOT NULL DEFAULT 0,
    l INTEGER NOT NULL DEFAULT 0,
    xl INTEGER NOT NULL DEFAULT 0,
    xxl INTEGER NOT NULL DEFAULT 0,
    xxxl INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS artes_aprobacion (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    oportunidad_id UUID NOT NULL REFERENCES oportunidades(id) ON DELETE CASCADE,
    archivo_mockup_url TEXT,
    tecnica VARCHAR(80),
    ubicacion VARCHAR(120),
    aprobado_cliente BOOLEAN DEFAULT FALSE,
    fecha_aprobacion TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS actividades_seguimiento (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    oportunidad_id UUID NOT NULL REFERENCES oportunidades(id) ON DELETE CASCADE,
    tipo VARCHAR(40) NOT NULL,
    resumen TEXT NOT NULL,
    proxima_accion TEXT,
    fecha_proxima DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_oportunidades_etapa ON oportunidades(etapa);
CREATE INDEX IF NOT EXISTS idx_oportunidades_empresa ON oportunidades(empresa_id);
CREATE INDEX IF NOT EXISTS idx_cotizacion_items_cot ON cotizacion_items(cotizacion_id);
