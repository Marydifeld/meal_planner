export default function Tabs({ activeTab, setActiveTab }) {
  return (
    <div className="tabs" aria-label="Folder tabs">
      <button
        className={`tab tab-red ${activeTab === "week" ? "active" : ""}`}
        type="button"
        aria-label="Red tab"
        onClick={() => setActiveTab("week")}
      >
        Esta semana
      </button>
      <button
        className={`tab tab-green ${activeTab === "create" ? "active" : ""}`}
        type="button"
        aria-label="Green tab"
        onClick={() => setActiveTab("create")}
      >
        Menus
      </button>
      <button
        className={`tab tab-yellow ${activeTab === "meals" ? "active" : ""}`}
        type="button"
        aria-label="Yellow tab"
        onClick={() => setActiveTab("meals")}
      >
        Comidas
      </button>
    </div>
  );
}
