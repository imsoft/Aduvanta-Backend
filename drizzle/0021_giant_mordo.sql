CREATE TYPE "public"."immex_movement_type" AS ENUM('IMPORT_TEMP', 'EXPORT_VIRTUAL', 'DEFINITIVE_EXPORT', 'RETURN', 'DEFINITIVE_CHANGE', 'SCRAP', 'ADJUSTMENT');--> statement-breakpoint
CREATE TYPE "public"."nom_application" AS ENUM('IMPORT', 'EXPORT', 'BOTH');--> statement-breakpoint
CREATE TYPE "public"."sat_blacklist_type" AS ENUM('ARTICLE_69B', 'DEFINITIVE_69B', 'FAVORABLE_69B', 'PRESUMED_EDOS', 'DEFINITIVE_EDOS', 'ARTICLE_69', 'CANCELED_SEAL', 'RESTRICTED_SEAL');--> statement-breakpoint
CREATE TABLE "immex_inventory_movements" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"program_id" text NOT NULL,
	"movement_type" "immex_movement_type" NOT NULL,
	"tariff_fraction" text NOT NULL,
	"description" text NOT NULL,
	"quantity" numeric(18, 4) NOT NULL,
	"unit_of_measure" text NOT NULL,
	"value_usd" numeric(18, 2),
	"exchange_rate" numeric(18, 6),
	"pedimento_number" text,
	"pedimento_date" date,
	"related_movement_id" text,
	"notes" text,
	"created_by_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "nom_fraction_links" (
	"id" text PRIMARY KEY NOT NULL,
	"nom_id" text NOT NULL,
	"fraction_id" text NOT NULL,
	"conditions" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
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
);
--> statement-breakpoint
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
);
--> statement-breakpoint
ALTER TABLE "immex_inventory_movements" ADD CONSTRAINT "immex_inventory_movements_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "immex_inventory_movements" ADD CONSTRAINT "immex_inventory_movements_program_id_immex_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."immex_programs"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nom_fraction_links" ADD CONSTRAINT "nom_fraction_links_nom_id_noms_id_fk" FOREIGN KEY ("nom_id") REFERENCES "public"."noms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nom_fraction_links" ADD CONSTRAINT "nom_fraction_links_fraction_id_tariff_fractions_id_fk" FOREIGN KEY ("fraction_id") REFERENCES "public"."tariff_fractions"("id") ON DELETE cascade ON UPDATE no action;