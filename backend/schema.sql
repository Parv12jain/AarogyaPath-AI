CREATE TABLE IF NOT EXISTS hospitals (
 hospital_id integer PRIMARY KEY, name text NOT NULL, city text NOT NULL,
 category text NOT NULL CHECK(category IN ('government','private','trust')),
 latitude double precision NOT NULL, longitude double precision NOT NULL,
 specialties text NOT NULL, source_type text NOT NULL
);
CREATE TABLE IF NOT EXISTS treatments (
 treatment_id integer PRIMARY KEY, name text UNIQUE NOT NULL, specialty text NOT NULL,
 base_cost integer NOT NULL CHECK(base_cost>=0), stay_days integer NOT NULL CHECK(stay_days>=0), source_type text NOT NULL
);
CREATE TABLE IF NOT EXISTS diagnostics (
 diagnostic_id integer PRIMARY KEY, name text UNIQUE NOT NULL, reference_cost integer NOT NULL CHECK(reference_cost>=0), source_type text NOT NULL
);
CREATE TABLE IF NOT EXISTS hospital_pricing (
 hospital_id integer REFERENCES hospitals(hospital_id), treatment_id integer REFERENCES treatments(treatment_id),
 room_category text CHECK(room_category IN ('general','semi_private','private')),
 consultation integer NOT NULL CHECK(consultation>=0), diagnostics integer NOT NULL CHECK(diagnostics>=0),
 procedure integer NOT NULL CHECK(procedure>=0), medicines integer NOT NULL CHECK(medicines>=0),
 room_cost integer NOT NULL CHECK(room_cost>=0), follow_up integer NOT NULL CHECK(follow_up>=0), source_type text NOT NULL,
 PRIMARY KEY(hospital_id,treatment_id,room_category)
);
CREATE TABLE IF NOT EXISTS schemes (
 scheme_id integer PRIMARY KEY, name text NOT NULL, official_url text NOT NULL, verification_required boolean NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS idx_hospitals_city ON hospitals(city);
CREATE INDEX IF NOT EXISTS idx_pricing_treatment ON hospital_pricing(treatment_id);
CREATE OR REPLACE VIEW care_options AS SELECT h.hospital_id,h.name AS hospital_name,h.city,h.category,h.latitude,h.longitude,t.treatment_id,t.name AS treatment,t.specialty,t.stay_days,p.room_category,p.consultation,p.diagnostics,p.procedure,p.medicines,p.room_cost,p.follow_up,(p.consultation+p.diagnostics+p.procedure+p.medicines+p.room_cost+p.follow_up) AS medical_total,p.source_type FROM hospital_pricing p JOIN hospitals h USING(hospital_id) JOIN treatments t USING(treatment_id);
