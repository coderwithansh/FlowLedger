
"use client";

import { ShieldCheck, Users, UserRoundCheck, BriefcaseBusiness } from "lucide-react";
import type { WorkspaceMember } from "@/types/workspace.types";

interface TeamStatsProps {
  members: WorkspaceMember[];
}

export default function TeamStats({ members }: TeamStatsProps) {
  const admins = members.filter(
    (member) => member.role === "ADMIN" || member.role === "OWNER"
  ).length;

  const managers = members.filter(
    (member) => member.role === "MANAGER"
  ).length;

  const regularMembers = members.filter(
    (member) => member.role === "MEMBER"
  ).length;

  const stats = [
    {
      label: "Total members",
      value: members.length,
      icon: Users,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      label: "Admins & owners",
      value: admins,
      icon: ShieldCheck,
      color: "bg-purple-100 text-purple-600",
    },
    {
      label: "Managers",
      value: managers,
      icon: BriefcaseBusiness,
      color: "bg-amber-100 text-amber-600",
    },
    {
      label: "Members",
      value: regularMembers,
      icon: UserRoundCheck,
      color: "bg-emerald-100 text-emerald-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {stat.value}
                </p>
              </div>

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={21} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
