import { Outlet } from "react-router-dom";
import SideBarDev from "../components/sidebar/SideBarDev";

export default function AppLayoutDev() {
    return (
        <div className="flex h-screen bg-gray-50">
            <SideBarDev />
                <main className="flex-1 overflow-y-auto p-6 mt-16">
                    <Outlet />
                </main>
        </div>
    );
}