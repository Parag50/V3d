"use client";
import React from "react";
import {
  HomeIcon,
  UserGroupIcon,
  CubeTransparentIcon,
  CubeIcon,
  CogIcon,
  SwatchIcon,
  ArrowLeftOnRectangleIcon as LogoutIcon,
} from "@heroicons/react/24/outline";

const Sidebar = () => {
  return (
    <div className="w-64 bg-white p-4 flex flex-col">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">3D Visual</h1>
      </div>
      <nav className="flex flex-col space-y-2">
        <a href="#" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-gray-100">
          <HomeIcon className="w-6 h-6 mr-2" />
          <span>Dashboard</span>
        </a>
        <a href="#" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-gray-100">
          <UserGroupIcon className="w-6 h-6 mr-2" />
          <span>Master Admin</span>
        </a>
        <a href="#" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-gray-100">
          <CubeTransparentIcon className="w-6 h-6 mr-2" />
          <span>Select component</span>
        </a>
        <a href="#" className="flex items-center p-2 text-orange-500 bg-orange-100 rounded-md">
          <CubeIcon className="w-6 h-6 mr-2" />
          <span>3D Visual</span>
        </a>
        <a href="#" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-gray-100">
          <CogIcon className="w-6 h-6 mr-2" />
          <span>Manual nesting</span>
        </a>
        <a href="#" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-gray-100">
          {/* <SquareStackIcon className="w-6 h-6 mr-2" /> */}
          <span>Library</span>
        </a>
        <a href="#" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-gray-100">
          <SwatchIcon className="w-6 h-6 mr-2" />
          <span>DIY Designs</span>
        </a>
      </nav>
      <div className="mt-auto">
        <a href="#" className="flex items-center p-2 text-gray-700 rounded-md hover:bg-gray-100">
          <LogoutIcon className="w-6 h-6 mr-2" />
          <span>Logout</span>
        </a>
      </div>
    </div>
  );
};

export default Sidebar;
