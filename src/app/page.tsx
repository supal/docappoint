import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

export default async function Home() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">DocAppoint</h1>
          <div className="flex items-center gap-4">
            <UserButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Doctor Configuration Card */}
          <Link href="/doctors">
            <div className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-8 cursor-pointer h-full">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                <span className="text-2xl">👨‍⚕️</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Doctor Configuration
              </h2>
              <p className="text-gray-600">
                Add and manage doctor profiles with specialty, chamber, and room
                details.
              </p>
            </div>
          </Link>

          {/* Patient Management Card */}
          <Link href="/patients">
            <div className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-8 cursor-pointer h-full">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                <span className="text-2xl">👥</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Patient Management
              </h2>
              <p className="text-gray-600">
                Add new patients, manage their visit types, status, and track
                confirmations.
              </p>
            </div>
          </Link>
        </div>

        {/* Info Section */}
        <div className="mt-12 bg-white rounded-lg shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            How to use DocAppoint
          </h3>
          <ol className="list-decimal list-inside space-y-3 text-gray-700">
            <li>
              Start by configuring your doctor profile from the Doctor
              Configuration section
            </li>
            <li>Navigate to Patient Management to add new patients</li>
            <li>
              Select a doctor first, then add one or multiple patients to their
              queue
            </li>
            <li>
              Share the public link with the doctor to display the patient list
            </li>
            <li>
              Mark patients as visited and confirm their presence as needed
            </li>
          </ol>
        </div>
      </main>
    </div>
  );
}

