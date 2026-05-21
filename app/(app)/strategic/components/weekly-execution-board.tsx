"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Task {
  id: string;
  title: string;
  owner: string;
  priority: "high" | "medium" | "low";
  dueDate: string;
  tags: string[];
}

interface Column {
  id: string;
  title: string;
  icon: React.ElementType;
  color: string;
  tasks: Task[];
}

const COLUMNS: Column[] = [
  {
    id: "todo",
    title: "Todo",
    icon: AlertCircle,
    color: "text-text-tertiary",
    tasks: [
      {
        id: "t1",
        title: "Finalize Q3 product roadmap",
        owner: "Design Team",
        priority: "high",
        dueDate: "May 24",
        tags: ["Planning", "Product"],
      },
      {
        id: "t2",
        title: "Review influencer partnership proposals",
        owner: "Marketing",
        priority: "medium",
        dueDate: "May 26",
        tags: ["Partnerships", "Growth"],
      },
      {
        id: "t3",
        title: "Analyze competitor pricing strategy",
        owner: "Business",
        priority: "medium",
        dueDate: "May 28",
        tags: ["Market Research"],
      },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    icon: Clock,
    color: "text-accent-gold",
    tasks: [
      {
        id: "t4",
        title: "Develop new compression legging variant",
        owner: "Product & Sourcing",
        priority: "high",
        dueDate: "May 31",
        tags: ["Product", "Critical"],
      },
      {
        id: "t5",
        title: "Set up TikTok Shop integration",
        owner: "Tech Team",
        priority: "high",
        dueDate: "May 29",
        tags: ["Tech", "Growth Channel"],
      },
      {
        id: "t6",
        title: "Create Q2 performance report",
        owner: "Analytics",
        priority: "medium",
        dueDate: "May 31",
        tags: ["Reporting", "Analytics"],
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    icon: CheckCircle2,
    color: "text-success",
    tasks: [
      {
        id: "t7",
        title: "Launch new brand website",
        owner: "Design & Tech",
        priority: "high",
        dueDate: "May 20",
        tags: ["Launch", "Brand"],
      },
      {
        id: "t8",
        title: "Complete customer survey (100 responses)",
        owner: "Marketing",
        priority: "medium",
        dueDate: "May 22",
        tags: ["Customer Insights"],
      },
      {
        id: "t9",
        title: "Implement inventory tracking system",
        owner: "Operations",
        priority: "high",
        dueDate: "May 21",
        tags: ["Operations", "Tech"],
      },
    ],
  },
];

export function WeeklyExecutionBoard() {
  const totalTasks = COLUMNS.reduce((sum, col) => sum + col.tasks.length, 0);
  const doneTasks = COLUMNS.find((c) => c.id === "done")?.tasks.length || 0;

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight mb-1">Weekly Execution Board</h2>
          <p className="text-xs text-text-tertiary">
            Week of May 21-27 · {doneTasks}/{totalTasks} tasks completed
          </p>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLUMNS.map((column, colIdx) => {
          const Icon = column.icon;

          return (
            <motion.div
              key={column.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: colIdx * 0.1 }}
              className="rounded-2xl border border-border-base/60 bg-bg-secondary/40 p-4 flex flex-col h-full"
            >
              {/* Column header */}
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border-base/40">
                <Icon className={cn("w-4 h-4", column.color)} strokeWidth={2} />
                <h3 className="text-sm font-semibold tracking-tight">{column.title}</h3>
                <span className="ml-auto text-xs font-bold bg-bg-elevated px-2 py-0.5 rounded-full text-text-tertiary">
                  {column.tasks.length}
                </span>
              </div>

              {/* Tasks */}
              <div className="flex-1 space-y-3 overflow-y-auto">
                {column.tasks.map((task, taskIdx) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: colIdx * 0.1 + taskIdx * 0.05 }}
                    className="rounded-lg bg-bg-elevated border border-border-base/60 p-3 hover:border-border-strong transition-colors space-y-2.5"
                  >
                    {/* Task title */}
                    <p className="text-xs font-medium tracking-tight line-clamp-2">
                      {task.title}
                    </p>

                    {/* Owner & priority */}
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded",
                          task.priority === "high"
                            ? "bg-danger/10 text-danger"
                            : task.priority === "medium"
                              ? "bg-warning/10 text-warning"
                              : "bg-info/10 text-info"
                        )}
                      >
                        {task.priority === "high" ? "🔴" : task.priority === "medium" ? "🟡" : "🔵"}{" "}
                        {task.priority}
                      </span>
                      <span className="text-[10px] text-text-tertiary truncate">
                        {task.owner}
                      </span>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {task.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[8px] uppercase tracking-widest font-semibold px-1.5 py-0.5 rounded-full bg-accent-gold/10 text-accent-gold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Due date */}
                    <div className="flex items-center gap-1.5 text-[10px] text-text-tertiary pt-1 border-t border-border-base/40">
                      <Clock className="w-3 h-3" />
                      <span>{task.dueDate}</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Column footer */}
              <div className="mt-4 pt-4 border-t border-border-base/40">
                <button
                  type="button"
                  className="w-full text-xs font-medium text-text-tertiary hover:text-text-secondary transition-colors py-2 rounded-lg hover:bg-bg-elevated"
                >
                  + Add task
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Progress footer */}
      <div className="rounded-xl bg-bg-elevated border border-border-base/60 p-4 grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2">
            Completion Rate
          </p>
          <p className="text-2xl font-bold text-success">
            {Math.round((doneTasks / totalTasks) * 100)}%
          </p>
        </div>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2">
            High Priority
          </p>
          <p className="text-2xl font-bold text-danger">
            {COLUMNS.reduce((sum, col) => sum + col.tasks.filter((t) => t.priority === "high").length, 0)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2">
            Due This Week
          </p>
          <p className="text-2xl font-bold text-accent-gold">
            {totalTasks}
          </p>
        </div>
      </div>
    </section>
  );
}
