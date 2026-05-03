-- =============================================================================
-- NOMs Seed — Normas Oficiales Mexicanas relevantes para comercio exterior
-- Source: SE, COFEPRIS, SENER, SEMARNAT, SCT — DOF vigentes al 2026
-- Idempotent: ON CONFLICT (nom_key) DO NOTHING
-- Note: nom_fraction_links se cargan por separado cuando se tenga la
--       correlación fracción-NOM validada (proceso manual o via VUCEM).
-- =============================================================================

BEGIN;

INSERT INTO noms (id, nom_key, title, issuing_authority, application, publication_date, effective_date, status, notes)
VALUES

  -- =========================================================================
  -- SCFI — Secretaría de Economía (antes SECOFI)
  -- =========================================================================

  (gen_random_uuid(), 'NOM-001-SCFI-1993',
   'Instrumentos de medición — Medidores de energía eléctrica activa',
   'SCFI', 'IMPORT', '1993-10-13', '1994-04-13', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-003-SCFI-2014',
   'Productos eléctricos — Especificaciones de seguridad y métodos de prueba',
   'SCFI', 'IMPORT', '2014-10-28', '2015-04-28', 'ACTIVE',
   'Aplica a aparatos electrodomésticos y similares.'),

  (gen_random_uuid(), 'NOM-004-SCFI-2006',
   'Información comercial — Etiquetado de productos textiles y de confección',
   'SCFI', 'BOTH', '2006-05-02', '2006-11-02', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-015-SCFI-2007',
   'Información comercial — Etiquetado de cueros, pieles y sus sucedáneos',
   'SCFI', 'BOTH', '2007-06-07', '2007-12-07', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-020-SCFI-1997',
   'Productos de perfumería y belleza — Etiquetado',
   'SCFI', 'IMPORT', '1997-01-08', '1997-07-08', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-024-SCFI-2013',
   'Información comercial para empaques, envases, embalajes y etiquetas de productos de tecnología',
   'SCFI', 'IMPORT', '2013-12-27', '2014-06-27', 'ACTIVE',
   'Aplica a computadoras, celulares, tabletas y periféricos.'),

  (gen_random_uuid(), 'NOM-025-SCFI-2013',
   'Prácticas comerciales — Elementos normativos del etiquetado para calzado',
   'SCFI', 'BOTH', '2014-01-10', '2014-07-10', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-050-SCFI-2004',
   'Información comercial — Disposiciones generales para productos',
   'SCFI', 'IMPORT', '2004-06-01', '2004-12-01', 'ACTIVE',
   'NOM general de etiquetado. Aplica a gran variedad de productos.'),

  (gen_random_uuid(), 'NOM-051-SCFI/SSA1-2010',
   'Especificaciones generales de etiquetado para alimentos y bebidas no alcohólicas preenvasados',
   'SCFI', 'IMPORT', '2010-04-05', '2010-10-05', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-086-SCFI-1994',
   'Instrumentos de medición — Gasolineras',
   'SCFI', 'IMPORT', '1994-12-26', '1995-06-26', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-117-SCFI-2016',
   'Instrumentos de medición — Básculas para uso personal',
   'SCFI', 'IMPORT', '2016-08-16', '2017-02-16', 'ACTIVE', NULL),

  -- =========================================================================
  -- SSA / COFEPRIS — Salud
  -- =========================================================================

  (gen_random_uuid(), 'NOM-008-SSA3-2010',
   'Para la atención del paciente crítico — No aplica a importación directa',
   'SSA', 'IMPORT', '2011-03-10', '2011-09-10', 'ACTIVE',
   'Dispositivos médicos de uso en UCI.'),

  (gen_random_uuid(), 'NOM-059-SSA1-2015',
   'Buenas Prácticas de Fabricación de medicamentos',
   'SSA', 'IMPORT', '2015-09-23', '2016-03-23', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-072-SSA1-2012',
   'Etiquetado de medicamentos y remedios herbolarios',
   'SSA', 'IMPORT', '2012-09-07', '2013-03-07', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-137-SSA1-2008',
   'Etiquetado de productos cosméticos',
   'SSA', 'IMPORT', '2008-09-17', '2009-03-17', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-173-SSA1-1998',
   'Para la atención integral de personas con discapacidad',
   'SSA', 'IMPORT', '1998-12-30', '1999-06-30', 'ACTIVE', NULL),

  -- =========================================================================
  -- SENER — Energía
  -- =========================================================================

  (gen_random_uuid(), 'NOM-001-SEDE-2012',
   'Instalaciones eléctricas — Requisitos',
   'SENER', 'IMPORT', '2012-04-29', '2013-10-29', 'ACTIVE',
   'Aplica a materiales y equipos eléctricos.'),

  (gen_random_uuid(), 'NOM-003-ENER-2011',
   'Eficiencia energética de acondicionadores de aire tipo central, paquete o dividido',
   'SENER', 'IMPORT', '2011-10-19', '2012-04-19', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-005-ENER-2010',
   'Eficiencia energética de lavadoras de ropa',
   'SENER', 'IMPORT', '2010-11-30', '2011-05-30', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-010-ENER-2004',
   'Eficiencia energética de motores de corriente alterna',
   'SENER', 'IMPORT', '2004-09-17', '2005-03-17', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-011-ENER-2006',
   'Eficiencia energética en acondicionadores de aire tipo cuarto',
   'SENER', 'IMPORT', '2006-03-17', '2006-09-17', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-023-ENER-2010',
   'Eficiencia energética de refrigeradores y congeladores',
   'SENER', 'IMPORT', '2010-11-22', '2011-05-22', 'ACTIVE', NULL),

  -- =========================================================================
  -- SEMARNAT — Medio Ambiente
  -- =========================================================================

  (gen_random_uuid(), 'NOM-052-SEMARNAT-2005',
   'Características, procedimiento de identificación, clasificación y listados de residuos peligrosos',
   'SEMARNAT', 'BOTH', '2006-06-23', '2006-12-23', 'ACTIVE',
   'Aplica a importación/exportación de residuos peligrosos.'),

  (gen_random_uuid(), 'NOM-138-SEMARNAT/SS-2003',
   'Límites máximos permisibles de hidrocarburos en suelos',
   'SEMARNAT', 'IMPORT', '2005-05-24', '2005-11-24', 'ACTIVE', NULL),

  -- =========================================================================
  -- SCT — Comunicaciones y Transportes
  -- =========================================================================

  (gen_random_uuid(), 'NOM-012-SCT-2-2017',
   'Sobre el peso y dimensiones máximas con los que pueden circular los vehículos de autotransporte',
   'SCT', 'IMPORT', '2017-05-26', '2017-11-26', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-068-SCT-2-2014',
   'Transporte terrestre — Servicio de autotransporte federal de carga y turismo',
   'SCT', 'IMPORT', '2014-02-17', '2014-08-17', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-086-SCT2-SCFI-2011',
   'Casco para motociclistas',
   'SCT', 'IMPORT', '2011-12-08', '2012-06-08', 'ACTIVE', NULL),

  -- =========================================================================
  -- SE — Secretaría de Economía (regulación industrial)
  -- =========================================================================

  (gen_random_uuid(), 'NOM-008-SE-2013',
   'Sistema General de Unidades de Medida',
   'SE', 'BOTH', '2013-11-19', '2014-05-19', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-070-SCFI-2016',
   'Bebidas alcohólicas — Mezcal — Especificaciones',
   'SE', 'EXPORT', '2016-11-23', '2017-05-23', 'ACTIVE',
   'Denominación de origen Mezcal. Aplica principalmente a exportación.'),

  (gen_random_uuid(), 'NOM-006-SCFI-2012',
   'Bebidas alcohólicas — Tequila — Especificaciones',
   'SE', 'EXPORT', '2012-12-13', '2013-06-13', 'ACTIVE',
   'Denominación de origen Tequila.'),

  -- =========================================================================
  -- SAGARPA / SENASICA — Agropecuario
  -- =========================================================================

  (gen_random_uuid(), 'NOM-033-SAG/ZOO-2014',
   'Métodos para dar muerte a los animales domésticos y silvestres',
   'SAGARPA', 'IMPORT', '2014-08-26', '2015-02-26', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-194-SSA1-2004',
   'Productos y servicios — Especificaciones sanitarias en los establecimientos dedicados al sacrificio y faenado de animales',
   'SSA', 'IMPORT', '2004-10-22', '2005-04-22', 'ACTIVE', NULL),

  -- =========================================================================
  -- SEDENA / SEGOB — Explosivos y armas
  -- =========================================================================

  (gen_random_uuid(), 'NOM-108-SCFI-2007',
   'Seguridad — Juguetes — Requisitos de seguridad y métodos de prueba',
   'SCFI', 'IMPORT', '2007-08-23', '2008-02-23', 'ACTIVE', NULL),

  -- =========================================================================
  -- ANCE / NMX aplicadas a comercio exterior
  -- =========================================================================

  (gen_random_uuid(), 'NOM-019-SCFI-1998',
   'Dispositivos de seguridad para equipos que utilizan gas L.P.',
   'SCFI', 'IMPORT', '1998-11-06', '1999-05-06', 'ACTIVE', NULL),

  (gen_random_uuid(), 'NOM-016-CRE-2016',
   'Especificaciones de calidad de los petrolíferos',
   'SENER', 'IMPORT', '2016-12-29', '2017-01-01', 'ACTIVE', NULL)

ON CONFLICT (nom_key) DO NOTHING;

COMMIT;
