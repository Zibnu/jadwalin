
function CategorySelector({categories, tasks, selectedCategoryId, onSelectedCategory}) {
    return (
        <aside
            className='lg:col-span-3 bg-slate-800/70 border border-slate-700/80 rounded-2xl p-5 flex flex-col gap-4 h-fit'
        >
            <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                    Category List
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                    Pilih kategori untuk memfilter task
                </p>
            </div>

            <div className="flex flex-col gap-2">
                <button 
                    type="button"
                    onClick={() => onSelectedCategory("all")}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition 
                        ${selectedCategoryId === "all" ? 
                            "bg-blue-600/20 text-blue-300 border border-blue-500/40" :
                            "bg-slate-900/50 text-slate-300 border border-transparent hover:bg-slate-900"
                        }`}
                >
                    <span>All Categories</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        {tasks.length}
                    </span>
                </button>

                {categories.map((category) => {
                    const count = tasks.filter((task) => task.category_id === category.id).length;
                    const isSelected = selectedCategoryId === category.id;

                    return (
                        <button 
                            key={category.id}
                            onClick={() => onSelectedCategory(category.id)}
                            type="button"
                            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition
                                ${isSelected ? 
                                    "bg-slate-700/80 text-white border border-slate-500" : 
                                    "bg-slate-900/50 text-slate-300 border border-transparent hover:bg-slate-900"
                                }`}
                        >
                            <div className="flex items-center gap-2.5 capitalize">
                                <span 
                                    className="w-3 h-3 rounded-full shrink-0"
                                    style={{backgroundColor: category.color_hex}}
                                />
                                <span>{category.name}</span>
                            </div>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                                {count}
                            </span>
                        </button>
                    )
                })}
            </div>
        </aside>
    )
}

export default CategorySelector