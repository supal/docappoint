import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { doctorId, patients } = await request.json();

    if (!doctorId) {
      return NextResponse.json(
        { error: "Doctor ID is required" },
        { status: 400 }
      );
    }

    if (!Array.isArray(patients) || patients.length === 0) {
      return NextResponse.json(
        { error: "Patients array is required" },
        { status: 400 }
      );
    }

    // Verify doctor belongs to user
    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
    });

    if (!doctor || doctor.userId !== userId) {
      return NextResponse.json(
        { error: "Doctor not found" },
        { status: 404 }
      );
    }

    // Get the highest serial number for this doctor
    const lastPatient = await prisma.patient.findFirst({
      where: { doctorId },
      orderBy: { serialNumber: "desc" },
      select: { serialNumber: true },
    });

    let nextSerialNumber = 1;
    if (lastPatient) {
      nextSerialNumber = lastPatient.serialNumber + 1;
    }

    // Create patients with auto-incrementing serial numbers per doctor
    const createdPatients = [];
    for (const patient of patients) {
      const patientName = patient.name?.trim();
      if (!patientName) continue; // Skip empty patient names

      const created = await prisma.patient.create({
        data: {
          doctorId,
          serialNumber: nextSerialNumber,
          name: patientName,
          age: patient.age ? parseInt(patient.age) : null,
          sex: patient.sex || null,
          visitType: patient.visitType || "New Visit",
          status: patient.status || "Pending",
          presentConfirmed: patient.presentConfirmed || false,
        },
      });
      createdPatients.push(created);
      nextSerialNumber++; // Increment for next patient
    }

    return NextResponse.json(createdPatients, { status: 201 });
  } catch (error) {
    console.error("Error creating patients:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
