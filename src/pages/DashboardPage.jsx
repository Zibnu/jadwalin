import { useEffect, useState } from "react";
import { addDays, format, subDays } from "date-fns";
import AddEventForm from "../components/dashboard/AddEventForm.jsx";
import DashboardHeader from "../components/dashboard/DashboardHeader.jsx";
import CategorySelector from "../components/dashboard/CategorySelector.jsx";
import TimelineSchedule from "../components/dashboard/TimelineSchedule.jsx";
import toast from "react-hot-toast";
import supabase from "../lib/supabase";
import { useAuth } from "../context/AuthContext.js";
import { mapDbTaskToUi, toIsoTimeStamp } from "../utils/taskMapper.js";


function DashboardPage() {
  const { user, logout } = useAuth();
  const [categories, setCategories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [isloading, setIsLoading] = useState(false);

  // State untuk login sementara (T-09, sebelum AuthPage Google di T-12)
  const [tempEmail, setTempEmail] = useState("");
  const [tempPassword, setTempPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const selectedDateStr = format(selectedDate, "yyyy-MM-dd");

  useEffect(() => {
    if (!user) {
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);

        const [categoriesRes, tasksRes] = await Promise.all([
          supabase.from("categories").select("*").order("created_at", { ascending: true }),
          supabase.from("tasks").select("*").order("start_time", { ascending: true }),
        ]);

        if(categoriesRes.error) {
          toast.error(`Data Kategori tidak dapat dimuat ${categoriesRes.error}`);
        } else {
          setCategories(categoriesRes.data || []);
        }

        if(tasksRes.error) {
          toast.error(`Get Task Error: ${tasksRes.error}`);
        } else {
          setTasks((tasksRes.data || []).map(mapDbTaskToUi));
        }


      } catch (error) {
        toast.error(`Failed data dashboard: ${error?.message}`);
        console.log("Error fetchdashboardData", error)
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboardData();
  }, [user]);

  const handleTempLogin = async (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: tempEmail.trim(),
      password: tempPassword,
    });
    setIsLoggingIn(false);

    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Login sementara berhasil");
    setTempEmail("");
    setTempPassword("");
  };

  const handleLogout = async () => {
    await logout();

    setCategories([]);
    setTasks([]);
    setSelectedDate(new Date());
    setSelectedCategoryId("all");
    setEditingTask(null);

    return;
  }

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

  const handleToggleComplete = async (taskId) => {
    const targetTask = tasks.find((task) => task.id === taskId);
    if (!targetTask) return;

    const nextStatus = !targetTask.is_completed;
    const { data, error } = await supabase
      .from("tasks")
      .update({ is_completed: nextStatus })
      .eq("id", taskId)
      .select()
      .single();

    if (error) {
      toast.error(`Gagal mengubah status: ${error.message}`);
      return;
    }

    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? mapDbTaskToUi(data) : task))
    );
  };

  const handleAddTask = async ({ title, description, start_time, end_time }) => {
    const categoryId =
      selectedCategoryId === "all" ? categories[0]?.id ?? null : selectedCategoryId;

    const startIso = toIsoTimeStamp(selectedDateStr, start_time);
    const endIso = toIsoTimeStamp(selectedDateStr, end_time);

    if(!startIso || !endIso) {
      toast.error(`Time is Undefined`);
      return;
    }

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        user_id: user.id,
        category_id: categoryId,
        title,
        description,
        start_time: startIso,
        end_time: endIso,
        is_completed: false,
      })
      .select()
      .single();

    if (error) {
      toast.error(`Gagal menambah task: ${error.message}`);
      return;
    }

    setTasks((prev) => [...prev, mapDbTaskToUi(data)]);
  };

  const handleUpdateTask = async (updatedTask) => {
    const taskDate = updatedTask.task_date || selectedDateStr;

    const startIso = toIsoTimeStamp(taskDate, updatedTask.start_time);
    const endIso = toIsoTimeStamp(taskDate, updatedTask.end_time);
    
    if(!startIso || !endIso) {
      toast.error("Time is undefined");
      return;
    }

    const { data, error } = await supabase
      .from("tasks")
      .update({
        title: updatedTask.title,
        description: updatedTask.description,
        start_time: startIso,
        end_time: endIso,
      })
      .eq("id", updatedTask.id)
      .select()
      .single();

    if (error) {
      toast.error(`Gagal memperbarui task: ${error.message}`);
      return;
    }

    setTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? mapDbTaskToUi(data) : task))
    );
    setEditingTask(null);
  };

  const handleDeleteTask = async (taskId) => {
    const taskDeleted = tasks.find((item) => item.id === taskId);
    const { error } = await supabase.from("tasks").delete().eq("id", taskId);

    if (error) {
      toast.error(`Gagal menghapus task: ${error.message}`);
      return;
    }

    setTasks((prev) => prev.filter((task) => task.id !== taskId));
    if (editingTask?.id === taskId) {
      setEditingTask(null);
    }

    toast.success(`Task ${taskDeleted?.title || ""} berhasil dihapus`.trim());
  };


  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-6">
        <form
          onSubmit={handleTempLogin}
          className="w-full max-w-sm bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl flex flex-col gap-4"
        >
          <div>
            <h1 className="text-lg font-semibold text-white">Login Sementara (T-09)</h1>
            <p className="text-xs text-slate-400 mt-1">
              Masuk dengan akun test Supabase agar RLS aktif bisa diakses.
            </p>
          </div>

          <input
            type="email"
            value={tempEmail}
            onChange={(e) => setTempEmail(e.target.value)}
            placeholder="Email test Supabase"
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            required
          />

          <input
            type="password"
            value={tempPassword}
            onChange={(e) => setTempPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            required
          />

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
          >
            {isLoggingIn ? "Masuk..." : "Masuk"}
          </button>
        </form>
      </div>
    );
  }

  if(isloading) return <div className="text-center text-gray-900">Load Data.....</div>

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Info sesi sementara untuk T-09 */}
      <div className="bg-slate-950 border-b border-slate-800 px-6 py-2 flex items-center justify-between text-xs text-slate-400">
        <span>Login sebagai: <strong className="text-slate-200">{user.email}</strong></span>
        <button
          type="button"
          onClick={handleLogout}
          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
        >
          Logout
        </button>
      </div>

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
          categories={categories}
          tasks={tasksForSelectedDate}
          selectedCategoryId={selectedCategoryId}
          onSelectedCategory={handleSelectCategory}
        />

        {/* Center Panel: Task List with Timeline Grid */}
        <TimelineSchedule
          selectedDate={selectedDate}
          tasks={filteredTasks}
          categories={categories}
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
