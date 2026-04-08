"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

interface Doctor {
  id: string;
  name: string;
  specialty?: string;
}

interface Patient {
  name: string;
  age: string;
  sex: string;
  visitType: string;
}

function PatientsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    searchParams.get("doctorId") || ""
  );
  const [patients, setPatients] = useState<Patient[]>([
    { name: "", age: "", sex: "", visitType: "New Visit" },
  ]);
  const [loading, setLoading] = useState(true);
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

  const handleAddPatientField = () => {
    setPatients([
      ...patients,
      { name: "", age: "", sex: "", visitType: "New Visit" },
    ]);
  };

  const handleRemovePatientField = (index: number) => {
    setPatients(patients.filter((_, i) => i !== index));
  };

  const handlePatientChange = (
    index: number,
    field: string,
    value: string
  ) => {
    const newPatients = [...patients];
    newPatients[index] = { ...newPatients[index], [field]: value };
    setPatients(newPatients);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    if (!selectedDoctorId) {
      alert("Please select a doctor");
      setSubmitting(false);
      return;
    }

    try {
      const patientData = patients
        .filter((p) => p.name.trim())
        .map((p) => ({
          name: p.name,
          age: p.age ? parseInt(p.age) : null,
          sex: p.sex || null,
          visitType: p.visitType || "New Visit",
        }));

      if (patientData.length === 0) {
        alert("Please add at least one patient");
        setSubmitting(false);
        return;
      }

      const response = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: selectedDoctorId,
          patients: patientData,
        }),
      });

      if (response.ok) {
        alert(`${patientData.length} patient(s) added successfully!`);
        setPatients([{ name: "", age: "", sex: "", visitType: "New Visit" }]);
      } else {
        alert("Error adding patients");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error adding patients");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="text-center text-gray-600">Loading...</p>;
  }

  if (doctors.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <Link href="/" className="text-gray-600 hover:text-gray-900">
              ← Back
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 mt-2">
              Patient Management
            </h1>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 py-12">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
            <p className="text-yellow-800 mb-4">
              No doctors configured yet. Please create a doctor first.
            </p>
            <Link
              href="/doctors"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Go to Doctor Configuration
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <Link href="/" className="text-gray-600 hover:text-gray-900">
              ← Back
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 mt-2">
              Patient Management
            </h1>
          </div>
          <UserButton />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* Doctor Selection */}
          <div className="mb-8">
            <label className="block text-gray-700 font-bold mb-2">
              Select Doctor *
            </label>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose a doctor...</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name}
                  {doctor.specialty && ` - ${doctor.specialty}`}
                </option>
              ))}
            </select>
          </div>

          {/* Patients Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Add Patients
            </h2>

            {patients.map((patient, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-6 mb-4 border border-gray-200">
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-gray-700 font-bold mb-2">
                      Patient Name *
                    </label>
                    <input
                      type="text"
                      value={patient.name}
                      onChange={(e) =>
                        handlePatientChange(index, "name", e.target.value)
                      }
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Patient name"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-bold mb-2">
                      Age
                    </label>
                    <input
                      type="number"
                      value={patient.age}
                      onChange={(e) =>
                        handlePatientChange(index, "age", e.target.value)
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Age"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-bold mb-2">
                      Sex
                    </label>
                    <select
                      value={patient.sex}
                      onChange={(e) =>
                        handlePatientChange(index, "sex", e.target.value)
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select...</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-bold mb-2">
                      Visit Type
                    </label>
                    <select
                      value={patient.visitType}
                      onChange={(e) =>
                        handlePatientChange(index, "visitType", e.target.value)
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="New Visit">New Visit</option>
                      <option value="Show Report">Show Report</option>
                      <option value="Follow Up">Follow Up</option>
                    </select>
                  </div>
                </div>

                {patients.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemovePatientField(index)}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                  >
                    Remove Patient
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddPatientField}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
            >
              + Add Another Patient
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
          >
            {submitting ? "Adding Patients..." : "Add Patients"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default function PatientsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PatientsContent />
    </Suspense>
  );
}
