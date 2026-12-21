
export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
}) {
  return (
    <div className="bg-white rounded-2xl border
      border-slate-200 p-5 shadow-sm">

      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">
          {title}
        </p>

        {Icon && (
          <div className="bg-teal-50 text-teal-700
            rounded-xl p-3">
            <Icon size={21} />
          </div>
        )}
      </div>

      <h3 className="text-3xl font-bold
        text-slate-900 mt-3">
        {value}
      </h3>

      {description && (
        <p className="text-xs text-slate-500 mt-2">
          {description}
        </p>
      )}

    </div>
  );
}
