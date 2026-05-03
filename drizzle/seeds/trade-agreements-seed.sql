-- =============================================================================
-- Trade Agreements Seed — TLCs vigentes de México (excluye T-MEC, ya en tmec-seed.sql)
-- Source: SE / DOF — Tratados de libre comercio vigentes al 2026
-- Idempotent: ON CONFLICT (code) DO NOTHING
-- =============================================================================

BEGIN;

INSERT INTO trade_agreements (id, code, name, partner_countries, effective_date, notes)
VALUES
  -- Unión Europea
  (gen_random_uuid(), 'TLCUEM',
   'Tratado de Libre Comercio México - Unión Europea (TLCUEM modernizado)',
   'Alemania, Austria, Bélgica, Bulgaria, Chipre, Croacia, Dinamarca, Eslovaquia, Eslovenia, España, Estonia, Finlandia, Francia, Grecia, Hungría, Irlanda, Italia, Letonia, Lituania, Luxemburgo, Malta, Países Bajos, Polonia, Portugal, República Checa, Rumania, Suecia',
   '2000-10-01',
   'TLCUEM original vigente desde 2000. Versión modernizada negociada, en proceso de ratificación al 2026.'),

  -- EFTA
  (gen_random_uuid(), 'TLCAELC',
   'Tratado de Libre Comercio México - AELC (EFTA)',
   'Suiza, Noruega, Islandia, Liechtenstein',
   '2001-07-01',
   'Acuerdo de Libre Comercio con los países de la Asociación Europea de Libre Comercio.'),

  -- Japón
  (gen_random_uuid(), 'AAE-JAP',
   'Acuerdo de Asociación Económica México - Japón',
   'Japón',
   '2005-04-01',
   'Cubre mercancías, servicios e inversión.'),

  -- Israel
  (gen_random_uuid(), 'TLC-ISR',
   'Tratado de Libre Comercio México - Israel',
   'Israel',
   '2000-07-01',
   NULL),

  -- Chile
  (gen_random_uuid(), 'ACE-41',
   'Acuerdo de Complementación Económica México - Chile (ACE-41)',
   'Chile',
   '1992-01-01',
   'También conocido como TLC México-Chile. Suscrito en el marco de ALADI.'),

  -- Bolivia
  (gen_random_uuid(), 'ACE-31',
   'Acuerdo de Complementación Económica México - Bolivia (ACE-31)',
   'Bolivia',
   '1995-01-01',
   NULL),

  -- Costa Rica
  (gen_random_uuid(), 'TLCCA-CR',
   'Tratado de Libre Comercio México - Costa Rica',
   'Costa Rica',
   '1995-01-01',
   NULL),

  -- Nicaragua
  (gen_random_uuid(), 'TLC-NIC',
   'Tratado de Libre Comercio México - Nicaragua',
   'Nicaragua',
   '1998-07-01',
   NULL),

  -- Guatemala, El Salvador, Honduras (TLC del Triángulo del Norte)
  (gen_random_uuid(), 'TLC-TN',
   'Tratado de Libre Comercio México - Triángulo del Norte',
   'Guatemala, El Salvador, Honduras',
   '2001-03-15',
   'El TLC con Guatemala y Honduras entró en vigor el 15-mar-2001; con El Salvador el 15-mar-2001.'),

  -- Uruguay
  (gen_random_uuid(), 'ACE-60',
   'Acuerdo de Complementación Económica México - Uruguay (ACE-60)',
   'Uruguay',
   '2004-07-15',
   NULL),

  -- Perú
  (gen_random_uuid(), 'AAP-M8',
   'Acuerdo de Integración Comercial México - Perú',
   'Perú',
   '2012-02-01',
   'Suscrito en el marco de ALADI. Anteriormente ACE-8.'),

  -- Colombia
  (gen_random_uuid(), 'TLC-COL',
   'Tratado de Libre Comercio México - Colombia',
   'Colombia',
   '1995-01-01',
   'Anteriormente denominado G-3 con Colombia y Venezuela. Venezuela se retiró en 2006.'),

  -- Panamá
  (gen_random_uuid(), 'TLC-PAN',
   'Tratado de Libre Comercio México - Panamá',
   'Panamá',
   '2015-07-01',
   NULL),

  -- Ecuador
  (gen_random_uuid(), 'ACE-29',
   'Acuerdo de Alcance Parcial México - Ecuador (AAP-29)',
   'Ecuador',
   '1994-01-01',
   'Acuerdo de alcance parcial en el marco de ALADI.'),

  -- Cuba
  (gen_random_uuid(), 'AAP-CUB',
   'Acuerdo de Alcance Parcial México - Cuba',
   'Cuba',
   '1991-01-01',
   NULL),

  -- CPTPP (antes TPP)
  (gen_random_uuid(), 'CPTPP',
   'Tratado Integral y Progresista de Asociación Transpacífico (CPTPP)',
   'Australia, Brunéi, Canadá, Chile, Japón, Malasia, Nueva Zelanda, Perú, Singapur, Vietnam',
   '2018-12-30',
   'México ratificó el CPTPP. Algunos países aún pendientes de ratificación.'),

  -- ALADI (marco general)
  (gen_random_uuid(), 'ALADI',
   'Asociación Latinoamericana de Integración (ALADI)',
   'Argentina, Bolivia, Brasil, Chile, Colombia, Cuba, Ecuador, Panamá, Paraguay, Perú, Uruguay, Venezuela',
   '1981-03-18',
   'Marco general de integración regional. Base de varios ACEs bilaterales.')

ON CONFLICT (code) DO NOTHING;

COMMIT;
