
import { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";

import {
  Search,
  Hospital,
  LoaderCircle,
} from "lucide-react";

import "leaflet/dist/leaflet.css";

import {
  getCities,
  getSpecialties,
  getHospitals,
} from "../api/client";

import HospitalCard from "../components/HospitalCard";
import { getError } from "../utils/format";

const inputClass =
  "w-full border border-slate-200 rounded-xl p-3 bg-white";

const categoryColors = {
  government: "#0f766e",
  private: "#6366f1",
  trust: "#d97706",
};

function MapBounds({ hospitals }) {
  const map = useMap();

  useEffect(() => {
    const points = hospitals.map((h) => [
      h.latitude,
      h.longitude,
    ]);

    if (points.length) {
      map.fitBounds(points, {
        padding: [40, 40],
        maxZoom: 13,
      });
    }
  }, [hospitals, map]);

  return null;
}

export default function Hospitals() {
  const [cities, setCities] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [hospitals, setHospitals] = useState([]);

  const [city, setCity] = useState("");
  const [specialty, setSpecialty] = useState("all");
  const [category, setCategory] = useState("all");

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getCities(), getSpecialties()])
      .then(([cityData, specialtyData]) => {
        setCities(cityData);
        setSpecialties(specialtyData);
        setCity(cityData.includes("Sagar")
          ? "Sagar"
          : cityData[0] ?? "");
      })
      .catch((err) => setError(getError(err)));
  }, []);

  const search = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setHospitals([]);

    try {
      const data = await getHospitals({
        city,
        specialty,
        category,
      });

      setHospitals(data);
      setSearched(true);
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          Hospital Discovery
        </h1>

        <p className="text-slate-500 mt-2">
          Explore healthcare facilities by location,
          specialty and category.
        </p>
      </div>

      <div className="bg-amber-50 text-amber-800
        p-4 rounded-xl text-sm">
        All facilities and coordinates are synthetic.
        Do not use this map for actual medical travel.
      </div>

      <form
        onSubmit={search}
        className="bg-white border border-slate-200
          rounded-2xl p-5 grid md:grid-cols-4
          gap-4 items-end"
      >

        <label className="text-sm">
          City
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className={`${inputClass} mt-2`}
            required
          >
            <option value="">Select city</option>

            {cities.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          Medical specialty
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className={`${inputClass} mt-2`}
          >
            <option value="all">All specialties</option>

            {specialties.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          Hospital category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`${inputClass} mt-2`}
          >
            <option value="all">All categories</option>
            <option value="government">Government</option>
            <option value="private">Private</option>
            <option value="trust">Trust</option>
          </select>
        </label>

        <button
          disabled={loading || !city}
          className="bg-teal-700 text-white
            rounded-xl p-3 flex items-center
            justify-center gap-2 disabled:opacity-50"
        >
          {loading
            ? <LoaderCircle className="animate-spin" />
            : <Search size={20} />}

          Find Hospitals
        </button>

      </form>

      {error && (
        <p className="bg-red-50 text-red-700 p-4 rounded-xl">
          {error}
        </p>
      )}

      <div className="rounded-2xl overflow-hidden
        border border-slate-200 relative z-0">

        <MapContainer
          center={[23.5, 78.5]}
          zoom={7}
          style={{ height: "420px", width: "100%" }}
        >

          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapBounds hospitals={hospitals} />

          {hospitals.map((hospital) => (

            <CircleMarker
              key={hospital.hospital_id}
              center={[
                hospital.latitude,
                hospital.longitude,
              ]}
              radius={9}
              pathOptions={{
                color: categoryColors[hospital.category],
                fillOpacity: 0.8,
              }}
            >
              <Popup>
                <strong>{hospital.hospital_name}</strong>
                <p>{hospital.city}</p>
                <p>{hospital.category}</p>
                <p>Synthetic demonstration facility</p>
              </Popup>
            </CircleMarker>

          ))}

        </MapContainer>

      </div>

      <div className="flex flex-wrap gap-5 text-sm">
        {Object.entries(categoryColors).map(([name, color]) => (
          <span key={name} className="flex items-center gap-2 capitalize">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: color }}
            />
            {name}
          </span>
        ))}
      </div>

      <h2 className="text-xl font-bold flex items-center gap-2">
        <Hospital size={22} />
        {hospitals.length} Facilities Found
      </h2>

      {searched && !loading && hospitals.length === 0 && (
        <p className="text-slate-500">
          No facilities match your selected filters.
        </p>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">

        {hospitals.map((hospital) => (
          <div key={hospital.hospital_id}>

            <HospitalCard hospital={hospital} />

            <p className="text-xs text-slate-500 p-3">
              Specialties: {hospital.specialties}
            </p>

          </div>
        ))}

      </div>

    </div>
  );
}
