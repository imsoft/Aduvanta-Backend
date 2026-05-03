-- =============================================================================
-- Migration 0020: SAT Blacklists + NOMs
-- =============================================================================

CREATE TYPE "public"."sat_blacklist_type" AS ENUM(
  'ARTICLE_69B',
  'DEFINITIVE_69B',
  'FAVORABLE_69B',
  'PRESUMED_EDOS',
  'DEFINITIVE_EDOS',
  'ARTICLE_69',
  'CANCELED_SEAL',
  'RESTRICTED_SEAL'
);--> statement-breakpoint

CREATE TYPE "public"."nom_application" AS ENUM('IMPORT', 'EXPORT', 'BOTH');--> statement-breakpoint

CREATE TABLE "sat_blacklist_entries" (
  "id" text PRIMARY KEY NOT NULL,
  "tax_id" text NOT NULL,
  "taxpayer_name" text,
  "list_type" "sat_blacklist_type" NOT NULL,
  "publication_date" date,
  "definitivo_date" date,
  "notes" text,
  "source_url" text,
  "imported_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX "idx_sat_blacklist_tax_id" ON "sat_blacklist_entries" ("tax_id");--> statement-breakpoint
CREATE INDEX "idx_sat_blacklist_type" ON "sat_blacklist_entries" ("list_type");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_sat_blacklist_taxid_type" ON "sat_blacklist_entries" ("tax_id", "list_type");--> statement-breakpoint

CREATE TABLE "noms" (
  "id" text PRIMARY KEY NOT NULL,
  "nom_key" text NOT NULL,
  "title" text NOT NULL,
  "issuing_authority" text NOT NULL,
  "application" "nom_application" NOT NULL,
  "publication_date" date,
  "effective_date" date,
  "status" text DEFAULT 'ACTIVE' NOT NULL,
  "notes" text,
  "doi_url" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "noms_nom_key_unique" UNIQUE("nom_key")
);--> statement-breakpoint

CREATE INDEX "idx_noms_status" ON "noms" ("status");--> statement-breakpoint
CREATE INDEX "idx_noms_application" ON "noms" ("application");--> statement-breakpoint

CREATE TABLE "nom_fraction_links" (
  "id" text PRIMARY KEY NOT NULL,
  "nom_id" text NOT NULL,
  "fraction_id" text NOT NULL,
  "conditions" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX "idx_nom_links_nom" ON "nom_fraction_links" ("nom_id");--> statement-breakpoint
CREATE INDEX "idx_nom_links_fraction" ON "nom_fraction_links" ("fraction_id");--> statement-breakpoint

ALTER TABLE "nom_fraction_links"
  ADD CONSTRAINT "nom_fraction_links_nom_id_noms_id_fk"
  FOREIGN KEY ("nom_id") REFERENCES "public"."noms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint

ALTER TABLE "nom_fraction_links"
  ADD CONSTRAINT "nom_fraction_links_fraction_id_tariff_fractions_id_fk"
  FOREIGN KEY ("fraction_id") REFERENCES "public"."tariff_fractions"("id") ON DELETE cascade ON UPDATE no action;
