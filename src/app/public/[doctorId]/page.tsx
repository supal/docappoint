"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useParams } from "next/navigation";

interface Doctor {
  id: string;
  name: string;
  specialty?: string;
  chamber?: string;
  floorNumber?: number;
  roomNumber?: number;
}

interface Patient {
  id: string;
  serialNumber: number;
  name: string;
  age?: number;
  sex?: string;
  visitType: string;
  status: string;
  presentConfirmed: boolean;
}

function PublicPatientListContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const doctorId = params.doctorId as string;
  const dateParam = searchParams.get("date");

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [displayDate, setDisplayDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPatients();
  }, [doctorId, dateParam]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const url = dateParam
        ? `/api/patients/public/${doctorId}?date=${dateParam}`
        : `/api/patients/public/${doctorId}`;

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        setDoctor(data.doctor);
        setPatients(data.patients);
        setDisplayDate(data.date);
        setError("");
      } else {
        setError(data.error || "Error fetching patients");
      }
    } catch (error) {
      console.error("Error:", error);
      setError("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-2xl text-gray-600">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100">
        <main className="max-w-4xl mx-auto px-4 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-800 text-lg">{error}</p>
          </div>
        </main>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <main className="max-w-4xl mx-auto px-4 py-12">
          <p className="text-center text-gray-600">Doctor not found</p>
        </main>
      </div>
    );
  }

  const visitedCount = patients.filter((p) => p.status === "Visited").length;
  const pendingCount = patients.filter((p) => p.status === "Pending").length;

  // Find next patient (lowest serial number with status "Pending" and presentConfirmed = true)
  const nextPatient = patients
    .filter((p) => p.status === "Pending" && p.presentConfirmed)
    .sort((a, b) => a.serialNumber - b.serialNumber)[0] || null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <main className="max-w-4xl mx-auto px-3 md:px-4 py-4 md:py-8">
        {/* Doctor Info Card - Compact on Mobile */}
        <div className="bg-white rounded-lg shadow-lg p-4 md:p-8 mb-4 md:mb-8">
          {/* Mobile View - Compact */}
          <div className="md:hidden">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {doctor.name}
            </h1>
            {doctor.specialty && (
              <p className="text-sm text-gray-600 mb-2">
                <span className="font-semibold">{doctor.specialty}</span>
              </p>
            )}
            <p className="text-sm text-gray-700">
              {formatDate(displayDate)}
            </p>
          </div>

          {/* Desktop View - Full */}
          <div className="hidden md:block">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {doctor.name}
            </h1>

            <div className="grid md:grid-cols-2 gap-6 mb-4">
              {doctor.specialty && (
                <div>
                  <p className="text-gray-600 font-semibold">Specialty</p>
                  <p className="text-xl text-gray-900">{doctor.specialty}</p>
                </div>
              )}
              {doctor.chamber && (
                <div>
                  <p className="text-gray-600 font-semibold">Chamber</p>
                  <p className="text-xl text-gray-900">{doctor.chamber}</p>
                </div>
              )}
              {doctor.floorNumber && (
                <div>
                  <p className="text-gray-600 font-semibold">Floor</p>
                  <p className="text-xl text-gray-900">{doctor.floorNumber}</p>
                </div>
              )}
              {doctor.roomNumber && (
                <div>
                  <p className="text-gray-600 font-semibold">Room</p>
                  <p className="text-xl text-gray-900">{doctor.roomNumber}</p>
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <p className="text-gray-600 font-semibold">Date</p>
              <p className="text-xl text-gray-900">{formatDate(displayDate)}</p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 md:grid-cols-3 gap-2 md:gap-4 mb-4 md:mb-8">
          <div className="bg-white rounded-lg shadow p-3 md:p-6 text-center">
            <p className="text-xs md:text-sm text-gray-600 font-semibold">Total</p>
            <p className="text-lg md:text-3xl font-bold text-blue-600">{patients.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-3 md:p-6 text-center">
            <p className="text-xs md:text-sm text-gray-600 font-semibold">Visited</p>
            <p className="text-lg md:text-3xl font-bold text-green-600">{visitedCount}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-3 md:p-6 text-center">
            <p className="text-xs md:text-sm text-gray-600 font-semibold">Pending</p>
            <p className="text-lg md:text-3xl font-bold text-yellow-600">{pendingCount}</p>
          </div>
        </div>

        {/* Next Patient Section */}
        {nextPatient && (
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 mb-8 text-white">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-blue-100 text-sm mb-1">Serial Number</p>
                <p className="text-4xl md:text-5xl font-bold">{nextPatient.serialNumber}</p>
              </div>
              <div>
                <p className="text-blue-100 text-sm mb-1">Patient Name</p>
                <p className="text-2xl md:text-3xl font-bold">{nextPatient.name}</p>
              </div>
              <div>
                <p className="text-blue-100 text-sm mb-1">Age</p>
                <p className="text-xl md:text-2xl font-semibold">{nextPatient.age || "N/A"}</p>
              </div>
              <div>
                <p className="text-blue-100 text-sm mb-1">Sex</p>
                <p className="text-xl md:text-2xl font-semibold">{nextPatient.sex || "N/A"}</p>
              </div>
              <div className="col-span-2">
                <p className="text-blue-100 text-sm mb-1">Visit Type</p>
                <p className="text-xl md:text-2xl font-semibold">{nextPatient.visitType}</p>
              </div>
            </div>
          </div>
        )}

        {/* Patient List */}
        {patients.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <p className="text-gray-600 text-lg">
              No patients added for this date yet.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-200">
                    {/* S.N. - Always visible */}
                    <th className="px-2 md:px-6 py-2 md:py-3 text-left text-gray-900 font-bold text-sm md:text-base">
                      S.N.
                    </th>
                    {/* Name - Always visible */}
                    <th className="px-2 md:px-6 py-2 md:py-3 text-left text-gray-900 font-bold text-sm md:text-base">
                      Name
                    </th>
                    {/* Age - Always visible */}
                    <th className="px-2 md:px-6 py-2 md:py-3 text-left text-gray-900 font-bold text-sm md:text-base">
                      Age
                    </th>
                    {/* Sex - Hidden on mobile */}
                    <th className="hidden md:table-cell px-6 py-3 text-left text-gray-900 font-bold">
                      Sex
                    </th>
                    {/* Visit Type - Hidden on mobile */}
                    <th className="hidden md:table-cell px-6 py-3 text-left text-gray-900 font-bold">
                      Visit Type
                    </th>
                    {/* Confirmed - Always visible */}
                    <th className="px-2 md:px-6 py-2 md:py-3 text-center text-gray-900 font-bold text-sm md:text-base">
                      ✓
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((patient, index) => (
                    <tr
                      key={patient.id}
                      className={`${
                        patient.status === "Visiting"
                          ? "bg-blue-100"
                          : patient.status === "Pending"
                            ? "font-bold bg-white"
                            : index % 2 === 0
                              ? "bg-white text-gray-500"
                              : "bg-gray-50 text-gray-500"
                      }`}
                    >
                      {/* S.N. */}
                      <td className="px-2 md:px-6 py-2 md:py-4 text-gray-900 text-sm md:text-base">
                        {patient.serialNumber}
                      </td>
                      {/* Name */}
                      <td className="px-2 md:px-6 py-2 md:py-4 text-gray-900 text-sm md:text-base">
                        {patient.name}
                      </td>
                      {/* Age */}
                      <td className="px-2 md:px-6 py-2 md:py-4 text-gray-900 text-sm md:text-base">
                        {patient.age || "-"}
                      </td>
                      {/* Sex - Hidden on mobile */}
                      <td className="hidden md:table-cell px-6 py-4 text-gray-700">
                        {patient.sex || "-"}
                      </td>
                      {/* Visit Type - Hidden on mobile */}
                      <td className="hidden md:table-cell px-6 py-4 text-gray-700">
                        {patient.visitType}
                      </td>
                      {/* Confirmed */}
                      <td className="px-2 md:px-6 py-2 md:py-4 text-center text-lg md:text-2xl text-gray-900">
                        <span>
                          {patient.presentConfirmed ? "✓" : "✗"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600 text-sm">
          <p>This is a public view of the patient queue</p>
          <p>Last updated: {new Date().toLocaleTimeString()}</p>
        </div>
      </main>
    </div>
  );
}

export default function PublicPatientListPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PublicPatientListContent />
    </Suspense>
  );
}
