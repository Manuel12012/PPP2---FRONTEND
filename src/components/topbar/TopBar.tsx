export default function Topbar() {
    return (
      <header className="h-16 bg-white border-b flex items-center justify-between px-6 fixed left-60 right-0 top-0 ">
        <input
          className="border px-3 py-1 rounded w-96"
          placeholder="Search projects..."
        />
  
        <div className="flex items-center gap-4">
          <button>🔔</button>
          <button>❓</button>
          <div className="w-8 h-8 rounded-full bg-gray-300" />
        </div>
      </header>
    );
  }