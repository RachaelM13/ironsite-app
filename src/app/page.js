import Chat from "./components/Chat";

export default function Page() {
  return (
    <div className="relative">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 w-full bg-blue-600 text-white py-4 shadow-md z-50">
        <h1 className="text-4xl font-bold text-center">Trained Isaac</h1>
      </div>

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center min-h-screen p-4 pt-28">
        {/* pt-28 adds padding top so content is not hidden behind fixed header */}
        <div className="w-full max-w-2xl">
          <Chat />
        </div>
      </main>
    </div>
  );
}
