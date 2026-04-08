"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

interface Doctor {
  id: string;
  name: string;
  specialty?: string;
  chamber?: string;
  floorNumber?: number;
  roomNumber?: number;
  patients: any[];
}

export default function DoctorsPage() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    specialty: "",
    chamber: "",
    floorNumber: "",
    roomNumber: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await fetch("/api/doctors");
      const data = await response.json();
      setDoctors(data);
    } catch (error) {
      console.error("Error fetching doctors:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          specialty: formData.specialty || null,
          chamber: formData.chamber || null,
          floorNumber: formData.floorNumber ? parseInt(formData.floorNumber) : null,
          roomNumber: formData.roomNumber ? parseInt(formData.roomNumber) : null,
        }),
      });

      if (response.ok) {
        setFormData({
          name: "",
          specialty: "",
          chamber: "",
          floorNumber: "",
          roomNumber: "",
        });
        setShowForm(false);
        fetchDoctors();
      } else {
        alert("Error creating doctor");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error creating doctor");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this doctor?")) return;

    try {
      const response = await fetch(`/api/doctors/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchDoctors();
      } else {
        alert("Error deleting doctor");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error deleting doctor");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <Link href="/" className="text-gray-600 hover:text-gray-900">
              ← Back
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 mt-2">
              Doctor Configuration
            </h1>
          </div>
          <UserButton />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <button
          onClick={() => setShowForm(!showForm)}
          className="mb-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          {showForm ? "Cancel" : "Add New Doctor"}
        </button>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-lg shadow-lg p-8 mb-8"
          >
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-700 font-bold mb-2">
                  Doctor Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter doctor name"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-2">
                  Specialty
                </label>
                <input
                  type="text"
                  name="specialty"
                  value={formData.specialty}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Cardiology"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-2">
                  Chamber
                </label>
                <input
                  type="text"
                  name="chamber"
                  value={formData.chamber}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Main Chamber"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-2">
                  Floor Number
                </label>
                <input
                  type="number"
                  name="floorNumber"
                  value={formData.floorNumber}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 2"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-2">
                  Room Number
                </label>
                <input
                  type="number"
                  name="roomNumber"
                  value={formData.roomNumber}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 101"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
            >
              {submitting ? "Creating..." : "Create Doctor"}
            </button>
          </form>
        )}

        {loading ? (
          <p className="text-center text-gray-600">Loading doctors...</p>
        ) : doctors.length === 0 ? (
          <p className="text-center text-gray-600 text-lg">
            No doctors yet. Create one to get started!
          </p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <div
                key={doctor.id}
                className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {doctor.name}
                </h3>
                {doctor.specialty && (
                  <p className="text-gray-600">
                    <strong>Specialty:</strong> {doctor.specialty}
                  </p>
                )}
                {doctor.chamber && (
                  <p className="text-gray-600">
                    <strong>Chamber:</strong> {doctor.chamber}
                  </p>
                )}
                {doctor.floorNumber && (
                  <p className="text-gray-600">
                    <strong>Floor:</strong> {doctor.floorNumber}
                  </p>
                )}
                {doctor.roomNumber && (
                  <p className="text-gray-600">
                    <strong>Room:</strong> {doctor.roomNumber}
                  </p>
                )}

                <div className="mt-4 bg-blue-50 p-3 rounded">
                  <p className="text-sm font-mono text-blue-900">
                    ID: {doctor.id.substring(0, 12)}...
                  </p>
                </div>

                <div className="mt-4 flex gap-2">
                  <Link
                    href={`/patients?doctorId=${doctor.id}`}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded text-center"
                  >
                    Add Patients
                  </Link>
                  <button
                    onClick={() => handleDelete(doctor.id)}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                  >
                    Delete
                  </button>
                </div>

                <div className="mt-4">
                  <a
                    href={`/public/${doctor.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-green-600 hover:text-green-700 font-semibold"
                  >
                    View Public List →
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
