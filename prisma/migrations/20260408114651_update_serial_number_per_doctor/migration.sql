/*
  Warnings:

  - A unique constraint covering the columns `[doctorId,serialNumber]` on the table `Patient` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Patient" ALTER COLUMN "serialNumber" DROP DEFAULT;
DROP SEQUENCE "Patient_serialNumber_seq";

-- CreateIndex
CREATE UNIQUE INDEX "Patient_doctorId_serialNumber_key" ON "Patient"("doctorId", "serialNumber");
