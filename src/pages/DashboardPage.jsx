import { useState } from "react";
import { addDays, format, subDays } from "date-fns";
import AddEventForm from "../components/dashboard/AddEventForm";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import CategorySelector from "../components/dashboard/CategorySelector";
import TimelineSchedule from "../components/dashboard/TimelineSchedule";
import toast from "react-hot-toast";

// Dummy categories mengikuti struktur tabel `categories` di schema.sql
const DUMMY_CATEGORIES = [
  { id: "cat-1", name: "main", color_hex: "#3B82F6" },
  { id: "cat-2", name: "sub", color_hex: "#10B981" },
  { id: "cat-3", name: "non", color_hex: "#F59E0B" },
  { id: "cat-4", name: "Regular", color_hex: "#000f43"}
];

const todayStr = format(new Date(), "yyyy-MM-dd");
const tomorrowStr = format(addDays(new Date(), 1), "yyyy-MM-dd");

// Dummy tasks mengikuti struktur tabel `tasks` di schema.sql
const DUMMY_TASKS = [
  {
    id: "task-1",
    category_id: "cat-1",
    title: "Daily Standup & Sprint Planning",
    description: "Review target mingguan bersama tim.",
    task_date: todayStr,
    start_time: "09:00",
    end_time: "10:00",
    is_completed: true,
  },
  {
    id: "task-2",
    category_id: "cat-2",
    title: "Design Review Dashboard UI",
    description: "Cek layout timeline dan panel kanan.",
    task_date: todayStr,
    start_time: "11:00",
    end_time: "12:30",
    is_completed: false,
  },
  {
    id: "task-3",
    category_id: "cat-1",
    title: "Implementasi Array Data Dummy",
    description: "Render list kategori dan timeline grid.",
    task_date: todayStr,
    start_time: "14:00",
    end_time: "16:00",
    is_completed: false,
  },
  {
    id: "task-4",
    category_id: "cat-3",
    title: "Olahraga Sore",
    description: "Jogging ringan 30 menit.",
    task_date: todayStr,
    start_time: "17:30",
    end_time: "18:30",
    is_completed: false,
  },
  {
    id: "task-5",
    category_id: "cat-1",
    title: "Integrasi Schema Supabase",
    description: "Persiapan koneksi tabel categories dan tasks.",
    task_date: tomorrowStr,
    start_time: "09:30",
    end_time: "11:30",
    is_completed: false,
  },
  {
    id: "task-6",
    category_id: "cat-2",
    title: "Refaktor Komponen Timeline",
    description: "Pisahkan komponen agar lebih rapi.",
    task_date: tomorrowStr,
    start_time: "13:30",
    end_time: "15:00",
    is_completed: false,
  },
  {
    id: "task-7",
    category_id: "cat-4",
    title: "Learn Math",
    description: "Math Dasar",
    task_date: format(addDays(new Date, 3), "yyyy-MM-dd"),
    start_time: "09:00",
    end_time: "10:00",
    is_completed: true,
  }
];

function DashboardPage() {
  const [tasks, setTasks] = useState(DUMMY_TASKS);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");


  const selectedDateStr = format(selectedDate, "yyyy-MM-dd");
  
  // Filter task berdasarkan tanggal yang dipilih dan kategori yang dipilih
  const tasksForSelectedDate = tasks.filter(
    (task) => task.task_date === selectedDateStr
  );

  const filteredTasks = tasksForSelectedDate.filter((task) =>
    selectedCategoryId === "all" ? true : task.category_id === selectedCategoryId
  );

  const handlePrevDay = () => setSelectedDate((prev) => subDays(prev, 1));
  const handleNextDay = () => setSelectedDate((prev) => addDays(prev, 1));
  const handleResetToday = () => setSelectedDate(new Date());

  const handleSelectCategory = (categoryId) => setSelectedCategoryId(categoryId);

  const handleToggleComplete = (taskId) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task ,is_completed: !task.is_completed } : task
      )
    );
  };

  const handleAddTask = ({ title, description,start_time, end_time }) => {
    const newTask = {
      id: `task-${Date.now()}`,
      category_id: selectedCategoryId === "all" ? "cat-1" : selectedCategoryId,
      title,
      description,
      task_date: selectedDateStr,
      start_time,
      end_time,
      is_completed: false,
    };
    setTasks((prev) => [...prev, newTask]);
  };

  const handleUpdateTask = (updatedTask) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId) => {
    const taskDeleted = tasks.find((item) => item.id === taskId);
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
    if (editingTask?.id === taskId) {
      setEditingTask(null);
    }

    toast.success(`Task ${taskDeleted?.title} berhasil dihapus`);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Header */}
      <DashboardHeader
        selectedDate={selectedDate}
        onNextDay={handleNextDay}
        onPrevDay={handlePrevDay}
        onResetToday={handleResetToday}
      />

      {/* Main 3-Column Layout */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-[1600px] w-full mx-auto">
        {/* Left Panel: Category List Selector */}
        <CategorySelector
          categories={DUMMY_CATEGORIES}
          tasks={tasksForSelectedDate}
          selectedCategoryId={selectedCategoryId}
          onSelectedCategory={handleSelectCategory}
        />

        {/* Center Panel: Task List with Timeline Grid */}
        <TimelineSchedule
          selectedDate={selectedDate}
          tasks={filteredTasks}
          categories={DUMMY_CATEGORIES}
          onToggleComplete={handleToggleComplete}
          onEditTask={setEditingTask}
          onDeleteTask={handleDeleteTask}
        />

        {/* Right Panel: Form Tambah & Edit Task */}
        <AddEventForm
          editingTask={editingTask}
          tasks={tasks}
          selectedDateStr={selectedDateStr}
          onAddTask={handleAddTask}
          onUpdateTask={handleUpdateTask}
          onCancelEdit={() => setEditingTask(null)}
        />
      </main>
    </div>
  );
}

export default DashboardPage;
